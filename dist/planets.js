"use strict";

const planetCatalog = [
  {name:"Mercury", a:.387, e:.206, days:87.97, diameter:4879, inclination:7.00, color:"#a79e94"},
  {name:"Venus", a:.723, e:.007, days:224.70, diameter:12104, inclination:3.39, color:"#e1bf8f", map:"venus_atmosphere"},
  {name:"Earth", a:1, e:.017, days:365.26, diameter:12742, inclination:0, color:"#538cba", map:"earth_daymap"},
  {name:"Mars", a:1.524, e:.093, days:686.98, diameter:6779, inclination:1.85, color:"#c97854"},
  {name:"Jupiter", a:5.203, e:.048, days:11.862615*365.25, diameter:139822, inclination:1.30, color:"#d7ae91", kind:"Gas giant", flatten:.935},
  {name:"Saturn", a:9.537, e:.054, days:29.447498*365.25, diameter:116464, inclination:2.49, color:"#e3c18f", kind:"Gas giant", flatten:.902},
  {name:"Uranus", a:19.19, e:.047, days:84.016846*365.25, diameter:50724, inclination:.77, color:"#9ccacb", kind:"Ice giant", flatten:.977},
  {name:"Neptune", a:30.07, e:.009, days:164.79132*365.25, diameter:49244, inclination:1.77, color:"#628ab9", kind:"Ice giant", flatten:.983},
];

const planetMaps = new Map();
// A single small atlas gets the real colour, cloud and night maps on screen together.
const earthPreview=new Image();
earthPreview.fetchPriority="high";
earthPreview.onload=()=>{
  const tile=document.createElement("canvas");
  tile.width=512;tile.height=256;
  const ctx=tile.getContext("2d",{willReadFrequently:true});
  ["Earth","Night","Clouds"].forEach((key,i)=>{
    if(planetMaps.has(key))return;
    ctx.drawImage(earthPreview,0,-i*256);
    planetMaps.set(key,ctx.getImageData(0,0,512,256));
  });
  performance.mark("earth-preview");
};
earthPreview.src="earth-preview.webp";
const sphereBuffers = new Map();
const sphereGeometry = new Map();
const worldColors = new Map(planetCatalog.map(({name,color})=>[name,color]));
worldColors.set("Sun","#ffab48");
worldColors.set("Moon","#a5a3a0");

