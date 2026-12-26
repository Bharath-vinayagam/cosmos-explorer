const {chromium,webkit}=require('playwright-core'),fs=require('fs'),path=require('path')
const live=process.argv.includes('--live'),mode=live?'live':'local'
fs.mkdirSync('.quality',{recursive:true})
;(async()=>{
for(const [engine,width] of [[chromium,1440],[chromium,390],...(process.argv.includes('--webkit')?[[webkit,393]]:[])]){
 const b=await engine.launch(engine===chromium?{channel:'chrome',args:['--enable-unsafe-swiftshader']}:{});try{
 const p=await b.newPage({viewport:{width,height:width===1440?960:844},deviceScaleFactor:width===1440?1:2,isMobile:width!==1440,hasTouch:width!==1440})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(60000)
 if(!live)await p.route('https://cosmos.test/**',r=>r.fulfill({path:path.resolve('dist',new URL(r.request().url()).pathname.slice(1)||'index.html')}))
 await p.goto(live?'https://cosmos-explorer-delta-three.vercel.app/?audit=motion43':'https://cosmos.test/',{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>typeof planetMaps!=='undefined'&&planetMaps.size>=6)
 await p.evaluate(()=>{window.motionRender=Boolean(document.createElement('canvas').getContext('webgl'))})
 const result=await p.evaluate(async()=>{
 const data=[]
 const next=()=>new Promise(requestAnimationFrame)
 for(const i of [1,2,3,4,5,6,7,8,9,8,7,6,5,4,3]){
   const frame=[await next()]
   scrollToStop(i)
   do{frame.push(await next())}while(travelGoal||frame.at(-1)-frame[0]<850)
   const gaps=frame.slice(1).map((x,j)=>Math.round(x-frame[j]))
   data.push([i,Math.round(gaps.length*1000/(frame.at(-1)-frame[0])),Math.max(...gaps),gaps.filter(x=>x>50).length,journey.dataset.chapter])
 }
 return data
 })
 console.log(mode,width,JSON.stringify(result),'WebGL',await p.evaluate(()=>window.motionRender),errors.slice(0,3))
 if(errors.length||result.some(row=>row[0]!==Number(row[4])))process.exitCode=1
 await p.waitForFunction(()=>planetCatalog.every(planet=>planetMaps.has(planet.name)),null,{timeout:30000})
 fs.writeFileSync('.quality/'+mode+width+'.json',JSON.stringify(result))
 {
  await p.locator('#discover').evaluate(e=>e.scrollIntoView({behavior:'instant'}))
  await p.waitForTimeout(1200)
  console.log(width,'cards',await p.locator('#discover canvas').count(),'errors',errors.slice(0,3))
  if(errors.length||await p.locator('#discover canvas').count()!==8)process.exitCode=1
  await p.screenshot({path:'.quality/'+mode+width+'.jpg',quality:85,scale:'css'})
 }
 }finally{await b.close()}
}
})().catch(e=>{console.error(e);process.exitCode=1})
