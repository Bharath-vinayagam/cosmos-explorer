"use strict";

// Units of the Schwarzschild radius, Rₛ = 2GM/c².
const criticalRayOffset=3*Math.sqrt(3)/2;
const lensMinimum=1.04, lensMaximum=35;
const holeView={distance:12,offset:3.2,mode:"sky",ray:null};

function shadowDegrees(distance) {
  const sine=Math.min(1,criticalRayOffset*Math.sqrt(1-1/distance)/distance);
  const half=Math.asin(sine);
  return 360/Math.PI*(distance>=1.5?half:Math.PI-half);
}

function rayTrajectory(offset) {
  // Equatorial null geodesic with u=Rₛ/r. At incoming infinity,
  // u(0)=0, u'(0)=Rₛ/b, and u''=-u+(3/2)u².
  const step=.004, points=[];
  const acceleration=u=>-u+1.5*u*u;
  let u=0,v=1/offset;
  for(let i=1;i<=4000;i++){
    const k1u=v,k1v=acceleration(u);
    const k2u=v+step*k1v/2,k2v=acceleration(u+step*k1u/2);
    const k3u=v+step*k2v/2,k3v=acceleration(u+step*k2u/2);
    const k4u=v+step*k3v,k4v=acceleration(u+step*k3u);
    const nextU=u+step/6*(k1u+2*k2u+2*k3u+k4u);
    v+=step/6*(k1v+2*k2v+2*k3v+k4v);
    if(nextU<=0){
      const exitAngle=(i-1+u/(u-nextU))*step;
      return {points,captured:false,bend:(exitAngle-Math.PI)*180/Math.PI};
    }
    const captured=nextU>=1;
    const angle=(captured ? i-1+(1-u)/(nextU-u) : i)*step;
    const radius=captured?1:1/nextU;
    if(radius<=15) points.push([-radius*Math.cos(angle),radius*Math.sin(angle)]);
    if(captured) return {points,captured:true};
    u=nextU;
  }
  return {points,captured:null};
}

function angleLabel(value) {
  return new Intl.NumberFormat("en",{maximumFractionDigits:value<10?1:0}).format(value)+"°";
}

function updateLensing() {
  const distance=holeView.distance;
  const radius=distance.toFixed(distance<3?2:1)+" Rₛ";
  $("lensDistance").value=Math.round(1000*Math.log(distance/lensMinimum)/Math.log(lensMaximum/lensMinimum));
  $("lensRadius").textContent=radius;
  $("zoomAmount").textContent=radius;
  $("zoomOut").disabled=distance>=lensMaximum;
  $("zoomIn").disabled=distance<=lensMinimum;
  $("lensDistance").setAttribute("aria-valuetext",radius);
  $("lensShadow").textContent=angleLabel(shadowDegrees(distance));
  $("lensClock").textContent=Math.round(100*Math.sqrt(1-1/distance))+"%";
  $("lensApproach").textContent=distance<=1.5
    ? "You’re inside the photon sphere and still outside the horizon. The shadow covers at least half your sky."
    : distance<3.5
      ? "Near the photon sphere, rays that barely miss the black hole can swing sharply around it."
      : "Move closer to watch the shadow take up more of the sky and the stationary clock tick more slowly.";
}

function changeBlackHoleDistance(factor) {
  if(holeView.mode==="fall"){
    pauseFreeFall();
    setFallPosition(freeFall.position+Math.sign(factor-1)*65);
    return;
  }
  holeView.distance=Math.min(lensMaximum,Math.max(lensMinimum,holeView.distance/factor));
  updateLensing();
}

function updateRayOffset(value) {
  holeView.offset=value;
  holeView.ray=rayTrajectory(value);
  $("lensOffset").value=value;
  $("lensOffsetValue").textContent=value.toFixed(2)+" Rₛ";
  $("lensOffset").setAttribute("aria-valuetext",value.toFixed(2)+" Schwarzschild radii");
  const ray=holeView.ray;
  $("lensRayResult").textContent=ray.captured===true
    ? "Captured. The ray crosses the event horizon."
    : ray.captured===false
      ? "Escapes to space after bending "+angleLabel(ray.bend)+"."
      : "Near the critical offset of 2.598 Rₛ, a ray can loop close to the photon sphere.";
}