// Keep shared artwork resident. Evict only idle maps, never a visible group.
const mapFiles=new Map(),pendingMaps=new Set(),lastUse=new Map();
const earthLayers=["Earth","Night","Clouds"];
const sharedMaps=new Set([...earthLayers,"Moon","Sun","Mars"]);
let trimTimer;
function trimMaps(){
  trimTimer=0;
  const now=performance.now();
  for(const [name,t] of [...lastUse].sort((a,b)=>a[1]-b[1])){
    if(lastUse.size<=6)break;
    if(now-t<6000)continue;
    planetMaps.delete(name);
    orbitalCopies.delete(name);
    coverage.delete(name);
    lastUse.delete(name);
  }
  if(lastUse.size>6)trimTimer=setTimeout(trimMaps,3000);
}
function registerPlanetMap(name,file){mapFiles.set(name,file)}
// Decode upcoming planets on one short-lived worker. Retain the same
// JPEG sources and dimensions. Older engines use the queued canvas path.
let mapReader=null,readerUnavailable=false;
const jobs=new Map();
function decodeAhead(name,file,ready){
  if(readerUnavailable||!window.Worker||!window.OffscreenCanvas||!window.createImageBitmap)return false;
  function stopReader(){
    mapReader?.terminate();mapReader=null;
    const remaining=[...jobs.values()];jobs.clear();
    remaining.forEach(job=>job.retry());
  }
  try{
    if(!mapReader){
      mapReader=new Worker("map-reader.js?v=motion43");
      mapReader.onerror=mapReader.onmessageerror=()=>{readerUnavailable=true;stopReader()};
      mapReader.onmessage=({data:{key,pixels}})=>{
        const job=jobs.get(key);
        if(!job)return;
        jobs.delete(key);
        if(pixels)job.ready(pixels);else job.retry();
        if(!jobs.size)stopReader()
      };
    }
    const retry=()=>{pendingMaps.delete(name);requestPlanetMap(name,"auto")};
    jobs.set(name,{ready,retry});
    mapReader.postMessage({key:name,url:"2k_"+file+".jpg"});
    return true;
  }catch{
    jobs.delete(name);readerUnavailable=true;stopReader();return false
  }
}
const mapQueue=[];
function pumpMaps(){
  const decode=mapQueue.shift();
  if(!decode)return;
  try{decode()}finally{if(mapQueue.length)requestAnimationFrame(pumpMaps)}
}
// Browsers without worker canvas support only need a small working copy
// for the 48px orbital sprites. Preserve the original URL for inspection.
const orbitalCopies=new Set(),upgrades=new Set();
function requestPlanetMap(name,priority="auto"){
  const file=mapFiles.get(name);
  if(!file)return;
  if(pendingMaps.has(name)){
    if(priority!=="low"&&orbitalCopies.has(name))upgrades.add(name);
    return;
  }
  if(planetMaps.has(name)&&(!orbitalCopies.has(name)||priority==="low")){
    if(lastUse.has(name))lastUse.set(name,performance.now());
    return;
  }
  pendingMaps.add(name);
  let preview=false;
  function ready(pixels){
    pendingMaps.delete(name);
    planetMaps.set(name,pixels);
    if(!preview)orbitalCopies.delete(name);
    if(upgrades.delete(name)&&preview)requestPlanetMap(name,"high");
    if(earthLayers.includes(name)&&earthLayers.every(k=>planetMaps.get(k)?.width===2048))loadSharedMaps();
    if(!sharedMaps.has(name)){
      lastUse.set(name,performance.now());
      if(lastUse.size>6&&!trimTimer)trimTimer=setTimeout(trimMaps,7000);
    }
  }
  if(priority==="low"&&!sharedMaps.has(name)&&planetCatalog.some(p=>p.name===name)){
    if(decodeAhead(name,file,ready))return;
    preview=true;
    orbitalCopies.add(name);
  }
  const image = new Image();
  image.fetchPriority=priority;
  image.onerror=()=>{setTimeout(()=>pendingMaps.delete(name),10000)};
  function readPixels(){
    const map = document.createElement("canvas");
    map.width = Math.min(preview?256:2048, image.naturalWidth);
    map.height = Math.round(map.width * image.naturalHeight / image.naturalWidth);
    const context = map.getContext("2d");
    context.drawImage(image,0,0,map.width,map.height);
    const pixels=context.getImageData(0,0,map.width,map.height);
    map.width=map.height=0;
    if(name==="Titania"||name==="Triton"){
      try{
        const job=new Worker("terrain.js?v=18a");
        job.onmessage=({data})=>{coverage.set(name,data.mask);ready(data.pixels);job.terminate()};
        job.onerror=()=>{job.terminate();completeTerrain(name,pixels);ready(pixels)};
        job.postMessage({name,pixels});return;
      }catch{completeTerrain(name,pixels)}
    }
    ready(pixels);
  }
  image.onload=()=>{
    if(priority!=="low"||sharedMaps.has(name))return readPixels();
    if(mapQueue.push(readPixels)===1)requestAnimationFrame(pumpMaps);
  };
  image.src = "2k_" + file + ".jpg" + (name==="Triton"?"?v=usgs18":"");
}

for (const planet of planetCatalog) registerPlanetMap(planet.name,planet.map ?? planet.name.toLowerCase());
registerPlanetMap("Night","earth_nightmap");
registerPlanetMap("Clouds","earth_clouds");
registerPlanetMap("Sun","sun");
registerPlanetMap("Moon","moon");

for(const key of earthLayers)requestPlanetMap(key,"high");
// The Moon appears alongside Earth. Shared lab art can load at lower priority.
function loadSharedMaps(){
  for(const key of ["Moon","Sun","Mars"])requestPlanetMap(key,"low");
}
// Keep shared art available if a layer fails to load.
setTimeout(loadSharedMaps,4000);

