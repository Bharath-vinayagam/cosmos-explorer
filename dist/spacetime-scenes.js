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

function drawCurvatureScene(ctx, line, label, view, mass, distance, flat) {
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
    drawPlanetSphere(ctx,body.name,cx,cy,r,view.yaw*.14+.05,light,{resolution:144,slot:"spacetime"});
    const textX=Math.min(484,Math.max(35,cx));
    const textY=Math.max(31,cy-r-16);
    line([textX,textY+5],[cx,cy-r-4],body.name==="Sun" ? "#ffd08399" : "#82ddff99");
    label(body.caption,textX,textY,body.name==="Sun" ? "#ffe2a7" : "#b3eeff","center");
  }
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
