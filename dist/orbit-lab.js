"use strict";

const labSolarGM=1.32712440018e20;
const sunRadiusAU=695700/149597870.7;
let labState;

function makeOrbit({mass,launch,ratio,tilt}) {
  if (![mass,launch,ratio,tilt].every(Number.isFinite) || mass<=0 || launch<=0 || ratio<=0) throw new RangeError('Invalid orbit parameters');
  const mu=labSolarGM*mass, launchMeters=launch*AU*1000;
  const circular=Math.sqrt(mu/launchMeters)/1000;
  if(Math.abs(ratio-Math.SQRT2)<1e-10){
    // Barker equation for a tangential parabolic launch at periapsis
    const scale=Math.SQRT2*launchMeters/(circular*1000*86400),limit=Math.sqrt(3.8),duration=scale*(limit+limit**3/3),a=tilt*Math.PI/180;
    const point=(x,y)=>[x,y*Math.sin(a),y*Math.cos(a)];
    const sample=days=>{
      const u=2*Math.sinh(Math.asinh(1.5*days/scale)/3),v=circular*Math.SQRT2/(1+u*u);
      return {point:point(launch*(1-u*u),2*launch*u),distance:launch*(1+u*u),velocity:point(-u*v,v),speed:v*Math.hypot(1,u),gravity:mu/(launchMeters*(1+u*u))**2}
    };
    return {mass,launch,ratio,tilt,circular,escape:true,parabolic:true,eccentricity:1,duration,viewingLimit:launch*4.8,path:Array.from({length:257},(_,j)=>sample(duration*j/256).point),sample};
  }
  const energySign=2-ratio*ratio, escape=energySign<0;
  const eccentricity=Math.abs(ratio*ratio-1), axis=launch/Math.abs(energySign);
  const timeScale=Math.sqrt((axis*AU*1000)**3/mu)/86400;
  const aphelion=escape?Infinity:axis*(1+eccentricity);
  const viewingLimit=escape?launch*4.8:aphelion;
  const edge=escape?Math.acosh((viewingLimit/axis+1)/eccentricity):TAU;
  const duration=escape?timeScale*(eccentricity*Math.sinh(edge)-edge):timeScale*TAU;
  const orient=ratio<1?-1:1;
  const offset=orient<0?Math.PI:0;
  const inclination=tilt*Math.PI/180;

  function position(anomaly) {
    if(escape) return [axis*(eccentricity-Math.cosh(anomaly)),axis*Math.sqrt(eccentricity**2-1)*Math.sinh(anomaly)];
    return [orient*axis*(Math.cos(anomaly)-eccentricity),orient*axis*Math.sqrt(1-eccentricity**2)*Math.sin(anomaly)];
  }
  function spatial(x,y) {return [x,y*Math.sin(inclination),y*Math.cos(inclination)];}
  function sample(days) {
    const mean=days/timeScale+offset;
    let anomaly=mean;
    if(escape){
      let lower=0,upper=edge;
      for(let i=0;i<31;i++){
        const middle=(lower+upper)/2;
        if(eccentricity*Math.sinh(middle)-middle<mean) lower=middle;
        else upper=middle;
      }
      anomaly=days===0?0:(lower+upper)/2;
    } else if(eccentricity>1e-10){
      let lower=mean-eccentricity,upper=mean+eccentricity;
      for(let i=0;i<29;i++){
        const middle=(lower+upper)/2;
        if(middle-eccentricity*Math.sin(middle)<mean) lower=middle;
        else upper=middle;
      }
      anomaly=days===0?offset:(lower+upper)/2;
    }
    const [x,y]=position(anomaly),distance=Math.hypot(x,y);
    const tangential=circular*ratio*launch/distance;
    const radial=circular/ratio*(ratio*ratio-1)*y/distance;
    const vx=(radial*x-tangential*y)/distance,vy=(radial*y+tangential*x)/distance;
    return {point:spatial(x,y),velocity:spatial(vx,vy),distance,speed:Math.hypot(vx,vy),
      gravity:mu/(distance*AU*1000)**2};
  }
  const path=Array.from({length:257},(_,i)=>spatial(...position(offset+i*edge/256)));
  return {mass,launch,ratio,tilt,circular,escape,eccentricity,duration,viewingLimit,path,sample};
}