function normals(resolution) {
  if (!sphereGeometry.has(resolution)) {
    const points = new Float32Array(6*resolution*resolution);
    let i=0;
    const half = resolution/2;
    for(let row=0;row<resolution;row++) for(let column=0;column<resolution;column++){
      const x=(column+.5-half)/half, y=(row+.5-half)/half;
      const squared=x*x+y*y;
      if(squared>1) continue;
      const z=Math.sqrt(1-squared);
      points[i++]=4*(row*resolution+column);
      points[i++]=x;points[i++]=y;points[i++]=z;
      points[i++]=.5+Math.atan2(x,z)/(2*Math.PI);
      points[i++]=.5+Math.asin(y)/Math.PI;
    }
    if(sphereGeometry.size>=16)sphereGeometry.delete(sphereGeometry.keys().next().value);
    sphereGeometry.set(resolution,points.slice(0,i));
  }
  return sphereGeometry.get(resolution);
}

function mappedPixel(map,u,v) {
  return 4*(Math.min(map.height-1,Math.floor(v*map.height))*map.width+Math.floor((u-Math.floor(u))*map.width));
}

function makeStellarSurface(name) {
  if(planetMaps.has(name)) return;
  const width=512,height=256,data=new Uint8ClampedArray(width*height*4);
  const warm=name==="Proxima Centauri",seed=warm?417:238;
  const colors=warm ? [[87,25,20],[228,94,48],[255,194,131]] : [[68,93,146],[173,200,241],[238,245,255]];
  for(let row=0;row<height;row++){
    const lat=(row/height-.5)*Math.PI,flat=Math.cos(lat),y=Math.sin(lat);
    for(let col=0;col<width;col++){
      const lon=col/width*2*Math.PI,x=flat*Math.cos(lon),z=flat*Math.sin(lon);
      const groups=stellarNoise(x*4,y*4,z*4,seed),patch=stellarNoise(x*10,y*10,z*10,seed+14);
      const texture=stellarNoise(x*30+patch*2,y*30+groups,z*30,seed+71);
      const fine=stellarNoise(x*58,y*58,z*58,seed+31);
      const active=groups>.63 && patch<.42 ? .25 : 0;
      const energy=Math.max(0,Math.min(.999,.13+groups*.29+patch*.24+texture*.29+fine*.15-active));
      const bin=energy<.5?0:1,t=energy*2-bin;
      const i=(row*width+col)*4;
      for(let c=0;c<3;c++) data[i+c]=colors[bin][c]+(colors[bin+1][c]-colors[bin][c])*t;
      data[i+3]=255;
    }
  }
  planetMaps.set(name,{width,height,data});
}

