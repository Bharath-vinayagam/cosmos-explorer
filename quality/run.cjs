const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {spawnSync}=require('node:child_process')
process.chdir(path.resolve(__dirname,'..'))
const live=process.argv.includes('--live')
const base=live?'https://cosmos-explorer-delta-three.vercel.app/':'https://cosmos.test/'
const out=live?'.quality/live':'.quality/local'
fs.mkdirSync(out,{recursive:true})
const results=[],metrics={},reviews=[],images=[]
const weights={Science:20,Physics:15,Visual:15,Performance:12,Education:10,UX:10,Film:8,Accessibility:5,Security:5}
function record(group,name,error){
  results.push({group,name,error:error?String(error):null})
  console.log(error?'FAIL':'PASS',name,error?String(error).slice(0,350):'')
  if(error && process.env.GITHUB_ACTIONS==='true'){
    // Publish just the failed check name. Detailed traces stay in the report.
    console.log('::error::'+group+' — '+name.replace(/[\r\n%]/g,' '))
  }
  if(error) process.exitCode=1
}
async function check(group,name,fn){
  try{await fn();record(group,name)}catch(e){record(group,name,e.stack)}
}
function report(){
  const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const summary=Object.entries(weights).map(([group,w])=>{
    const rows=results.filter(r=>r.group===group)
    return {group,w,pass:rows.filter(r=>!r.error).length,total:rows.length}
  })
  const score=summary.reduce((s,r)=>s+r.w*r.pass/(r.total||1),0)
  fs.writeFileSync(out+'/results.json',JSON.stringify({base,summary,results,metrics,reviews,images},null,2))
  fs.writeFileSync(out+'/report.html','<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><title>COSMOS checks</title><style>body{background:#071120;color:#edfbff;font:16px/1.5 system-ui;margin:4vw}h1,b{color:#84e9ff}pre{white-space:pre-wrap;overflow-wrap:anywhere}img{width:30%;vertical-align:top;margin:1%}strong{color:#ffad91}</style><h1>COSMOS · '+(process.exitCode?'BLOCKED':'Automated checks passed')+'</h1>'+esc(base)+' · '+new Date().toISOString()+'<p>Weighted automated pass rate '+score.toFixed(1)+'%. This measures only the checks run. Any failure blocks the suite. Review the screenshots, accessibility findings, science and device performance separately.</p>'+
    summary.map(r=>'<b>'+r.group+'</b> '+r.pass+'/'+r.total+' ('+r.w+'%)').join(' · ')+
    results.map(r=>'<div>'+esc(r.name)+(r.error?'<strong><pre>'+esc(r.error)+'</pre></strong>':' ✓')+'</div>').join('')+
    '<h2>Measurements and manual review</h2><pre>'+esc(JSON.stringify({metrics,reviews},null,2))+'</pre>'+
    images.map(i=>'<a href="'+i+'"><img loading="lazy" alt="'+i+'" src="'+i+'"></a>').join(''))
}
async function main(){
  const unit=spawnSync(process.execPath,['--test','--test-reporter=tap','tests/release.test.cjs','tests/guardrails.test.cjs'],{encoding:'utf8'})
  fs.writeFileSync(out+'/tests.txt',unit.stdout+unit.stderr)
  for(const [,fail,title] of unit.stdout.matchAll(/^(not )?ok \d+ - (.+)$/gm)){
    const group=title.split(' | ')[0]
    record(group in weights?group:/orbit|expansion/i.test(title)?'Physics':'Visual',title,fail?'See tests.txt':null)
  }
  if(unit.status!==0)record('Science','Static suite','See tests.txt')
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
  try{for(const w of [1440,390]) await check('UX',w+' browser run',()=>device(browser,w))}
  finally{await browser.close()}
}
async function device(browser,w){
  const mobile=w===390,errors=[],m=metrics[w]={}
  const p=await browser.newPage({viewport:{width:w,height:mobile?844:960},isMobile:mobile,hasTouch:mobile})
  p.setDefaultTimeout(10000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400 && r.url().startsWith(base))errors.push(r.status()+' '+r.url())})
  if(!live)await p.route(base+'**',route=>{
    const file=path.resolve('dist','.'+decodeURIComponent(new URL(route.request().url()).pathname).replace(/\/$/,'/index.html'))
    if(!file.startsWith(path.resolve('dist')+path.sep)||!fs.existsSync(file))return route.fulfill({status:404})
    return route.fulfill({path:file})
  })
  const test=(g,n,fn)=>check(g,w+' '+n,fn)
  const shot=async name=>{
    const file=w+'-'+name+'.jpg'
    await p.screenshot({path:out+'/'+file,quality:75})
    images.push(file)
  }
  async function layout(selector){
    const width=await p.evaluate(sel=>{
      const el=document.querySelector(sel)
      return Math.max(document.documentElement.scrollWidth-innerWidth,el.scrollWidth-el.clientWidth)
    },selector)
    assert.ok(width<=2,selector+' overflow '+width)
  }
  async function axe(name){
    await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
    const issues=await p.evaluate(async()=> (await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>({rule:v.id,impact:v.impact,count:v.nodes.length,sample:v.nodes[0].target})))
    reviews.push({w,name,issues})
    assert.ok(!issues.some(i=>['critical','serious'].includes(i.impact)),JSON.stringify(issues))
  }
  const response=await p.goto(base,{waitUntil:'domcontentloaded',timeout:45000})
  if(live) await test('Security','deployment headers',async()=>{
    assert.equal(response.headers()['x-content-type-options'],'nosniff')
    assert.match(response.headers()['permissions-policy']||'',/camera=\(\)/)
  })
  await test('Performance','Earth texture and frame sampling',async()=>{
    await p.waitForFunction(()=>typeof planetMaps!=='undefined' && ['Earth','Clouds','Night'].every(k=>planetMaps.get(k)?.width===2048),null,{timeout:30000})
    Object.assign(m,await p.evaluate(async()=>{
      const readyMs=Math.round(performance.now())
      for(let i=0;i<20;i++)await new Promise(requestAnimationFrame)
      return {readyMs,sampleFPS:Math.round(20000/(performance.now()-readyMs)),heapMB:Math.round(performance.memory.usedJSHeapSize/1e6)}
    }))
    assert.ok(m.sampleFPS>0)
    if(m.readyMs>5000 || m.sampleFPS<30)reviews.push({w,warning:'Repeat texture and frame timings on real hardware',...m})
  })
  await test('Performance','initial texture budget',async()=>{
    const initial=await p.evaluate(()=>({
      decodedMiB:[...planetMaps.values()].reduce((n,v)=>n+v.data.byteLength,0)/1048576,
      textureRequests:performance.getEntriesByType('resource').filter(r=>r.name.includes('/2k_')).length,
      pending:[...pendingMaps]
    }))
    m.initial=initial
    assert.ok(initial.decodedMiB<=48 && initial.textureRequests<=6,JSON.stringify(initial))
    assert.ok(initial.pending.every(k=>['Moon','Sun','Mars'].includes(k)),JSON.stringify(initial))
  })
  await test('Visual','Earth canvas and alternate view',async()=>{
    await shot('earth')
    const pixels=()=>p.locator('#scene').evaluate(c=>{
      const s=document.createElement('canvas');s.width=100;s.height=60
      const g=s.getContext('2d');g.drawImage(c,0,0,100,60)
      return Array.from(g.getImageData(0,0,100,60).data).filter((_,i)=>i%4===2)
    })
    const a=await pixels()
    await p.locator('#scene').press('ArrowRight')
    await p.waitForTimeout(400)
    const b=await pixels()
    await shot('rotated')
    m.litSamples=a.filter(x=>x>70).length
    m.changedSamples=b.filter((x,i)=>Math.abs(x-a[i])>3).length
    assert.ok(m.litSamples>60 && m.changedSamples>10,JSON.stringify(m))
  })
  await test('Accessibility','landing audit',()=>axe('Earth'))
  await test('Visual','direct moon return and nebula resolution',async()=>{
    for(const chapter of [2,3]){
      await p.evaluate(i=>scrollToStop(i,true),chapter)
      await p.waitForFunction(i=>journey.dataset.chapter===String(i),chapter)
      await p.evaluate(i=>showPlanet(i===2?companions.find(o=>o.name==='Triton'):deepSky.find(o=>o.name==='Orion Nebula')),chapter)
      await p.waitForFunction(()=>flight?.progress===1,null,{timeout:25000})
      if(chapter===2){
        await p.waitForFunction(()=>planetMaps.has('Triton'),null,{timeout:30000})
        assert.equal(await p.innerText('#backToSystem'),'Back to Neptune')
        await p.click('#backToSystem')
        await p.waitForFunction(()=>flight?.planet.name==='Neptune')
      }else{
        await p.evaluate(()=>zoomPlanet(1.55))
        await p.waitForFunction(()=>reliefSurface && (!reliefSurface.gl||reliefSurface.canvas.width>768||innerWidth<600),null,{timeout:30000})
        await p.waitForTimeout(700)
        m.orionWidth=await p.evaluate(()=>reliefSurface.canvas?.width??0)
        await shot('orion')
      }
      await p.evaluate(()=>finishFlight())
    }
    await p.evaluate(()=>scrollToStop(0,true))
    await p.waitForFunction(()=>journey.dataset.chapter==='0')
  })
  await test('Visual','Solar System and shared galaxy renderer',async()=>{
    const faults=[]
    const onConsole=msg=>{
      if(/INVALID_OPERATION|INVALID_VALUE|INVALID_ENUM|INVALID_FRAMEBUFFER_OPERATION/.test(msg.text()))faults.push(msg.text())
    }
    p.on('console',onConsole)
    try{
      for(const index of [2,4,7,4]){
        await p.evaluate(i=>scrollToStop(i),index)
        await p.waitForFunction(i=>!travelGoal && journey.dataset.chapter===String(i),index)
        await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
        if(index===2)await p.waitForFunction(()=>planetCatalog.every(o=>planetMaps.has(o.name)),null,{timeout:30000})
        if(index===7)await shot('laniakea')
      }
      await shot('milky-way-return')
      assert.deepEqual(faults,[])
    }finally{
      p.off('console',onConsole)
      await p.evaluate(()=>scrollToStop(0,true))
      await p.waitForFunction(()=>journey.dataset.chapter==='0')
    }
  })
  await test('UX','10 Journey stops',async()=>{
    await p.click('#homeGuide')
    for(let i=0;i<10;i++){
      const step='#academy [data-step="'+i+'"]'
      await p.click(step)
      await p.waitForSelector(step+'[aria-current="step"]')
      await layout('#academy')
    }
    await shot('journey')
  })
  await test('Education','12 Field Guide chapters',async()=>{
    await p.click('.guideNav25 button')
    const names=new Set()
    for(let i=0;i<12;i++){
      await p.click('#index25 [data-topic="'+i+'"]')
      await p.waitForSelector('#sky25')
      names.add(await p.innerText('#observatory25 h2'))
      assert.match(await p.getAttribute('#observatory25 article a','href'),/^https:\/\//)
      await layout('#observatory25')
      if([0,5,6,10].includes(i)){await p.waitForTimeout(350);await shot('chapter'+(i+1))}
      await p.click('#close25')
    }
    assert.equal(names.size,12)
  })
  await p.keyboard.press('Escape')
  await p.keyboard.press('Escape')
  await p.locator('#discover').evaluate(el=>el.scrollIntoView({behavior:'instant'}))
  const titles=new Set()
  for(const id of ['distance','galaxyGuide','laboratory','spacetime','stars','holes','history','studio']){
    await test('UX',id,async()=>{
      await p.evaluate(key=>location.hash=key,id)
      await p.waitForSelector('#dock canvas:visible')
      titles.add(await p.innerText('#topicTitle'))
      await layout('#dock')
      if(['galaxyGuide','spacetime','stars'].includes(id)){
        const sample=await p.evaluate(async()=>{
          const original=drawSky, times=[]
          let draws=0
          try{
            drawSky=function(...args){draws++;return original(...args)}
            do{times.push(await new Promise(requestAnimationFrame))}while(times.at(-1)-times[0]<2000)
          }finally{drawSky=original}
          const gaps=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
          return {backgroundDraws:draws,fps:Math.round(1000*gaps.length/(times.at(-1)-times[0])),
            p95Ms:Math.round(gaps[Math.floor(.95*gaps.length)]),maxMs:Math.round(gaps.at(-1))}
        })
        m[id]=sample
        if(sample.fps<30||sample.p95Ms>50)reviews.push({w,id,warning:'Check frame pacing on device',...sample})
        assert.equal(sample.backgroundDraws,0,'Hidden journey rendered behind '+id)
      }
      if(id==='stars')assert.ok(await p.locator('[data-track="lifePhase"]:visible').evaluate(el=>el.scrollWidth<=el.clientWidth+1 || innerWidth>760))
      await shot(id)
      await p.click('#allLabs')
      await p.waitForSelector('#dock',{state:'hidden'})
    })
  }
  await test('UX','distinct experiences',()=>assert.equal(titles.size,8))
  m.afterLabsMB=await p.evaluate(()=>Math.round(performance.memory.usedJSHeapSize/1e6))
  await p.goto(base+'film/?watch=film',{waitUntil:'domcontentloaded',timeout:45000})
  await p.waitForSelector('#list button',{state:'attached'})
  async function playback(name,duration){
    await p.click('#uhd')
    await p.click('#'+name)
    for(let attempt=0;attempt<2;attempt++){
      await p.waitForFunction(seconds=>{
        const v=document.querySelector('video')
        return Math.abs(v.duration-seconds)<1 && !v.paused && v.currentTime>.5 && v.readyState>=2
      },duration,{timeout:30000}).catch(()=>{})
      const state=await p.evaluate(()=>{
        const v=document.querySelector('video'),q=v.getVideoPlaybackQuality()
        return {width:v.videoWidth,seconds:v.duration,at:v.currentTime,paused:v.paused,ready:v.readyState,
          quality:document.querySelector('#quality [aria-pressed=true]')?.id,dropped:q.droppedVideoFrames,error:v.error?.code}
      })
      ;(m[name]??=[]).push(state)
      if(state.width===3840 && Math.abs(state.seconds-duration)<1 && !state.paused && state.at>.5 && state.ready>=2)return
      if(attempt || state.quality==='uhd')assert.fail(JSON.stringify(state))
      reviews.push({w,name,warning:'4K fallback, retrying once',state})
      await p.click('#uhd')
    }
  }
  await test('Film','4K playback, seeking and subtitles',async()=>{
    await playback('movie',310)
    await p.evaluate(()=>{const v=document.querySelector('video');v.pause();v.currentTime=24.6})
    await p.waitForFunction(()=>{const v=document.querySelector('video');return !v.seeking && v.textTracks[0].activeCues[0]?.text.includes('inflation')})
    assert.ok(await p.evaluate(()=>Array.from(document.querySelector('video').textTracks[0].cues).every(c=>c.line==='auto' && c.position===50)))
    await shot('film')
  })
  await test('Film','trailer playback and wide view',async()=>{
    await playback('preview',36)
    await p.click('#wide')
    await shot('trailer')
    await p.keyboard.press('Escape')
  })
  await test('Accessibility','film audit',()=>axe('film'))
  await test('UX','film responsive widths',async()=>{
    for(const width of mobile?[320,360,390,430,844]:[768,1366,1920,3840]){
      await p.setViewportSize({width,height:width===844?390:900})
      await layout('#stage')
    }
  })
  await p.close()
  assert.deepEqual(errors,[])
}
main().catch(e=>record('UX','Browser startup',e.stack)).finally(report)
