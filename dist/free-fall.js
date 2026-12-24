"use strict";

const fallRadiusKm=2.95325*4e6;
const fallTimeScale=2*fallRadiusKm/(3*299792.458);
const horizonTide=299792458**2*2/(fallRadiusKm*1000)**2/9.80665;
const oneGravityRadius=Math.cbrt(horizonTide);
const fallStops=[[0,4],[440,1],[800,oneGravityRadius],[1000,.012]];
const freeFall={position:0,playing:false};

function infallingShadow(radius) {
  const speed=1/Math.sqrt(radius), impactSquared=27/4;
  const direction=Math.sqrt(Math.max(0,1-(1-1/radius)*impactSquared/radius**2));
  // Aberration of the critical ray. Below the photon sphere the critical
  // ray is inward-going. This form cancels the apparent 0/0 at the horizon.
  const cosine=radius>=1.5
    ? (speed+direction)/(1+speed*direction)
    : 1-(1+direction)*(1+speed*direction)/((1+speed)*(1+speed**2*impactSquared/radius**2));
  return 360/Math.PI*Math.acos(Math.max(-1,Math.min(1,cosine)));
}

function fallSample(position) {
  const index=Math.min(fallStops.length-2,fallStops.findLastIndex(([p])=>p<=position));
  const [begin,far]=fallStops[index], [end,near]=fallStops[index+1];
  const timeFraction=(position-begin)/(end-begin);
  const radius=(far**1.5+(near**1.5-far**1.5)*timeFraction)**(2/3);
  const remaining=fallTimeScale*radius**1.5;
  return {
    radius,remaining,sinceHorizon:fallTimeScale-remaining,
    tide:horizonTide/radius**3,shadow:infallingShadow(radius),
    signal:radius>1 ? 1-1/Math.sqrt(radius) : 0,
  };
}

function setFallPosition(value) {
  freeFall.position=Math.min(1000,Math.max(0,value));
  if(freeFall.position===1000) freeFall.playing=false;
  updateFallPanel();
}

function pauseFreeFall() {
  freeFall.playing=false;
  $("fallPlay").textContent=freeFall.position===1000?"Replay fall":"Play fall";
}

function updateFallPanel() {
  const {radius,remaining,sinceHorizon,tide,signal}=fallSample(freeFall.position);
  const pos=freeFall.position, crossing=Math.abs(sinceHorizon)<.04, inside=pos>440;
  const radiusLabel=radius.toFixed(radius<.1?3:radius<2?2:1)+" Rₛ";
  $("fallProgress").value=Math.round(pos);
  $("fallProgress").setAttribute("aria-valuetext",crossing?"At the horizon":radiusLabel+(inside?", inside the horizon":""));
  $("fallRadius").textContent=radiusLabel;
  $("zoomAmount").textContent=radiusLabel;
  $("zoomOut").disabled=pos===0;
  $("zoomIn").disabled=pos===1000;
  $("fallClock").textContent=crossing?"0.00 s":Math.abs(sinceHorizon).toFixed(1)+" s";
  $("fallClockCaption").textContent=crossing?"At horizon crossing":sinceHorizon<0?"before horizon crossing":"after horizon crossing";
  $("fallTide").textContent=(tide<.01?tide.toPrecision(2):tide.toFixed(tide<10?2:1))+" g";
  $("fallPlay").textContent=freeFall.playing?"Pause":pos===1000?"Replay fall":"Play fall";
  $("fallLocal").textContent=pos===1000
    ? "The model stops before the classical singularity. Tidal stretching is already very strong."
    : crossing ? "You pass the horizon in finite time. There is no solid surface or sudden blackout."
      : inside ? "Outside light can still reach you. Any light you send out stays inside the horizon."
        : "Gravity distorts the sky as you fall. The dark shadow changes size without marking a surface you can touch.";
  $("fallDistant").textContent=inside||crossing
    ? "They can still receive older signals, but no signal sent at or after crossing reaches them."
    : "Successive signals arrive farther apart and shift to lower frequencies. Your image becomes harder to see.";
  $("fallSignal").textContent=signal>0 && !crossing
    ? "Outward signal · "+(100*signal).toPrecision(2)+"% of emitted frequency at infinity"
    : "Horizon crossing sends no signal to infinity";
  $("fallSignalBar").style.transform=`scaleX(${crossing?0:signal})`;
  $("fallTidalNote").textContent=pos>=800
    ? "Strong tides stretch you radially and squeeze you sideways. About "+remaining.toFixed(2)+" s of proper time remain to the model’s classical singularity."
    : "Tidal stretch grows as 1/r³. The 1 g benchmark comes well inside this supermassive horizon, about "+(fallTimeScale*oneGravityRadius**1.5).toFixed(2)+" s before the classical singularity.";
}