function labUnits(value,places=2) {
  return new Intl.NumberFormat("en",{maximumFractionDigits:places}).format(value);
}

function setLabModel(event) {
  const number=id=>Number($(id).value);
  let ratio=number("speed")/100;
  const locked=$("lockSpeed").checked,prior=labState.model;
  let hint=locked?"Holding km/s as mass or distance changes.":"Speed scales with the circular orbit speed.";
  if(locked&&prior&&event&&event.target.id!=="speed"){
    const circular=Math.sqrt(labSolarGM*number("labMass")/(AU*1000*number("labDistance")))/1000;
    const desired=prior.circular*prior.ratio/circular;
    ratio=Math.min(1.75,Math.max(.55,desired));

    if(desired>1.75||desired<.55){$("lockSpeed").checked=false;hint="Slider limit reached. Speed lock released."}
    $("speed").value=ratio*100;
  }
  $("speedRule").textContent=hint;
  labState.model=makeOrbit({mass:number("labMass"),launch:number("labDistance"),ratio,tilt:number("labTilt")});
  labState.days=0;
  const m=labState.model;
  $("speedOut").textContent=(m.circular*m.ratio).toFixed(2)+" km/s";
  $("labDistanceOut").textContent=m.launch.toFixed(2)+" AU";
  $("labMassOut").textContent=m.mass.toFixed(2)+" Suns";
  $("labTiltOut").textContent=m.tilt+"°";
  $("orbitType").textContent=m.parabolic?"Parabolic escape":m.escape?"Hyperbolic escape":m.eccentricity===0?"Circular":"Elliptical";
  $("labPeriod").textContent=m.escape?"Unbound":labUnits(m.duration,1)+" days";
  $("labEscapeSpeed").textContent=(m.circular*Math.SQRT2).toFixed(2)+" km/s";
  document.querySelectorAll("[data-speed]").forEach(button=>button.setAttribute("aria-pressed",String(Math.abs(Number(button.dataset.speed)-ratio*100)<1e-8)));
  updateLabReadouts(m.sample(0));
}

function updateLabReadouts(sample) {
  const {days,model}=labState;
  $("labTime").value=Math.round(1000*days/model.duration);
  $("labTime").setAttribute("aria-valuetext",labUnits(days,1)+" days");
  $("labElapsed").textContent=labUnits(days,1)+" days";
  $("labRange").textContent=labUnits(sample.distance,3)+" AU";
  $("labVelocity").textContent=sample.speed.toFixed(2)+" km/s";
  $("gravity").textContent=sample.gravity.toPrecision(3)+" m/s²";
}

function labPauseState() {
  $("labPause").textContent=(labState.paused?"Play ":"Pause ")+($("bodyStyle")?.value||"body").toLowerCase();
  $("labPause").setAttribute("aria-pressed",String(labState.paused));
}

function labCameraZoom(factor) {
  labState.zoom=Math.max(.48,Math.min(3.2,labState.zoom*factor));
  $("labZoomIn").disabled=labState.zoom>=3.2;
  $("labZoomOut").disabled=labState.zoom<=.48;
}

function rotateLab(dx,dy) {
  labState.yaw-=dx*.008;
  labState.pitch=Math.max(-1.5,Math.min(Math.PI/2,labState.pitch+dy*.008));
  $("labTop").setAttribute("aria-pressed","false");
}

