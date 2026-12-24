"use strict";
function completeTerrain(name,map){
  const {width:w,height:h,data}=map;
  const icy=name==="Triton",seed=icy?271:431;
  let state=seed;
  const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const mask=new Uint8Array(w*h),relief=new Float32Array(w*h);
  for(let i=0;i<mask.length;i++)mask[i]=Math.max(data[4*i],data[4*i+1],data[4*i+2])<36?0:36;
  for(const step of [1,-1]){
    for(let i=step>0?0:mask.length-1;i>=0&&i<mask.length;i+=step){
      const k=i-step;
      mask[i]=Math.min(mask[i],1+(mask[k]??36),1+(mask[i-w*step]??36));
    }
  }
  // Wrapped, multi-scale relief. Rims use a latitude-corrected footprint.
  for(let n=0;n<(icy?750:5200);n++){
    const x=rnd()*w,y=rnd()*h,r=1+Math.pow(rnd(),9)*(icy?8:20);
    const k=Math.max(.17,Math.sin(y*Math.PI/h));
    for(let j=Math.max(0,Math.floor(y-r*1.35));j<=Math.min(h-1,y+r*1.35);j++){
      for(let i=Math.floor(x-r*1.35/k);i<=x+r*1.35/k;i++){
        const dx=(i-x)*k/r,dy=(j-y)/r,d=Math.sqrt(dx*dx+dy*dy);
        if(d>1.35)continue;
        relief[j*w+(i+w)%w]+=(-11*Math.max(0,1-d*d)+Math.exp(-((d-1)**2)*38)*13+(dx+dy)*Math.sin(d*5)*17*(1.35-d));
      }
    }
  }
  const colors=icy?[174,174,162]:[148,145,141];
  for(let y=0;y<h;y++){
    const lat=Math.PI*(y/h-.5),a=Math.cos(lat),b=Math.sin(lat);
    for(let x=0;x<w;x++){
      const i=y*w+x;
      if(mask[i]===36)continue;
      const lon=x/w*Math.PI*2,u=Math.sin(lon)*a,v=Math.cos(lon)*a;
      let value=relief[i]*.63+(rnd()-.5)*8;
      const terrain=stellarNoise(u*9,b*6,v*9,seed);
      if(icy)value+=12*Math.sin(4*terrain+4*b)-10*Math.exp(-Math.abs(terrain-.47)*56);
      else value-=24*Math.exp(-Math.abs(terrain-.55)*72);
      for(let f=4,amp=46;f<=256;f*=2,amp*=.76)
        value+=amp*(stellarNoise(u*f,b*f,v*f,seed)-.5);
      const t=mask[i]/36,blend=t*t*(3-2*t);
      for(let c=0;c<3;c++)data[i*4+c]=data[i*4+c]*blend+(colors[c]+value)*(1-blend);
    }
  }
  if(typeof document!=="undefined")coverage.set(name,mask);
  return mask;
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


if(typeof document==="undefined")self.onmessage=({data:{name,pixels}})=>{
  const mask=completeTerrain(name,pixels);
  self.postMessage({pixels,mask},[pixels.data.buffer,mask.buffer]);
};