function drawPlanetSphere(context,name,x,y,radius,rotation,light,options={}) {
  const {resolution=48, flatten=1, tilt=0, latitude=0, ringOpening=.34, slot="orbit",emissive=false}=options;
  requestPlanetMap(name,options.orbitSprite?"low":"auto");
  const source=planetMaps.get(name);
  const clouds=name==="Earth" && planetMaps.get("Clouds");
  const id=name+":"+slot;
  if(sphereBuffers.get(id)?.canvas.width!==resolution){
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=resolution;
    const scratch=canvas.getContext("2d");
    if(sphereBuffers.size>=32&&!sphereBuffers.has(id))sphereBuffers.delete(sphereBuffers.keys().next().value);
    sphereBuffers.set(id,{canvas,scratch,pixels:scratch.createImageData(resolution,resolution),key:""});
  }
  const sprite=sphereBuffers.get(id);
  const key=[Math.round(rotation*120),Math.round(latitude*120),...light.map(component=>Math.round(component*32)),source?.width,clouds?.width,showSurvey,planetMaps.has("Night")].join("/");
  if(key!==sprite.key){
    const geometry=normals(resolution);
    const fallback=worldColors.get(name).slice(1).match(/../g).map(part=>parseInt(part,16));
    const survey=showSurvey&&coverage.get(name);
    const pixels=sprite.pixels.data;
    const simple=source&&!survey&&name!=="Enceladus"&&!clouds&&name!=="Earth"&&name!=="Titan";
    const sin=Math.sin(latitude), cos=Math.cos(latitude), shifted=latitude!==0;
    for(let i=0;i<geometry.length;i+=6){
      const p=geometry[i], nx=geometry[i+1], ny=geometry[i+2], nz=geometry[i+3];
      const viewY=ny*cos-nz*sin, viewZ=ny*sin+nz*cos;
      const u=(shifted ? .5+Math.atan2(nx,viewZ)/(2*Math.PI) : geometry[i+4])+rotation;
      const v=shifted ? .5+Math.asin(Math.max(-1,Math.min(1,viewY)))/Math.PI : geometry[i+5];
      const index=source ? mappedPixel(source,u,v) : 0;
      const cloud=clouds ? Math.max(0,(clouds.data[mappedPixel(clouds,u+.018,v)]-26)/270) : 0;
      const shadow=clouds?clouds.data[mappedPixel(clouds,u+.016,v+.002)]/255:0;
      const cosine=nx*light[0]+ny*light[1]+nz*light[2];
      const sunlight=emissive ? .35+.65*Math.sqrt(nz) : name==="Sun" ? .68+.32*nz : .105+.895*Math.pow(Math.max(0,cosine),.72);
      const haze=name==="Titan" ? Math.pow(1-nz,4)*(.28+.65*Math.max(0,cosine)) : 0;
      const rim=name==="Earth" ? (1-nz)**3*(.22+Math.max(0,cosine)) : 0;
      const glint=clouds&&source&&source.data[index+2]>source.data[index]*1.35?Math.pow(Math.max(0,(cosine+nz)/Math.sqrt(2+2*light[2])),52)*95:0;
      if(simple){
        pixels[p]=source.data[index]*sunlight;
        pixels[p+1]=source.data[index+1]*sunlight;
        pixels[p+2]=source.data[index+2]*sunlight;
      }else for(let channel=0;channel<3;channel++){
        const base=source ? source.data[index+channel] : fallback[channel];
        const reflectance=survey&&survey[index/4]<35?[25,119,197][channel]:name==="Enceladus" ? Math.min(250,base*1.38) : base;
        sprite.pixels.data[p+channel]=((reflectance*(1-.24*shadow)+glint)*(1-cloud)+238*cloud)*sunlight+rim*[22,65,134][channel]+haze*[77,139,210][channel];
      }
      sprite.pixels.data[p+3]=Math.min(255,nz*nz*resolution*80);
    }
    sprite.scratch.putImageData(sprite.pixels,0,0);
    sprite.key=key;
  }
  context.save();
  context.translate(x,y);
  context.rotate(tilt);
  const rings=name==="Saturn";
  if(rings) drawRings(context,radius,ringOpening,Math.PI,2*Math.PI);
  context.drawImage(sprite.canvas,-radius,-radius*flatten,radius*2,radius*2*flatten);
  if(rings) drawRings(context,radius,ringOpening,0,Math.PI);
  context.restore();
}

// A radial profile based on the main-ring boundaries in NASA's fact sheet.
// The fine ringlets are illustrated, while the wide Cassini Division is preserved.
const ringBands=[
  {inner:74658,outer:91975,color:[163,143,126],opacity:.43},
  {inner:91975,outer:117507,color:[218,193,154],opacity:.88},
  {inner:117507,outer:122340,color:[145,129,111],opacity:.14},
  {inner:122340,outer:136780,color:[196,174,151],opacity:.73},
  {inner:140180,outer:140780,color:[209,191,159],opacity:.45},
];

function drawRings(context, radius, opening, start, end) {
  const equator=60268, near=start===0;
  const step=radius>65?460:radius>25?1050:2450;
  for(const {inner,outer,color,opacity} of ringBands){
    const stripes=Math.ceil((outer-inner)/step);
    const width=(outer-inner)/stripes;
    for(let i=0;i<stripes;i++){
      const km=inner+width*(i+.5);
      const distance=km/equator;
      const pattern=Math.sin(km*.012)*.075+Math.cos(km*.0034)*.09+Math.sin(km*.00081)*.085;
      const encke=Math.abs(km-133589)<210?.16:1;
      const alpha=Math.max(.04,(opacity+pattern)*encke)*(near?1:.78);
      const tint=color.map(value=>Math.round(value*(near?1:.94)));
      // Scale the whole annulus in projection so its thickness foreshortens too.
      context.save();
      context.scale(1,opening);
      context.beginPath();
      context.arc(0,0,radius*distance,start,end);
      context.lineWidth=Math.max(.42,radius*width/equator*1.15);
      context.strokeStyle=`rgba(${tint.join(",")},${alpha})`;
      context.stroke();
      context.restore();
    }
  }
}