function bindFreeFall() {
  $("fallProgress").oninput=()=>{
    pauseFreeFall();
    setFallPosition(Number($("fallProgress").value));
  };
  $("fallPlay").onclick=()=>{
    if(freeFall.position===1000) freeFall.position=0;
    freeFall.playing=!freeFall.playing;
    updateFallPanel();
  };
  $("fallReplay").onclick=()=>{pauseFreeFall();setFallPosition(0);};
  document.querySelectorAll("[data-fall-position]").forEach(button=>{
    button.onclick=()=>{pauseFreeFall();setFallPosition(Number(button.dataset.fallPosition));};
  });
}

function drawFreeFall(w,h,longitude,latitude) {
  const mobile=w<=750,wide=stage.classList.contains("folded"), x=w*(mobile||wide?.50:.36), y=h*(wide?.45:mobile?.235:.42);
  const span=Math.min(w*(mobile?.405:.29),h*(mobile?.16:.32));
  const {shadow,tide}=fallSample(freeFall.position);
  if(!tracedSky(x,y,span,longitude,latitude,true)){
  const dark=span*(.16+.63*Math.sqrt(shadow/180));
  const roll=.16+Math.sin(longitude*TAU)*.34;
  const arcTilt=Math.max(.22,Math.min(.68,.36+latitude*.32));
  glow(x,y,span*1.8,"#6d34296b");
  for(const [a,b,c,d] of stars){
    const nx=a-.50,ny=b-.50;
    const heading=Math.atan2(ny,nx)+longitude*TAU;
    const offset=Math.hypot(nx,ny)*span*2.45;
    const projected=(offset+Math.sqrt(offset**2+3.8*dark**2))/2;
    if(projected<=dark) continue;
    const sx=x+Math.cos(heading)*projected,sy=y+Math.sin(heading)*projected;
    dot(sky,sx,sy,.24+1.3*c,d>.75?"#f1c9aeae":"#c9bcfdae");
    if(d>.82 && projected<dark*1.22){
      sky.beginPath();sky.arc(x,y,projected,heading-.045,heading+.045);
      sky.strokeStyle="#eec8ff9e";sky.lineWidth=1;sky.stroke();
    }
  }
  dot(sky,x,y,dark,"#020308");
  rayCircle(x,y,dark*1.015,"#ffc78c99");
  rayCircle(x,y,dark*1.07,"#dc8c595d");
  sky.save();sky.translate(x,y);sky.rotate(roll);
  for(let i=0;i<13;i++){
    const radius=dark*(1.03+.032*i);
    sky.beginPath();sky.ellipse(0,0,radius,radius*arcTilt,0,0,Math.PI);
    sky.strokeStyle=i%3===0?"#fbd5a692":"#df855956";sky.lineWidth=dark*.027;sky.stroke();
  }
  sky.restore();

  }
  const width=Math.min(w*(mobile?.83:.52),span*2.35);
  const left=x-width/2, top=Math.min(y+span*1.16,h*(mobile?.505:.77));
  label("Free-fall camera · Illustrative sky",left,top-16,"#dbd1ed");
  line([[left,top],[left+width,top]],"#655781");
  const cursor=left+width*freeFall.position/1000;
  for(const [progress,name] of [[0,"Approach"],[440,"Horizon"],[800,"1 g tides"]]){
    const mark=left+width*progress/1000;
    dot(sky,mark,top,3.8,progress===440?"#f5a58b":"#b6a0f5");
    label(name,mark-(progress?18:0),top+19,"#c7b8e2");
  }
  dot(sky,cursor,top,5.3,"#ffe3af");
  if(!mobile){
    const tidalSize=Math.max(8,Math.min(56,14+12*Math.log10(1+tide)));
    rayCircle(left+9,top+53,4,"#efa386");
    sky.lineWidth=1.2;
    line([[left+9-tidalSize/2,top+53],[left+9+tidalSize/2,top+53]],"#efa386");
    label("Radial tidal stretch across 2 m",left+32,top+57,"#d6b4ad");
  }
}
