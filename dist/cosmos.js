"use strict";

const $ = (id) => document.getElementById(id);
const TAU = 2 * Math.PI;
const AU = 149597870.7;
const LY = 9.46073e12;
const stages = [
  ["Earth", "OUR HOME PLANET", "The journey starts on a world 12,742 kilometres across. Earth rotates on its axis while it travels around the Sun.", "12,742 km", "Mean diameter", 12742, "Illustrated globe"],
  ["Earth & Moon", "OUR NEAREST NEIGHBOUR", "The Moon continually falls toward Earth while moving sideways. That combination keeps it in orbit. Its reflected light takes about 1.28 seconds to reach us at the mean distance.", "384,400 km", "Mean Earth–Moon distance", 384400, "Enlarged body markers"],
  ["Solar System", "OUR PLANETARY SYSTEM", "All eight planets follow elliptical paths around the Sun. Outer planets travel farther and generally move more slowly, giving them much longer years.", "30.07 AU", "Neptune’s orbital semimajor axis", 30.07 * AU, "Compressed orbital distances"],
  ["Nearby Stars", "INTERSTELLAR SPACE", "Proxima Centauri is the nearest star to the Sun. Its light takes about 4.24 years to reach us. The surrounding stars here illustrate depth.", "4.24 light-years", "Sun to Proxima Centauri", 4.24 * LY, "Illustrated star field"],
  ["Milky Way", "OUR GALAXY", "Our Sun lies in a small spur of a barred spiral galaxy. Light would take about 100,000 years to cross the galaxy’s stellar disk.", "≈ 100,000 light-years", "Stellar disk diameter", 1e5 * LY, "Illustrated galaxy"],
  ["Observable Universe", "THE COSMIC HORIZON", "Space expanded while the light was travelling. The observable universe spans about 92 billion light-years in today’s distance measure, with a radius of about 46 billion light-years.", "≈ 92 billion light-years", "Present-day observable diameter", 92e9 * LY, "Illustrated cosmic web"],
];
const planets = [
  ["Mercury", .387, .206, 88, "#a79e94"], ["Venus", .723, .007, 224.7, "#f3c99a"],
  ["Earth", 1, .017, 365.26, "#80bcff"], ["Mars", 1.524, .093, 687, "#ef9578"],
  ["Jupiter", 5.203, .048, 4332.6, "#e5ad7e"], ["Saturn", 9.537, .054, 10759, "#f5d59a"],
  ["Uranus", 19.19, .047, 30688, "#c4f6ef"], ["Neptune", 30.07, .009, 60182, "#8597ff"],
];
const scene = $("scene"), sky = scene.getContext("2d"), orbit = $("orbit"), graph = orbit.getContext("2d");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const journey = $("explore"), stage = journey.querySelector(".explore");
const lastStop = stages.length - 1;
const logSpans = stages.map((entry) => Math.log10(entry[5]));
const scaleFormat = new Intl.NumberFormat("en", {maximumSignificantDigits: 5});
let stop = -1, paused = reduced.matches, linear = false, yaw = 0, pitch = .65, sceneTime = 0;
let day = 0, previous, drag, journeyPosition = -1, labPaused = reduced.matches;