function setLensMode(mode) {
  holeView.mode=mode;
  const falling=mode==="fall";
  pauseFreeFall();
  $("lensSky").setAttribute("aria-pressed",String(mode==="sky"));
  $("lensRays").setAttribute("aria-pressed",String(mode==="rays"));
  $("lensFall").setAttribute("aria-pressed",String(falling));
  $("fallPanel").hidden=!falling;
  $("hoverPanel").hidden=falling;
  $("lensTracePanel").hidden=mode!=="rays";
  $("zoomIn").setAttribute("aria-label",falling?"Advance fall":"Move closer");
  $("zoomOut").setAttribute("aria-label",falling?"Rewind fall":"Move farther away");
  $("zoomAmount").setAttribute("aria-label",falling?"Free-fall radius":"Observer distance");
  $("flightHelp").textContent=falling
    ? "Drag to look around · Scroll or use + and − to scrub"
    : mode==="rays"
    ? "Dotted line shows the path without gravity"
    : "Drag to look around · Scroll or use + and − to approach";
  scene.setAttribute("aria-label",falling
    ? "Illustrative view from the free-fall camera. Drag to look around. Plus and minus scrub the fall."
    : mode==="rays"
    ? "Light path diagram. Controls adjust observer distance and incoming ray offset."
    : "Illustrative lensed sky around Sagittarius A*. Drag to look around or use plus and minus to approach.");
  if(falling) updateFallPanel();
  else updateLensing();
}

function openBlackHoleLab() {
  holeView.distance=12;
  freeFall.position=0;
  setLensMode("sky");
  updateRayOffset(3.2);
  updateLensing();
}

function bindBlackHoleLab() {
  $("lensDistance").oninput=()=>{
    holeView.distance=lensMinimum*(lensMaximum/lensMinimum)**(Number($("lensDistance").value)/1000);
    if($("lensDistance").value==="1000") holeView.distance=lensMaximum;
    updateLensing();
  };
  $("lensOffset").oninput=()=>updateRayOffset(Number($("lensOffset").value));
  $("lensSky").onclick=()=>setLensMode("sky");
  $("lensRays").onclick=()=>setLensMode("rays");
  $("lensFall").onclick=()=>setLensMode("fall");
  document.querySelectorAll("[data-ray-offset]").forEach(button=>{
    button.onclick=()=>updateRayOffset(Number(button.dataset.rayOffset));
  });
}

function rayCircle(x,y,r,color,dash=[]) {
  sky.beginPath();sky.arc(x,y,r,0,TAU);
  sky.strokeStyle=color;sky.lineWidth=1.4;sky.setLineDash(dash);sky.stroke();sky.setLineDash([]);
}

function drawRayDiagram(x,y,span) {
  const scale=span/7.7, extent=7.7, color=holeView.ray.captured?"#ff9b83":"#ffe6a2";
  sky.save();
  sky.beginPath();sky.rect(x-span,y-span,span*2,span*2);sky.clip();
  sky.fillStyle="#0d1424";
  for(let n=-7;n<=7;n++){
    sky.fillRect(x+n*scale,y-span,1,span*2);
    sky.fillRect(x-span,y+n*scale,span*2,1);
  }
  if(holeView.distance<=extent){
    rayCircle(x,y,holeView.distance*scale,"#ada0ff66",[2,4]);
  }
  const offsetY=y-holeView.offset*scale;
  sky.setLineDash([4,6]);sky.lineWidth=1;
  line([[x-span,offsetY],[x+span,offsetY]],"#b2aac799");
  sky.setLineDash([]);
  dot(sky,x,y,scale,"#03040a");
  rayCircle(x,y,scale,"#ed7e66");
  rayCircle(x,y,1.5*scale,"#f1c797",[4,4]);
  sky.lineWidth=2.6;
  line(holeView.ray.points.map(([px,py])=>[x+px*scale,y-py*scale]),color);
  if(holeView.ray.captured && holeView.ray.points.length){
    const [px,py]=holeView.ray.points.at(-1);
    dot(sky,x+px*scale,y-py*scale,3.2,color);
  }
  if(holeView.distance<=extent){
    const marker=x+holeView.distance*scale;
    dot(sky,marker,y,3.4,"#b5a5ff");
    label("Camera radius",Math.min(marker+7,x+span-87),y+17,"#c9bbff");
  }
  sky.restore();
  label("Light paths · Plan view",x-span+10,y-span+19,"#d7caff");
  label("Horizon",x-scale*.46,y+scale+13,"#ed9a89");
  label("Photon sphere",x+scale*1.55,y-scale*.67,"#f1c797");
}