function bindOrbitLab() {
  labState={days:0,yaw:.34,pitch:.65,zoom:1,paused:reduced.matches,drag:null,lastReadout:-1};
  for(const id of ["lockSpeed","speed","labDistance","labMass","labTilt"]) $(id).oninput=setLabModel;
  document.querySelectorAll("[data-speed]").forEach(button=>button.onclick=()=>{$("speed").value=button.dataset.speed;setLabModel();labPauseState();});
  $("labTime").oninput=()=>{
    labState.days=labState.model.duration*Number($("labTime").value)/1000;
    labState.paused=true;labPauseState();updateLabReadouts(labState.model.sample(labState.days));
  };
  $("labPause").onclick=()=>{
    if(labState.paused && labState.days>=labState.model.duration) labState.days=0;
    labState.paused=!labState.paused;labPauseState();updateLabReadouts(labState.model.sample(labState.days));
  };
  $("replay").onclick=()=>{labState.days=0;labState.paused=false;labPauseState();};
  $("labTop").onclick=()=>{labState.pitch=Math.PI/2;labState.yaw=0;$("labTop").setAttribute("aria-pressed","true");};
  $("labResetView").onclick=()=>{labState.pitch=.65;labState.yaw=.34;labState.zoom=1;labCameraZoom(1);$("labTop").setAttribute("aria-pressed","false");};
  $("labZoomIn").onclick=()=>labCameraZoom(1.22);
  $("labZoomOut").onclick=()=>labCameraZoom(1/1.22);
  orbit.onpointerdown=event=>{
    if(event.button!==0) return;
    orbit.setPointerCapture(event.pointerId);labState.drag=[event.clientX,event.clientY];
  };
  orbit.onpointermove=event=>{
    if(!labState.drag) return;
    rotateLab(event.clientX-labState.drag[0],event.clientY-labState.drag[1]);
    labState.drag=[event.clientX,event.clientY];
  };
  orbit.onlostpointercapture=()=>{labState.drag=null;};
  orbit.onkeydown=event=>{
    const arrows={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,-18],ArrowDown:[0,18]};
    if(arrows[event.key]) rotateLab(...arrows[event.key]);
    else if(["+","=","-"].includes(event.key)) labCameraZoom(event.key==="-"?1/1.22:1.22);
    else if(event.key===" ") $("labPause").click();
    else return;
    event.preventDefault();
  };
  setLabModel();labPauseState();
}

function labProjection(w,h,extent) {
  const {yaw,pitch,zoom}=labState;
  const scale=Math.min(w,h)*.46*zoom/extent, eye=extent*4.7;
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  return ([x,y,z])=>{
    const horizontal=x*cy+z*sy,depth=z*cy-x*sy;
    const vertical=y*cp-depth*sp,cameraDepth=depth*cp+y*sp;
    const k=eye/(eye-cameraDepth);
    return [w/2+horizontal*scale*k,h*.51-vertical*scale*k,cameraDepth,scale*k];
  };
}

function labSegment(a,b,color,width=1) {
  graph.strokeStyle=color;graph.lineWidth=width;
  graph.beginPath();graph.moveTo(a[0],a[1]);graph.lineTo(b[0],b[1]);graph.stroke();
}

function labMeasureStep(extent) {
  const target=extent/3, unit=10**Math.floor(Math.log10(target));
  return [1,2,5,10].map(value=>value*unit).find(value=>value>=target);
}

function labArrow(point,destination,color) {
  const dx=destination[0]-point[0],dy=destination[1]-point[1],length=Math.hypot(dx,dy);
  if(length<.01)return;
  const x=dx/length,y=dy/length,end=[point[0]+x*35,point[1]+y*35];
  labSegment(point,end,color,1.6);
  labSegment(end,[end[0]-x*8-y*4,end[1]-y*8+x*4],color,1.6);
  labSegment(end,[end[0]-x*8+y*4,end[1]-y*8-x*4],color,1.6);
}