function random(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const rng = random(413);
const stars = Array.from({length: 520}, () => [rng(),rng(),rng(),rng()]);
const galaxy = Array.from({length: 3800}, (_,i) => {
  const r = Math.pow(rng(),1.6), angle = (i%4)*TAU/4 + r*5 + (rng()-.5)*(.35 + .22*r);
  return [Math.cos(angle)*r, (rng()-.5)*.09*(1-r), Math.sin(angle)*r, rng()];
});
const web = Array.from({length: 1550}, (_,i) => {
  const t = rng()*TAU, a = i%9, r = .5+.45*Math.cos(3*t+a);
  return [Math.cos(t+a)*r+(rng()-.5)*.12, Math.sin(2*t+a)*.58+(rng()-.5)*.12, Math.sin(t+a)*r, rng()];
});
const paint = document.createElement("canvas");
paint.width = paint.height = 300;
const texture = paint.getContext("2d"), pixels = texture.createImageData(300,300);
let lastTexture = "";

function globe(rotation, moon) {
  const key = Math.round(rotation*90) + ":" + moon;
  if (key === lastTexture) return;
  lastTexture = key;
  for(let j=0;j<300;j++) for(let i=0;i<300;i++) {
    const x=(i-149.5)/148, y=(j-149.5)/148, rr=x*x+y*y, off=4*(j*300+i);
    if(rr>=1) continue;
    const z=Math.sqrt(1-rr), lat=Math.asin(y), lon=Math.atan2(x,z)+rotation;
    const n=Math.sin(lon*3+Math.sin(lat*4))*Math.cos(lat*3) + .5*Math.sin(lon*7-lat*6)+.26*Math.sin(lon*17+lat*14)+.14*Math.cos(lon*51-lat*38);
    const cloud=Math.max(0,Math.sin(lon*8+lat*21+Math.sin(lat*13))*Math.cos(lon*13-lat*11)-.43);
    const light=Math.max(.07,-.59*x-.36*y+.72*z), rim=Math.pow(1-z,2)*light;
    const color=moon ? [132+n*34,127+n*32,137+n*29] : (Math.abs(y)>.94 ? [182,210,224] : n>.36 ? [64+n*39,120+n*35,106+n*17] : [28,86,168]);
    pixels.data[off]=(color[0]+(moon?0:cloud*170))*light+rim*35;
    pixels.data[off+1]=(color[1]+(moon?0:cloud*165))*light+rim*85;
    pixels.data[off+2]=(color[2]+(moon?0:cloud*110))*light+rim*160;
    pixels.data[off+3]=255;
  }
  texture.putImageData(pixels,0,0);
}

function size(canvas, ctx) {
  const {width:w,height:h}=canvas.getBoundingClientRect(), d=Math.min(devicePixelRatio,2);
  const width=Math.round(w*d), height=Math.round(h*d);
  if(canvas.width!==width || canvas.height!==height){canvas.width=width;canvas.height=height;}
  ctx.setTransform(d,0,0,d,0,0);
  return [w,h];
}

function dot(ctx,x,y,r,color) {
  ctx.fillStyle=color;
  ctx.beginPath();ctx.arc(x,y,Math.max(.1,r),0,TAU);ctx.fill();
}
function glow(x,y,r,color) {
  const g=sky.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,"transparent");
  sky.fillStyle=g;sky.fillRect(x-r,y-r,r*2,r*2);
}
function project(x,y,z,cx,cy,s,tilt=pitch) {
  const a=x*Math.cos(yaw)+z*Math.sin(yaw), depth=z*Math.cos(yaw)-x*Math.sin(yaw);
  const b=y*Math.cos(tilt)-depth*Math.sin(tilt);
  const k=3.9/(3.9+y*Math.sin(tilt)+depth*Math.cos(tilt));
  return [cx+a*s*k,cy+b*s*k,k];
}
function line(points,color) {
  sky.strokeStyle=color;sky.beginPath();
  points.forEach(([x,y],i)=>i?sky.lineTo(x,y):sky.moveTo(x,y));sky.stroke();
}
function label(name,x,y,color="#e6e0f2") {
  sky.font="12px system-ui";sky.fillStyle=color;sky.fillText(name,x,y);
}
function kepler(mean,e) {
  let E=mean;
  for(let i=0;i<8;i++) E-=(E-e*Math.sin(E)-mean)/(1-e*Math.cos(E));
  return E;
}
function drawStage(index,cx,cy,s) {
  if(index===0){
    const r=s*.81;
    glow(cx,cy,r*1.48,"#5741b796");
    glow(cx,cy,r*1.08,"#426aeaab");
    globe(yaw+sceneTime*.24,false);
    sky.save();sky.translate(cx,cy);sky.rotate(-.17+(.65-pitch)*.4);
    sky.drawImage(paint,-r,-r,r*2,r*2);sky.restore();
    return;
  }
  if(index===1 || index===2){
    const moon=index===1;
    const bodies=moon ? [["Moon",1,.0549,27.322,"#c7c4d0"]] : planets;
    const factor=moon ? 1 : (linear ? 31 : Math.log1p(31));
    const position=(a,e,E)=>{
      let x=a*(Math.cos(E)-e),z=a*Math.sqrt(1-e*e)*Math.sin(E);
      const r=Math.hypot(x,z), c=moon||linear ? 1 : Math.log1p(r)/r;
      return project(x*c/factor,0,z*c/factor,cx,cy,s);
    };
    const markers=bodies.map(([name,a,e,period,color],i)=>{
      const points=Array.from({length:145},(_,j)=>position(a,e,j*TAU/144));
      line(points,moon ? "#b4bdff80" : "#aaa2f265");
      return {name,color,p:position(a,e,kepler((sceneTime*(moon?3:120)*TAU/period+i*1.6)%TAU,e)),radius:moon?9:3+(i>=4?3:0)};
    });
    glow(cx,cy,moon?48:72,moon?"#7799ffb8":"#ff9a44b8");
    dot(sky,cx,cy,moon?13:11,moon?"#81b9ff":"#ffe0a0");
    label(moon?"Earth":"Sun",cx+15,cy-12);
    for(const {name,color,p:[x,y],radius} of markers){dot(sky,x,y,radius,color);label(name,x+8,y-8,color);}
    return;
  }
  if(index===3) {
    for (const [a,b,c,d] of stars.slice(0,155)) {
      const [x,y,k]=project(a*2-1,b*1.5-.75,c*2-1,cx,cy,s);
      dot(sky,x,y,d*1.9*k,"#babaf7a0");
    }
    for(const [name,a,b,c,color] of [["Sun",-.59,.13,0,"#ffde94"],["Proxima Centauri",.65,-.2,.07,"#ff947d"]]){
      const [x,y]=project(a,b,c,cx,cy,s);glow(x,y,48,color);dot(sky,x,y,6,color);label(name,x+12,y-12);
    }
    return;
  }
  glow(cx,cy,s*.9,index===4?"#d59b684b":"#785bf44c");
  for(const [a,b,c,d] of index===4?galaxy:web) {
    const [x,y,k]=project(a,b,c,cx,cy,s,index===4?pitch+.24:pitch);
    dot(sky,x,y,(.35+d*1.4)*k,index===4?(d>.82?"#ffd9afac":"#aca2f28a"):(d>.86?"#fbd6ffcf":"#9774e58c"));
  }
  if(index===4){
    const [x,y]=project(.5,0,.18,cx,cy,s,pitch+.24);
    dot(sky,x,y,4,"#fff0ab");label("Sun’s region",x+7,y-8);
  }
}

