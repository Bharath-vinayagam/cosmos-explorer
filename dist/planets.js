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
const sphereBuffers = new Map();
const sphereGeometry = new Map();
const worldColors = new Map(planetCatalog.map(({name,color})=>[name,color]));
worldColors.set("Sun","#ffab48");
worldColors.set("Moon","#a5a3a0");

function loadPlanetMap(name, file) {
  const image = new Image();
  image.onload = () => {
    const map = document.createElement("canvas");
    map.width = Math.min(["Earth","Clouds","Night","Enceladus","Saturn","Uranus","Neptune","Titania","Triton"].includes(name) ? 2048 : 1024, image.naturalWidth);
    map.height = Math.round(map.width * image.naturalHeight / image.naturalWidth);
    const context = map.getContext("2d");
    context.drawImage(image,0,0,map.width,map.height);
    const pixels=context.getImageData(0,0,map.width,map.height);
    if(name==="Titania"||name==="Triton")completeTerrain(name,pixels);
    planetMaps.set(name,pixels);
  };
  image.src = "2k_" + file + ".jpg";
}

for (const planet of planetCatalog) loadPlanetMap(planet.name,planet.map ?? planet.name.toLowerCase());
loadPlanetMap("Night","earth_nightmap");
loadPlanetMap("Clouds","earth_clouds");
loadPlanetMap("Sun","sun");
loadPlanetMap("Moon","moon");

function normals(resolution) {
  if (!sphereGeometry.has(resolution)) {
    const points = [];
    const half = resolution/2;
    for(let row=0;row<resolution;row++) for(let column=0;column<resolution;column++){
      const x=(column+.5-half)/half, y=(row+.5-half)/half;
      const squared=x*x+y*y;
      if(squared>1) continue;
      const z=Math.sqrt(1-squared);
      points.push(4*(row*resolution+column), x, y, z, .5+Math.atan2(x,z)/(2*Math.PI), .5+Math.asin(y)/Math.PI);
    }
    sphereGeometry.set(resolution,new Float32Array(points));
  }
  return sphereGeometry.get(resolution);
}

function mappedPixel(map,u,v) {
  return 4*(Math.min(map.height-1,Math.floor(v*map.height))*map.width+Math.floor((u-Math.floor(u))*map.width));
}

function stellarNoise(x,y,z,seed) {
  const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);
  const fade=t=>t*t*(3-2*t);
  const tx=fade(x-ix),ty=fade(y-iy),tz=fade(z-iz);
  const coefficient=(a,b,c)=>{
    let n=Math.imul(a+seed,374761393)^Math.imul(b,668265263)^Math.imul(c,1274126177);
    n=Math.imul(n^(n>>>13),1274126177);
    return ((n^(n>>>16))>>>0)/4294967295;
  };
  const mix=(a,b,t)=>a+(b-a)*t;
  const layer=k=>mix(
    mix(coefficient(ix,iy,k),coefficient(ix+1,iy,k),tx),
    mix(coefficient(ix,iy+1,k),coefficient(ix+1,iy+1,k),tx),ty);
  return mix(layer(iz),layer(iz+1),tz);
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
  const source=planetMaps.get(name);
  const clouds=name==="Earth" && planetMaps.get("Clouds");
  const id=name+":"+slot;
  if(!sphereBuffers.has(id)){
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=resolution;
    const scratch=canvas.getContext("2d");
    sphereBuffers.set(id,{canvas,scratch,pixels:scratch.createImageData(resolution,resolution),key:""});
  }
  const sprite=sphereBuffers.get(id);
  const key=[Math.round(rotation*120),Math.round(latitude*120),...light.map(component=>Math.round(component*32)),!!source,!!clouds,showSurvey,planetMaps.has("Night")].join("/");
  if(key!==sprite.key){
    const geometry=normals(resolution);
    const fallback=worldColors.get(name).slice(1).match(/../g).map(part=>parseInt(part,16));
    const sin=Math.sin(latitude), cos=Math.cos(latitude), shifted=latitude!==0;
    for(let i=0;i<geometry.length;i+=6){
      const p=geometry[i], nx=geometry[i+1], ny=geometry[i+2], nz=geometry[i+3];
      const viewY=ny*cos-nz*sin, viewZ=ny*sin+nz*cos;
      const u=(shifted ? .5+Math.atan2(nx,viewZ)/(2*Math.PI) : geometry[i+4])+rotation;
      const v=shifted ? .5+Math.asin(Math.max(-1,Math.min(1,viewY)))/Math.PI : geometry[i+5];
      const index=source ? mappedPixel(source,u,v) : 0;
      const cloud=clouds ? Math.max(0,(clouds.data[mappedPixel(clouds,u+.018,v)]-26)/270) : 0;
      const cosine=nx*light[0]+ny*light[1]+nz*light[2];
      const sunlight=emissive ? .35+.65*Math.sqrt(nz) : name==="Sun" ? .68+.32*nz : .105+.895*Math.pow(Math.max(0,cosine),.72);
      const haze=name==="Titan" ? Math.pow(1-nz,4)*(.28+.65*Math.max(0,cosine)) : 0;
      const rim=name==="Earth" ? (1-nz)**3*(.22+Math.max(0,cosine)) : 0;
      for(let channel=0;channel<3;channel++){
        const base=source ? source.data[index+channel] : fallback[channel];
        const reflectance=showSurvey&&coverage.has(name)&&coverage.get(name)[index/4]<35?[25,119,197][channel]:name==="Enceladus" ? Math.min(250,base*1.38) : base;
        sprite.pixels.data[p+channel]=(reflectance+(238-reflectance)*cloud)*sunlight+rim*[22,65,134][channel]+haze*[77,139,210][channel];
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