function drawLensedSky(x,y,span,longitude,latitude) {
  if(tracedSky(x,y,span,longitude,latitude,false))return;
  const diameter=shadowDegrees(holeView.distance);
  const shadow=span*(.135+.63*Math.sqrt(diameter/360));
  const field=span*1.25;
  const squeeze=Math.max(.22,Math.min(.7,.35+Math.abs(latitude)*.24));
  const roll=-.18+Math.sin(longitude*TAU)*.45, angleOffset=longitude*TAU;
  glow(x,y,shadow*2.15,"#be4e3074");
  for(const [dx,dy,brightness,star] of stars.slice(0,340)){
    const nx=(dx-.5)*2.15,ny=(dy-.5)*2.15,angle=Math.atan2(ny,nx)+angleOffset;
    const offset=Math.hypot(nx,ny)*field;
    const lens=shadow*.92;
    const outer=(offset+Math.sqrt(offset*offset+4*lens*lens))/2;
    const inner=outer-offset;
    const rayX=x+Math.cos(angle)*outer,rayY=y+Math.sin(angle)*outer;
    if(outer>shadow) dot(sky,rayX,rayY,.36+brightness*1.28,star>.73?"#ffe0bac4":"#c6c1ff92");
    if(inner>shadow*.96 && offset<shadow*.35) dot(sky,x-Math.cos(angle)*inner,y-Math.sin(angle)*inner,.65,"#b7a9df92");
    if(outer>shadow && outer<shadow*1.22 && star>.68){
      sky.beginPath();sky.arc(x,y,outer,angle-.045,angle+.045);
      sky.strokeStyle="#e2b6ff8c";sky.lineWidth=.85;sky.stroke();
    }
  }
  sky.save();sky.translate(x,y);sky.rotate(roll);
  for(let i=0;i<12;i++){
    const radius=shadow*(1.40+i*.042);
    sky.beginPath();sky.ellipse(0,0,radius,radius*squeeze,0,Math.PI,TAU);
    sky.strokeStyle=i%2?"#fdb27822":"#c1523f2a";sky.lineWidth=Math.max(1,shadow*.042);sky.stroke();
  }
  sky.restore();
  dot(sky,x,y,shadow,"#030409");
  rayCircle(x,y,shadow*1.018,"#ffbb778c");
  rayCircle(x,y,shadow*1.07,"#e0874533");
  sky.save();sky.translate(x,y);sky.rotate(roll);
  for(let i=0;i<13;i++){
    const radius=shadow*(1.07+i*.068);
    sky.beginPath();sky.ellipse(0,shadow*.12,radius,radius*squeeze,0,0,Math.PI);
    sky.strokeStyle=i%3===0?"#ffe0ae95":i<6?"#f9915e72":"#d460463b";
    sky.lineWidth=Math.max(.75,shadow*.034);sky.stroke();
  }
  sky.restore();
  label("Illustrative sky · "+diameter.toFixed(0)+"° shadow",x-span*.84,y+span*.85,"#e9cbdf");
}

function drawBlackHoleLab(w,h,longitude,latitude) {
  if(holeView.mode==="fall"){drawFreeFall(w,h,longitude,latitude);return;}
  const mobile=w<=750;
  const wide=stage.classList.contains("folded"),x=w*(wide||mobile?.50:.36),y=h*(wide?.5:mobile?.27:.46);
  const span=Math.min(w*(mobile?.44:.302),h*(mobile?.19:.36));
  if(holeView.mode==="rays") drawRayDiagram(x,y,span);
  else drawLensedSky(x,y,span,longitude,latitude);
}