function drawSky(position) {
  const [w,h]=size(scene,sky);
  if(w<1||h<1) return;
  const mobile=w<=750,cx=w*(mobile?.52:.68),cy=mobile?h*.19:h*.46;
  const s=Math.min(w*(mobile?.45:.28),h*(mobile?.215:.37),375);
  sky.fillStyle="#080913";sky.fillRect(0,0,w,h);
  glow(cx,cy,Math.max(s*1.65,1),"#2f205e66");
  const depth = reduced.matches ? 1 : 1.15 - .03 * position;
  for(const [x,y,r,b] of stars) {
    dot(sky,cx+(x*w-cx)*depth,cy+(y*h-cy)*depth,.23+r*1.16,`rgba(204,204,253,${.14+b*.58})`);
  }
  if (reduced.matches) {
    drawStage(stop,cx,cy,s);
    return;
  }
  const from = Math.floor(position);
  const fraction = position - from;
  const blend = fraction * fraction * (3 - 2 * fraction);
  sky.globalAlpha = 1 - blend;
  drawStage(from,cx,cy,s*2**(-fraction*2.6));
  if (fraction > 0) {
    sky.globalAlpha = blend;
    drawStage(from+1,cx,cy,s*2**((1-fraction)*1.15));
  }
  sky.globalAlpha = 1;
}

const toggleScale=document.createElement("button");
toggleScale.className="outline";toggleScale.hidden=true;
$("reset").before(toggleScale);
toggleScale.onclick=()=>{linear=!linear;updateScaleMode();};

