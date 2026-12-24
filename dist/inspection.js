 "use strict";
const parts={
  ISS:[["Solar arrays","The long copper-coloured wings turn sunlight into electricity."],["Truss","The long backbone supports the arrays, radiators and equipment."],["Crew modules","The pressurised cylinders contain living space and laboratories."]],
  Hubble:[["Aperture","Light enters the open end of the barrel and travels to the primary mirror."],["Solar arrays","Two wings supply electricity to the observatory."],["Instrument bay","At the rear, cameras and spectrographs record the focused light."]]
};
function inspectExtras(p){
  const panel=$("extras");
  panel.replaceChildren();panel.hidden=true;
  adjustSheet(0);
  const root=p.name==="M87"?"M87*":p.name==="Andromeda nucleus"?"M31*":null;
  const add=(name,action)=>{
    panel.hidden=false;
    const btn=document.createElement("button");btn.type="button";btn.textContent=name;btn.onclick=action;panel.append(btn);return btn;
  };
  if(root)add("Explore "+root,()=>showPlanet({name:root,center:p.name,type:"shadow",kind:"Black hole · simulated sky",facts:[["Host",p.name],["Viewpoint","10 horizon radii"],["Lens model","Non-rotating black hole"]],note:"Drag to change your viewing angle. The bright arc shows light bent from the far side of a model disk. The gas and orientation are illustrative. Zoom changes magnification at a fixed distance.",source:p.source}));
  if(parts[p.name]){
    const note=document.createElement("p");
    for(const [i,[name,desc]] of parts[p.name].entries())add(name,()=>{
      flight.longitude=flight.initialLongitude+[.1,.25,.42][i];flight.latitude=[.15,-.37,.54][i];
      flight.magnification=1.13;updateMagnification();note.textContent=desc;
    });
    panel.append(note);
  }
  if(p.name==="Enceladus")add("See the south polar jets",()=>{flight.latitude=0;flight.magnification=.8;updateMagnification()});
}
function adjustSheet(n){
  sheetShift=Math.min(.19,Math.max(-.17,n));
  $("planetDetails").style.setProperty("--sheet",(43+sheetShift*100)+"svh");
  $("wideView").style.setProperty("--sheet",(43+sheetShift*100)+"svh");
  $("fold").style.setProperty("--sheet",(43+sheetShift*100)+"svh");
}
document.addEventListener("DOMContentLoaded",()=>{
  const handle=$("sheetGrip"),wide=$("wideView");
  let origin,moved=false;
  handle.onpointerdown=e=>{origin=e.clientY+sheetShift*innerHeight;moved=false;handle.setPointerCapture(e.pointerId)};
  handle.onpointermove=e=>{if(handle.hasPointerCapture(e.pointerId)){moved=true;adjustSheet((origin-e.clientY)/innerHeight)}};
  handle.onclick=()=>{if(!moved)adjustSheet(sheetShift>.05?0:.17);moved=false};
  wide.hidden=false;
  wide.onclick=async()=>{
    if(document.fullscreenElement){await document.exitFullscreen();return}
    if(stage.classList.contains("folded")){stage.classList.remove("folded");return}
    stage.classList.add("folded");
    try{await document.documentElement.requestFullscreen()}catch{}
  };
  document.addEventListener("fullscreenchange",()=>{if(!document.fullscreenElement)stage.classList.remove("folded")});
  new MutationObserver(()=>{
    wide.textContent=document.fullscreenElement?"Exit full screen":stage.classList.contains("folded")?"Restore":"Full screen";
    if(!flight&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  }).observe(stage,{attributes:true,attributeFilter:["class"]});
});

function compareSizes(moon,cx,cy,s){
  const unit=moon?6371:695700;
  const objects=moon?[planetCatalog[2],companions[0]]:[solarStar,...planetCatalog];
  const factor=s*(moon?.56:.46);
  for(const [i,p] of objects.entries()){
    const x=cx+s*(moon?(i?.65:-.33):i?.21+(i%2===0?.51:0):-.44);
    const y=cy+(moon||!i?0:s*((Math.ceil(i/2)-2.5)*.39));
    const radius=factor*(p===solarStar?1:p.diameter/(2*unit));
    const light=[-.47,-.32,.82];
    if(radius<1.6)glow(x,y,4,"#8ab6e48a");
    if(p===solarStar)glow(x,y,radius*1.52,"#f4922b88");
    if(!flight||flight.planet!==p)drawPlanetSphere(sky,p.name,x,y,radius,sceneTime*.034+yaw/TAU,light,{slot:"size",resolution:i?72:288,tilt:p.name==="Saturn"?-.26:0,latitude:pitch-.65});
    if(radius<1.6)dot(sky,x,y,radius,p.color);
    sky.font="12px system-ui";
    const width=sky.measureText(p.name).width;
    const labelX=x-width/2,labelY=y+radius+17;
    label(p.name,labelX,labelY);
    if(stop===(moon?1:2))planetTargets.push({planet:p,x,y,radius,light,labelX,labelY,width});
  }
}
