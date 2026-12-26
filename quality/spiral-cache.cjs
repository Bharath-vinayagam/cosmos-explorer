// Regenerate the default, stationary Milky Way dust pass after shader changes.
// The independently projected stars, labels and every other angle stay live.
const {chromium}=require("playwright-core")
const fs=require("node:fs")
;(async()=>{
  const browser=await chromium.launch({channel:"chrome",args:["--enable-unsafe-swiftshader"]})
  try{
    const page=await browser.newPage({deviceScaleFactor:2})
    const core=fs.readFileSync('dist/cosmos.js','utf8')
    await page.addScriptTag({content:core.slice(core.indexOf('function random('),core.indexOf('const rng ='))})
    const src=fs.readFileSync("dist/deep-space.js","utf8")
    await page.addScriptTag({content:src.slice(0,src.indexOf("const skySource="))})
    const png=await page.evaluate(()=>{
      const surface=document.createElement("canvas")
      surface.width=surface.height=1024
      const ctx=surface.getContext("2d",{alpha:false})
      window.sky=ctx
      window.flight=null
      window.journeyPosition=4
      const render=newDeepEngine()
      if(!render||!render(spiralShader,512,512,512,[0,.89,.2,1.24],[0,0,0,0],0,ctx))throw Error("WebGL required")
      if(ctx.getImageData(512,512,1,1).data[0]<50)throw Error("Empty spiral")
      return surface.toDataURL()
    })
    fs.writeFileSync("dist/spiral-default.png",Buffer.from(png.split(",")[1],"base64"))
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
