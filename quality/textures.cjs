// Compare two cold local loads of the same site with and without the texture changes.
const {chromium}=require('playwright-core')
const fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const before=process.argv[2]||'0d894db'
const changed=['index.html','planets.js','destinations.js','learn.js','cosmos.js','worlds.js']
const originals=new Map(changed.map(f=>[f,execFileSync('git',['show',before+':dist/'+f])]))
const root=path.resolve('dist')
let original
const server=http.createServer((req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
  const file=path.resolve(root,name)
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end()
  const type={js:'text/javascript',html:'text/html',css:'text/css',jpg:'image/jpeg',webp:'image/webp',wasm:'application/wasm'}[name.split('.').pop()]
  const data=original&&originals.has(name)?originals.get(name):fs.readFileSync(file)
  res.writeHead(200,{'Content-Type':type||'application/octet-stream','Content-Length':data.length})
  res.end(data)
})
async function sample(browser,width,baseline,stress){
  original=baseline
  const p=await browser.newPage({viewport:{width,height:width===390?844:960},isMobile:width===390,hasTouch:width===390})
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>console.error(e.message))
  const cdp=await p.context().newCDPSession(p)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:40,downloadThroughput:1500000,uploadThroughput:750000})
  await p.addInitScript(()=>{
    const set=Map.prototype.set,layers={}
    Map.prototype.set=function(k,v){
      if(v instanceof ImageData && v.width===2048 && ['Earth','Clouds','Night'].includes(k)){
        layers[k]=performance.now()
        if(Object.keys(layers).length===3){window.full=Math.round(Math.max(...Object.values(layers)));Map.prototype.set=set}
      }
      return set.call(this,k,v)
    }
  })
  await p.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'domcontentloaded',timeout:90000})
  await p.waitForFunction(old=>window.full && (!old || planetMaps.size===21),baseline,{timeout:90000})
  if(!baseline)await p.waitForFunction(()=>['Sun','Moon','Mars'].every(k=>planetMaps.has(k)))
  await p.waitForTimeout(1000)
  await cdp.send('HeapProfiler.collectGarbage')
  const result=await p.evaluate(async()=>{
    const images=performance.getEntriesByType('resource').filter(r=>r.name.includes('/2k_'))
    const maps=[...planetMaps.values()]
    const hashes=[]
    for(const key of ['Earth','Night','Clouds']){
      const buf=await crypto.subtle.digest('SHA-256',planetMaps.get(key).data)
      hashes.push(Array.from(new Uint8Array(buf)).join('.'))
    }
    return {fullMs:window.full,requests:images.length,KB:Math.round(images.reduce((a,r)=>a+r.encodedBodySize,0)/1000),mapMiB:maps.reduce((a,m)=>a+m.data.byteLength,0)/1048576,hashes}
  })
  const heap=await cdp.send('Runtime.getHeapUsage')
  result.buffersMiB=Math.round(heap.backingStorageSize/1048576)
  console.log(width,baseline?'before':'after',JSON.stringify({...result,hashes:undefined}))
  if(!baseline && stress){
    await p.evaluate(()=>{for(const key of ['Titania','Triton','Saturn','Enceladus'])requestPlanetMap(key)})
    await p.waitForFunction(()=>['Titania','Triton','Saturn','Enceladus'].every(n=>planetMaps.has(n)) && coverage.has('Titania') && coverage.has('Triton'))
    await p.evaluate(()=>{for(const key of mapFiles.keys())requestPlanetMap(key)})
    await p.waitForFunction(()=>!pendingMaps.size)
    console.log('all maps decoded, waiting for idle eviction')
    await p.waitForFunction(()=>planetMaps.size<=12,null,{timeout:30000})
    await p.evaluate(()=>requestPlanetMap('Titania'))
    await p.waitForFunction(()=>coverage.has('Titania') && planetMaps.has('Titania'))
    assert.equal(await p.evaluate(()=>planetMaps.get('Earth').width),2048)
  }
  await p.context().close()
  return result
}
async function run(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
  try{
    const rows=[]
    const widths=process.argv[3]?[Number(process.argv[3])]:[1440,390]
    for(let run=0;run<Number(process.argv[4]||3);run++) for(const width of widths){
      const a=await sample(b,width,run!==1,false),d=await sample(b,width,run===1,run===0)
      const [old,current]=run===1?[d,a]:[a,d]
      assert.deepEqual(current.hashes,old.hashes)
      assert.ok(current.mapMiB<old.mapMiB)
      rows.push({width,old,current})
      console.log("Earth layers identical")
      fs.mkdirSync(".quality",{recursive:true})
      fs.writeFileSync(".quality/textures.json",JSON.stringify(rows,null,2))
    }

  }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
