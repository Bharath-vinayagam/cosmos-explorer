"use strict";

function spacetimeProjection(yaw, tilt, scale, center) {
  const sin = Math.sin(yaw), cos = Math.cos(yaw);
  const slope = Math.sin(tilt), rise = Math.cos(tilt);
  return (x, y, z) => {
    const horizontal = x*cos-z*sin, depth = x*sin+z*cos;
    const perspective = 12/(12-depth*rise-y*slope);
    return [center[0]+horizontal*scale*perspective, center[1]+(depth*slope-y*rise)*scale*perspective, perspective];
  };
}

function solarRelativity(mass, farAU, nearAU, rayPass) {
  const mu = 1.32712440018e20*mass, au = 149597870700, lightSpeed = 299792458;
  const rs = 2*mu/lightSpeed**2;
  const nearRadius = au*nearAU, farRadius = au*farAU;
  const nearRate = Math.sqrt(1-rs/nearRadius), farRate = Math.sqrt(1-rs/farRadius);
  // Rationalized difference avoids loss of precision when both rates are near one.
  const lagRate = rs*(1/nearRadius-1/farRadius)/((farRate+nearRate)*farRate);
  return {
    gravity:mu/farRadius**2,
    deflection:2*rs/(rayPass*695700000)*648000/Math.PI,
    lagRate
  };
}

function drawSolarRay(ctx, line, project, sun, mass, impact, reportedTime) {
  const start = -5.3, end = 4.85, span = end-start;
  const xCenter = sun[0], closest = sun[1]+1.65+(impact-1)*.18;
  const smooth = x => Math.hypot(x-xCenter,.9)+x-xCenter;
  const curve = x => project(x,.15,closest-.28*mass/impact*(smooth(x)-smooth(start)));
  line(project(start,.15,closest),project(end,.15,closest),"#9eb6cfa0",true);
  ctx.beginPath();
  for(let i=0;i<=80;i++){
    const [x,y] = curve(start+span*i/80);
    if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
  }
  ctx.strokeStyle="#ffe4a3";
  ctx.lineWidth=1.9;
  ctx.stroke();
  const [x,y] = curve(start+span*(reportedTime/86400%1));ctx.canvas.handles={solarRayPass:[x,y]};
  const pulse = ctx.createRadialGradient(x,y,0,x,y,11);
  pulse.addColorStop(0,"#fff4c1");pulse.addColorStop(.35,"#ffe294d9");pulse.addColorStop(1,"#ffe4a300");
  ctx.fillStyle=pulse;ctx.fillRect(x-11,y-11,22,22);
}

function drawSolarClock(ctx, line, label, point, offset, name, color, elapsed) {
  const [anchorX,anchorY] = point;
  const x = Math.min(474,Math.max(46,anchorX+offset[0]));
  const y = Math.min(263,Math.max(33,anchorY+offset[1]));
  if(ctx.canvas.handles)ctx.canvas.handles[name==="Near clock"?"solarNearRadius":"spacetimeSecond"]=[x,y];line([anchorX,anchorY],[x,y],color);
  ctx.beginPath();ctx.arc(x,y,13,0,2*Math.PI);
  ctx.fillStyle="#0d182a";ctx.fill();
  ctx.lineWidth=1.5;ctx.strokeStyle=color;ctx.stroke();
  for(let i=0;i<4;i++){
    const angle=i*Math.PI/2;
    line([x+9*Math.sin(angle),y-9*Math.cos(angle)],[x+11*Math.sin(angle),y-11*Math.cos(angle)],color);
  }
  const tick=2*Math.PI*(Math.floor(elapsed/1800)%48)/48;
  line([x,y],[x+8*Math.sin(tick),y-8*Math.cos(tick)],color);
  label(name,x,y+32,color,"center");
}