function drawOrbitLab(dt,now) {
  const bounds=orbit.getBoundingClientRect();
  if(!bounds.width||bounds.bottom<0||bounds.top>innerHeight)return;
  const [w,h]=size(orbit,graph);
  if(w<1||h<1)return;
  const {model}=labState;
  if(!labState.paused){
    const dayRate=18*Number($("labRate").value);
    labState.days+=dt*dayRate;
    if(labState.days>=model.duration){
      labState.days=model.escape?model.duration:labState.days%model.duration;
      if(model.escape){labState.paused=true;labPauseState();}
    }
  }
  const sample=model.sample(labState.days);
  if(now-labState.lastReadout>85){
    updateLabReadouts(sample);
    labState.lastReadout=now;
  }

  const extent=Math.max(model.viewingLimit,model.launch*1.16);
  const projectBase=labProjection(w,h,extent),follow=document.getElementById("followBody")?.checked,focus=projectBase(sample.point),project=p=>{let a=projectBase(p);if(follow){a[0]+=w/2-focus[0];a[1]+=h/2-focus[1]}return a}, center=project([0,0,0]);
  const bg=graph.createRadialGradient(w*.5,h*.48,0,w*.5,h*.48,w*.76);bg.addColorStop(0,"#261b20");bg.addColorStop(.36,"#0a1426");bg.addColorStop(1,"#020510");graph.fillStyle=bg;graph.fillRect(0,0,w,h);
  for(const [x,y,b] of stars.slice(100,900)) dot(graph,x*w,y*h,.23+b*.8,"#a9b8ed60");
  const step=labMeasureStep(extent/labState.zoom), edge=Math.min(step*7,extent*2.8);
  if(!window.film26)for(let i=-6;i<=6;i++){
    const p=i*step;
    if(Math.abs(p)>edge) continue;
    labSegment(project([p,0,-edge]),project([p,0,edge]),i===0?"#7f93c755":"#60739827");
    labSegment(project([-edge,0,p]),project([edge,0,p]),i===0?"#7f93c755":"#60739827");
  }
  window.drawLaws?.(graph,model,project,sample);
  const path=model.path.map(project);
  for(let i=1;i<path.length;i++){
    if(path[i][2]>=0) continue;
    labSegment(path[i-1],path[i],"#9470d99a",1.45);
  }
  const starRadius=$("labTrueSize").checked ? sunRadiusAU*center[3] : Math.max(12,Math.min(60,h*.087));
  const halo=graph.createRadialGradient(center[0],center[1],0,center[0],center[1],starRadius*3.2);
  halo.addColorStop(0,"#ffbb6880");halo.addColorStop(1,"#ff905200");
  graph.fillStyle=halo;graph.fillRect(center[0]-starRadius*3.2,center[1]-starRadius*3.2,starRadius*6.4,starRadius*6.4);
  drawPlanetSphere(graph,"Sun",center[0],center[1],starRadius,0,[0,0,1],{resolution:176,slot:"orbit-lab"});
  for(let i=1;i<path.length;i++){
    if(path[i][2]<0) continue;
    labSegment(path[i-1],path[i],"#c1a0ffdc",1.8);
  }

  const probe=project(sample.point);
  const period=model.duration;
  let end=probe;
  for(let j=1;j<=48;j++){
    let time=labState.days-j*period/400;
    if(time<0&&model.escape)break;
    const a=project(model.sample((time+period)%period).point);
    labSegment(end,a,"rgba(119,219,255,"+(.9-j*.018)+")",2.6);end=a;
  }
  if(!window.film26&&$("labVectors").checked){
    const tip=project(sample.point.map((value,i)=>value+sample.velocity[i]*extent*.015));
    labArrow(probe,tip,"#93ddff");
    labArrow(probe,center,"#ffaa84");
  }
  if($("bodyStyle")?.value==="Planet"){const angle=Math.atan2(center[1]-probe[1],center[0]-probe[0]);drawPlanetSphere(graph,"Earth",probe[0],probe[1],Math.min(19,h*.038),0,[.93*Math.cos(angle),.93*Math.sin(angle),.36],{resolution:64,slot:"lab-earth"})}else{
  graph.save();graph.translate(probe[0],probe[1]);graph.rotate(Math.atan2(probe[1]-center[1],probe[0]-center[0]));
  graph.fillStyle="#9d91c6";graph.fillRect(-10,-2.3,20,4.6);
  graph.fillStyle="#dce6fb";graph.fillRect(-3.2,-4,6.4,8);
  graph.fillStyle="#f9cd84";graph.fillRect(0,-2.2,4.8,4.4);graph.restore();}

  graph.font="12px system-ui";graph.fillStyle="#cad4ed";
  if(!window.film26)graph.fillText("Grid · "+labUnits(step,3)+" AU per step",15,68);
  if(!window.film26&&$("labVectors").checked){
    graph.fillStyle="#93ddff";graph.fillText("Velocity",15,87);
    graph.fillStyle="#ffaa84";graph.fillText("Gravity",75,87);
  }
}