function updateScaleMode(){
  toggleScale.textContent=linear?"Compress distances":"Linear AU scale";
  $("mode").textContent=stop===2&&linear?"Linear orbital distances":stages[stop][6];
}
function select(index) {
  stop=index;
  const [title,category,description,measure,labelText]=stages[stop];
  $("sceneTitle").textContent=title;$("category").textContent=category;$("description").textContent=description;
  $("measure").textContent=measure;$("measureLabel").textContent=labelText;
  $("next").textContent=stop===5?"Return to Earth":"Explore "+stages[stop+1][0];
  journey.dataset.chapter = String(stop);
  toggleScale.hidden=stop!==2;updateScaleMode();
  Array.from($("stops").children).forEach((button,i)=>{
    if(i===stop) button.setAttribute("aria-current","step");else button.removeAttribute("aria-current");
  });
}

function scrollToStop(index) {
  const bounds = journey.getBoundingClientRect();
  const travel = bounds.height - stage.offsetHeight;
  window.scrollTo({
    top: window.scrollY + bounds.top + travel * index / lastStop,
    behavior: "instant",
  });
}

function formatSpan(km) {
  if (km < AU * .1) return scaleFormat.format(km) + " km";
  if (km < LY * .1) return scaleFormat.format(km / AU) + " AU";
  const years = km / LY;
  if (years >= 1e9) return scaleFormat.format(years / 1e9) + " billion ly";
  if (years >= 1e6) return scaleFormat.format(years / 1e6) + " million ly";
  return scaleFormat.format(years) + " ly";
}

function updateJourney() {
  const bounds = journey.getBoundingClientRect();
  const travel = Math.max(1, bounds.height - stage.offsetHeight);
  stage.style.setProperty("--intro-offset", Math.max(0, bounds.top) + "px");
  const rawPosition = -bounds.top / travel * lastStop;
  const nearest = Math.round(rawPosition);
  // Browsers can round a chapter's scroll target to a device pixel.
  const snapped = Math.abs(rawPosition-nearest) * travel / lastStop < 1 ? nearest : rawPosition;
  const position = Math.min(lastStop, Math.max(0, snapped));
  if (position === journeyPosition) return position;
  journeyPosition = position;
  if (Math.round(position) !== stop) select(Math.round(position));
  const from = Math.min(lastStop - 1, Math.floor(position));
  const logSpan = logSpans[from] + (position - from) * (logSpans[from + 1] - logSpans[from]);
  const span = formatSpan(10 ** logSpan);
  $("zoomScale").textContent = span;
  $("zoomFill").style.transform = `scaleX(${position / lastStop})`;
  $("rulerMarker").style.left = 100 * logSpan / 24 + "%";
  $("rulerMarker").title = "Reference span · " + span;
  return position;
}

stages.forEach(([title],i)=>{
  const button=document.createElement("button");button.textContent=title;
  button.onclick=()=>scrollToStop(i);$("stops").append(button);
});
for(let i=0;i<=24;i+=3){
  const tick=document.createElement("span");tick.textContent=i===0?"1 km":`10${String(i).split("").map(n=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[n]).join("")}`;
  tick.style.left=100*i/24+"%";$("ticks").append(tick);
}
function pauseState() {
  $("pause").textContent=paused?"Play motion":"Pause motion";
  $("pause").setAttribute("aria-pressed",String(paused));
}
$("pause").onclick=()=>{paused=!paused;pauseState();};
$("reset").onclick=()=>{yaw=0;pitch=.65;sceneTime=0;};
$("next").onclick=()=>scrollToStop((stop+1)%stages.length);
$("methodButton").onclick=()=>$("methods").showModal();
scene.onpointerdown=(event)=>{if(event.button!==0)return;scene.setPointerCapture(event.pointerId);drag=[event.clientX,event.clientY];};
scene.onpointermove=(event)=>{if(!drag)return;yaw+=(event.clientX-drag[0])*.007;pitch=Math.max(-1.1,Math.min(1.4,pitch+(event.clientY-drag[1])*.006));drag=[event.clientX,event.clientY];};
scene.onlostpointercapture=()=>{drag=null;};
scene.onkeydown=(event)=>{
  const changes={ArrowLeft:[-.09,0],ArrowRight:[.09,0],ArrowUp:[0,-.08],ArrowDown:[0,.08]}[event.key];
  if(!changes)return;
  event.preventDefault();yaw+=changes[0];pitch=Math.max(-1.1,Math.min(1.4,pitch+changes[1]));
};

