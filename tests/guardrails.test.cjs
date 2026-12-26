const test=require('node:test'), assert=require('node:assert/strict')
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path')
const root=path.resolve(__dirname,'../dist')
const read=f=>fs.readFileSync(path.join(root,f),'utf8')
const run=(file,end,expr,globals={})=>vm.runInNewContext(read(file).split(end)[0]+'\n;'+expr,globals)
const close=(a,b,t)=>assert.ok(Math.abs(a-b)<=t,a+' expected '+b+' ± '+t)
const AU=149597870.7, LY=9.46073e12

test('Science | planet units, orbital periods and Journey distances',()=>{
  // Rounded cross-checks, km, AU, Earth days. https://ssd.jpl.nasa.gov/planets/phys_par.html
  const expected={Mercury:[4879,.387,88],Venus:[12104,.723,224.7],Earth:[12742,1,365.26],
    Mars:[6779,1.524,687],Jupiter:[139822,5.203,4333],Saturn:[116464,9.54,10756],
    Uranus:[50724,19.19,30687],Neptune:[49244,30.07,60190]}
  const planets=run('planets.js','const planetMaps','planetCatalog')
  assert.deepEqual(Array.from(planets,p=>p.name),Object.keys(expected))
  for(const p of planets){
    const [d,a,t]=expected[p.name]
    close(p.diameter,d,2)
    close(p.a,a,.005)
    close(p.days,t,t*.003)
    close(p.days/365.25/p.a**1.5,1,.01)
    assert.ok(p.e>=0 && p.e<1)
  }
  const s=run('cosmos.js','const scene =','({AU,LY,stages})',{largeStops:[]})
  assert.equal(s.AU,AU)
  close(s.LY,299792.458*86400*365.25,1e7)
  const ranges=vm.runInNewContext(read('destiny.js').match(/const ranges\s*=\s*(\[[^;]+\]);/)[1],{AU,LY})
  assert.deepEqual(Array.from(ranges,r=>r[1]),[384400,AU,225e6,4.24*LY,2.5e6*LY])
  assert.deepEqual(Array.from(s.stages,r=>r[5]),[planets[2].diameter,ranges[0][1],planets[7].a*AU,ranges[3][1],1e5*LY,92e9*LY])
})

test('Education | film sources, uncertainty and chronological order',()=>{
  const story=JSON.parse(read('film/story.json'))
  assert.equal(story.length,41)
  let last=-1
  for(const s of story){
    assert.ok(s.title && s.chapter && s.age && s.t>last && s.t<310)
    last=s.t
    assert.match(s.source,/^https:\/\/(science\.nasa\.gov|arxiv\.org|coolcosmos\.ipac\.caltech\.edu|ocean\.si\.edu)\//)
    assert.ok(['Artistic interpretation','Supported theory','Hypothesis','Observation','Model projection','Speculation'].includes(s.status))
    if(s.t>=268) assert.equal(s.status,s.t<275?'Hypothesis':s.t<290?'Speculation':'Artistic interpretation')
  }
})

test('Physics | numerical stability, escape boundary and conserved quantities',()=>{
  const orbit=run('orbit-lab.js','function labUnits','makeOrbit',{AU,TAU:2*Math.PI})
  const standard={mass:1,launch:1,ratio:1,tilt:0}
  for(const key of Object.keys(standard)) for(const v of [NaN,Infinity,...(key==='tilt'?[]:[0,-1])])
    assert.throws(()=>orbit({...standard,[key]:v}),{name:'RangeError'})
  for(const mass of [.25,1,3]) for(const launch of [.3,1,3])
  for(const ratio of [.55,1,1.3,Math.SQRT2,1.75]) for(const tilt of [0,85]){
    const o=orbit({mass,launch,ratio,tilt})
    assert.equal(o.escape,ratio>=Math.SQRT2)
    assert.ok(o.duration>0 && o.path.flat().every(Number.isFinite))
    for(let i=0;i<=32;i++){
      const {point:[x,y,z],velocity:[u,v,w],distance,speed,gravity}=o.sample(o.duration*i/32)
      close(Math.hypot(x,y,z),distance,1e-7)
      close(Math.hypot(u,v,w),speed,1e-7)
      close(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)/(launch*ratio*o.circular),1,1e-6)
      close((speed/o.circular)**2/2-launch/distance,ratio**2/2-1,1e-6)
      close(gravity*distance**2/mass,.00593,.00001)
    }
  }
})

test('Physics | light bending, clock ordering and horizon continuity',()=>{
  const rel=run('spacetime-scenes.js','function drawSolarRay','solarRelativity')
  const r=rel(1,1,.01,1)
  close(r.deflection,1.75,.005)
  close(rel(1,1,.01,2).deflection,r.deflection/2,1e-9)
  assert.ok(r.lagRate>rel(1,1,.02,1).lagRate && rel(1,1,1,1).lagRate===0)
  const shadow=run('free-fall.js','function infallingShadow','('+read('free-fall.js').match(/function infallingShadow[^]*?\n\}/)[0]+')')
  for(const x of [1,1.5]) close(shadow(x-1e-7),shadow(x+1e-7),.001)
})

test('Accessibility | captions stay ordered and inside film duration',()=>{
  const stamp=s=>s.split(':').reduce((t,n)=>t*60+Number(n),0)
  const cues=read('film/en.vtt').split(/\r?\n/).filter(l=>l.includes('-->'))
  assert.equal(cues.length,78)
  let last=0
  for(const cue of cues){
    const [a,,b]=cue.split(' ')
    assert.ok(stamp(a)>=last && stamp(b)>stamp(a) && stamp(b)<=310,cue)
    assert.doesNotMatch(cue,/\bline:[0-5]%/)
    last=stamp(b)
  }
})

for(const [folder,seconds] of [['teaser',36],['uhd',310]]) test('Film | '+folder+' complete adaptive streams through 4K',()=>{
  const dir='film/'+folder+'/'
  const master=read(dir+'auto.m3u8').replaceAll('\r','')
  for(const [level,size] of Object.entries({lite:'854x480',hd:'1280x720',full:'1920x1080',uhd:'3840x2160'})){
    assert.ok(master.includes('RESOLUTION='+size+',FRAME-RATE=24.000\n'+level+'.m3u8'))
    const list=read(dir+level+'.m3u8').replaceAll('\r','').trim()
    assert.ok(list.endsWith('#EXT-X-ENDLIST'))
    const init=list.match(/#EXT-X-MAP:URI="([\w.-]+\.mp4)"/)[1]
    assert.ok(fs.readFileSync(path.join(root,dir,init)).includes('moov'))
    const parts=[...list.matchAll(/#EXTINF:([\d.]+),\n([\w.-]+\.m4s)/g)]
    assert.equal(parts.length,seconds/2)
    assert.equal(new Set(parts.map(p=>p[2])).size,parts.length)
    for(const [,duration,name] of parts){
      close(+duration,2,.001)
      const data=fs.readFileSync(path.join(root,dir,name))
      assert.ok(data.includes('moof') && data.includes('mdat'),name)
    }
  }
})

test('Security | public output excludes sensitive file types and key blocks',()=>{
  for(const file of fs.readdirSync(root,{recursive:true})){
    assert.doesNotMatch(file,/(^|[\\/])(\.env(\.|$)|\.git([\\/]|$)|\.npmrc$)|\.(pem|p12|key)$/i)
    if(/\.(js|html|txt|json|css)$/i.test(file)) assert.doesNotMatch(read(file),/-----BEGIN [A-Z ]*PRIVATE KEY-----/,file)
  }
})