let solarGrid;
function drawCurvatureScene(ctx, line, label, view, mass, distance, flat, comparison) {
  const project = spacetimeProjection(view.yaw,view.tilt,47,[260,160]);
  const sun = [1.65,-.55], earth = [-.42-1.42*distance,.6];
  const controls = [
    {name:"Sun", position:sun, width:1.48, depth:mass*.87, radius:mass ? 40+12*Math.cbrt(mass) : 0, tint:"255,139,50", caption:"Sun"},
    {name:"Earth", position:earth, width:.63, depth:.27, radius:20, tint:"74,172,255", caption:"Earth"}
  ];
  function surface(x,z) {
    if (flat) return 0;
    return -controls.reduce((depth, body) => {
      const r = Math.hypot(x-body.position[0],z-body.position[1])/body.width;
      return depth+body.depth*Math.exp(-r*r);
    },0);
  }
  function trace(fixed, across) {
    ctx.beginPath();
    for(let step=-38;step<=38;step++){
      const moving=step*.185, x=across ? moving : fixed, z=across ? fixed : moving;
      const p=project(x,surface(x,z),z);
      if(step===-38) ctx.moveTo(p[0],p[1]); else ctx.lineTo(p[0],p[1]);
    }
    ctx.stroke();
  }
  if(!ctx.canvas.width || !ctx.canvas.height)return;
  const gridKey=[view.yaw,view.tilt,mass,distance,flat,ctx.canvas.width,ctx.canvas.height].join("/");
  if(solarGrid?.key!==gridKey){
  const layer=solarGrid?.layer??document.createElement("canvas");
  if(layer.width!==ctx.canvas.width)layer.width=ctx.canvas.width;
  if(layer.height!==ctx.canvas.height)layer.height=ctx.canvas.height;
  const target=ctx;
  ctx=layer.getContext("2d");
  ctx.setTransform(target.getTransform());
  const glow=ctx.createRadialGradient(275,160,5,263,160,322);
  glow.addColorStop(0,"#133849");glow.addColorStop(.72,"#0a2033");glow.addColorStop(1,"#050b18");
  ctx.fillStyle=glow;ctx.fillRect(0,0,520,310);
  for(let i=0;i<76;i++){
    ctx.fillStyle=i%7===0 ? "#c1ecff87" : "#9abbd432";
    ctx.fillRect((i*227.37)%520,(i*67.89)%310,i%7===0 ? 1.4 : .8,1);
  }
  const gridInk=ctx.createLinearGradient(0,0,0,310);
  gridInk.addColorStop(0,"#6ed6ee05");gridInk.addColorStop(.47,"#a8eafa93");gridInk.addColorStop(1,"#69a8d074");
  ctx.strokeStyle=gridInk; ctx.lineWidth=.85;
  for(let i=-18;i<=18;i++){
    trace(i*.37,true);trace(i*.37,false);
  }
  solarGrid={key:gridKey,layer};
  ctx=target;
  }
  ctx.drawImage(solarGrid.layer,0,0,520,310);
  const topic=document.getElementById('spacetime')?.dataset.mode;
  ctx.canvas.handles={};
  if(topic!=='2'&&topic!=='4')drawSolarRay(ctx,line,project,sun,mass,comparison.impact,comparison.elapsed);
  const lightSide=project(sun[0],0,sun[1])[0]>project(earth[0],0,earth[1])[0] ? .84 : -.84;
  for(const body of controls.filter(b=>b.radius)){
    const [x,z]=body.position;
    const [footX,footY]=project(x,surface(x,z),z);
    const [cx,cy,scale]=project(x,surface(x,z)+body.radius/55,z);
    const r=scale*body.radius;
    const reflected=ctx.createRadialGradient(footX,footY,1,footX,footY,r*1.85);
    reflected.addColorStop(0,`rgba(${body.tint},.30)`);reflected.addColorStop(1,`rgba(${body.tint},0)`);
    ctx.fillStyle=reflected;ctx.fillRect(footX-r*2,footY-r*2,r*4,r*4);
    if(body.name==="Sun"){
      const halo=ctx.createRadialGradient(cx,cy,r*.54,cx,cy,r*1.74);
      halo.addColorStop(0,"#ffdf878a");halo.addColorStop(.52,"#ff9a4055");halo.addColorStop(1,"#ff863100");
      ctx.fillStyle=halo;ctx.fillRect(cx-r*2,cy-r*2,r*4,r*4);
    }
    const light=body.name==="Sun" ? [0,0,1] : mass ? [lightSide,.25,.49] : [.2,.5,.84];
    drawPlanetSphere(ctx,body.name,cx,cy,r,view.yaw*.14+.05,light,{resolution:body.name==="Sun"?240:144,slot:"spacetime"});
    const textX=Math.min(484,Math.max(35,cx));
    const textY=Math.max(31,cy-r-16);
    line([textX,textY+5],[cx,cy-r-4],body.name==="Sun" ? "#ffd08399" : "#82ddff99");
    label(body.caption,textX,textY,body.name==="Sun" ? "#ffe2a7" : "#b3eeff","center");
  }
  const nx=sun[0]+.7+comparison.near*4, nz=sun[1]+1.08+comparison.near*2;
  if(topic!=="2"&&topic!=="3")drawSolarClock(ctx,line,label,project(nx,surface(nx,nz),nz),[25,29],"Near clock","#ffe4a3",comparison.nearElapsed);
  if(topic!=="2"&&topic!=="3")drawSolarClock(ctx,line,label,project(earth[0],surface(...earth),earth[1]),[-43,32],"Far clock","#bdedff",comparison.elapsed);
}

function drawLightConeScene(ctx, line, dot, label, view, position, time) {
  const project = spacetimeProjection(view.yaw,view.tilt,20,[260,155]);
  const radius=5, cyan="#82ddff";
  for(let n=-5;n<=5;n++){
    line(project(n,0,-5),project(n,0,5),"#889ac442");
    line(project(-5,0,n),project(5,0,n),"#889ac442");
  }
  const tip=project(0,0,0);
  for(const sign of [-1,1]){
    const rim=Array.from({length:41},(_,i)=>{
      const angle=i*Math.PI/20;
      return project(radius*Math.cos(angle),sign*radius,radius*Math.sin(angle));
    });
    for(let i=0;i<40;i++){
      ctx.beginPath();ctx.moveTo(tip[0],tip[1]);ctx.lineTo(rim[i][0],rim[i][1]);ctx.lineTo(rim[i+1][0],rim[i+1][1]);ctx.closePath();
      ctx.fillStyle=i<20 ? "#50cbfd21" : "#80d5ff0f";ctx.fill();
      line(rim[i],rim[i+1],"#82ddff87");
    }
    for(let i=0;i<40;i+=5) line(tip,rim[i],"#82ddff80",i>20);
  }
  line(project(0,-5.4,0),project(0,5.4,0),"#a0b9dd",true);
  label("Future",414,45,cyan,"center");
  label("Past",413,278,cyan,"center");
  label("Space at t = 0",30,192,"#bac8e5");
  const event=project(position,time,0);
  dot(tip.slice(0,2),"#ffd083",4);
  dot(event.slice(0,2),"#d7afff",5.5);
  label("Test event",Math.max(43,Math.min(470,event[0])),Math.max(20,Math.min(299,event[1]-13)),"#ecd6ff","center");
}