const solarMu=1.32712440018e20;
const circular=Math.sqrt(solarMu/(AU*1000))/1000;
let speed=1;
function updateLab(){
  speed=Number($("speed").value)/100;day=0;
  $("speedOut").textContent=(speed*circular).toFixed(2)+" km/s";
  $("orbitType").textContent=speed===1?"Circular":speed>Math.SQRT2?"Hyperbolic escape":"Elliptical";
}
$("speed").oninput=updateLab;
function labPauseState(){
  $("labPause").textContent=labPaused?"Play probe":"Pause probe";
  $("labPause").setAttribute("aria-pressed",String(labPaused));
}
$("labPause").onclick=()=>{labPaused=!labPaused;labPauseState();};
$("replay").onclick=()=>{day=0;labPaused=false;labPauseState();};
document.querySelectorAll("[data-speed]").forEach(b=>b.onclick=()=>{$("speed").value=b.dataset.speed;updateLab();});

function radius(theta) {
  return speed*speed/(1+(speed*speed-1)*Math.cos(theta));
}
function drawLab(dt) {
  const [w,h]=size(orbit,graph),cx=w/2,cy=h/2;
  if(w<1||h<1)return;
  const escape=speed>Math.SQRT2;
  const maxAngle=escape?Math.acos(-1/(speed*speed-1)):TAU;
  const extent=escape?4:Math.max(1.16,speed*speed/(1-Math.abs(speed*speed-1)));
  const scale=Math.min(w,h)*.41/extent;
  const coords=(theta)=>[cx+radius(theta)*Math.cos(theta)*scale,cy-radius(theta)*Math.sin(theta)*scale];
  graph.clearRect(0,0,w,h);
  graph.strokeStyle="#ffffff11";graph.beginPath();
  for(let x=cx%28;x<w;x+=28){graph.moveTo(x,0);graph.lineTo(x,h);}
  for(let y=cy%28;y<h;y+=28){graph.moveTo(0,y);graph.lineTo(w,y);}
  graph.stroke();
  graph.strokeStyle="#a78aef";graph.beginPath();
  for(let i=0;i<=360;i++){
    const t=maxAngle*i/360;
    if(escape&&radius(t)>extent*1.27)break;
    const [x,y]=coords(t);if(i===0)graph.moveTo(x,y);else graph.lineTo(x,y);
  }
  graph.stroke();
  // Equal areas in equal times: dθ/dt = h/r², with h in AU² per day.
  if(!labPaused) {
    const rate=(circular*86400/AU)*speed;
    for(let i=0;i<6;i++){
      const step=dt*10,r=radius(day),mid=day+step*rate/(2*r*r);
      day+=step*rate/Math.pow(radius(mid),2);
      if(escape && radius(day)>extent*1.24){day=0;break;}
    }
    if(!escape)day%=TAU;
  }
  dot(graph,cx,cy,8,"#ffcb8a");
  const [x,y]=coords(day);dot(graph,x,y,5.5,"#ddceff");
  const acceleration=solarMu/Math.pow(radius(day)*AU*1000,2);
  $("gravity").textContent=acceleration.toFixed(5)+" m/s²";
}
function frame(now){
  const dt=previous===undefined?0:Math.min(.035,(now-previous)/1000);
  previous=now;
  if(!paused)sceneTime+=dt;
  const position = updateJourney();
  const frameBounds = stage.getBoundingClientRect();
  if (frameBounds.bottom > 0 && frameBounds.top < innerHeight) drawSky(position);
  drawLab(dt);
  requestAnimationFrame(frame);
}
updateJourney();pauseState();updateLab();labPauseState();requestAnimationFrame(frame);
