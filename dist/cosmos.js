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
  ...largeStops.map(row=>row.map((value,i)=>i===5?value*LY:value)),
  ["Observable Universe", "THE COSMIC HORIZON", "Space expanded while the light was travelling. The observable universe spans about 92 billion light-years in today’s distance measure, with a radius of about 46 billion light-years.", "≈ 92 billion light-years", "Present-day observable diameter", 92e9 * LY, "Illustrated cosmic web"],
];
const scene = $("scene"), sky = scene.getContext("2d",{alpha:false}), orbit = $("orbit"), graph = orbit.getContext("2d");
const planetDetails = $("planetDetails");
const targetControls=$("targetControls");
const markerButtons=new Map();
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const journey = $("explore"), stage = journey.querySelector(".explore");
const lastStop = stages.length - 1;
const logSpans = stages.map((entry) => Math.log10(entry[5]));
const scaleFormat = new Intl.NumberFormat("en", {maximumSignificantDigits: 5});
const diameterFormat = new Intl.NumberFormat("en", {maximumFractionDigits: 0});
const periodFormat = new Intl.NumberFormat("en", {maximumFractionDigits: 2});
let stop = -1, paused = reduced.matches, linear = false, yaw = 0, pitch = .65, sceneTime = 0;
let previous, drag, journeyPosition = -1, stellarFlareStart = -Infinity;
let planetTargets = [], companionTargets = [], inspectedPlanet, flight, companionTime=0;

function random(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const rng = random(413);
const stars = Array.from({length: 520}, () => [rng(),rng(),rng(),rng()]);
const starInk=stars.map(([,,,b])=>`rgba(204,204,253,${.14+b*.58})`);
function distance(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);}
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
  sky.save();sky.font="12px system-ui";sky.fillStyle=color;sky.shadowBlur=5;sky.shadowColor="#000";
  const tx=Math.max(4,Math.min(x,scene.clientWidth-sky.measureText(name).width-5));
  sky.lineWidth=3;sky.strokeStyle="#020512bc";sky.strokeText(name,tx,y);sky.fillText(name,tx,y);sky.restore();
  sky.font="12px system-ui";
}
function kepler(mean,e) {
  let E=mean;
  for(let i=0;i<8;i++) E-=(E-e*Math.sin(E)-mean)/(1-e*Math.cos(E));
  return E;
}
function drawStage(index,cx,cy,s) {
  if(index===0){
    const r=s*.81;
    if(cinematicEarth(cx,cy,r)) return;
    glow(cx,cy,r*1.4,"#243eaf7a");
    drawPlanetSphere(sky,"Earth",cx,cy,r,yaw/TAU+sceneTime*.075+.1,[-.53,-.4,.75],{slot:"hero",resolution:300,tilt:-.17+(.65-pitch)*.4});
    return;
  }
  if(index===1 || index===2){
    const moon=index===1;
    if(moon && !planetMaps.has("Mercury"))for(const p of planetCatalog)requestPlanetMap(p.name,"low");
    if(scaleView===1){compareSizes(moon,cx,cy,s);return}
    const bodies=moon ? [{...companions[0],a:1,e:.0549,inclination:5.1}] : planetCatalog;
    const factor=moon ? 1 : (linear ? 31 : Math.log1p(62));
    const position=({a,e,inclination},E)=>{
      let x=a*(Math.cos(E)-e),z=a*Math.sqrt(1-e*e)*Math.sin(E);
      const r=Math.hypot(x,z), c=moon||linear ? 1 : Math.log1p(2*r)/r;
      const tilt=inclination*Math.PI/180;
      return project(x*c/factor,Math.sin(tilt)*z*c/factor,Math.cos(tilt)*z*c/factor,cx,cy,s);
    };
    const tracks=new Path2D();
    let highlighted;
    const markers=bodies.map((planet,i)=>{
      const path=planet===inspectedPlanet?(highlighted=new Path2D()):tracks;
      for(let j=0;j<=144;j++){
        const [x,y]=position(planet,j*TAU/144);
        if(j)path.lineTo(x,y);else path.moveTo(x,y);
      }
      const E=kepler((sceneTime*(moon?3:32)*TAU/planet.days+i*1.6+.65)%TAU,planet.e);
      return {planet,p:position(planet,E)};
    });
    sky.save();
    sky.shadowBlur=5;sky.shadowColor="#8acbff";
    sky.strokeStyle=moon?"#b4bdff80":"#94c4ff65";
    sky.stroke(tracks);
    if(highlighted){sky.strokeStyle="#ccbafaad";sky.stroke(highlighted)}
    sky.restore();
    markers.push({planet:{name:moon?"Earth":"Sun",center:true},p:[cx,cy,1]});
    markers.sort((a,b)=>a.p[2]-b.p[2]);
    glow(cx,cy,moon?44:75,moon?"#537dca80":"#ff9a44ab");
    const occupied=markers.map(({p:[x,y]})=>[x-11,y-11,x+11,y+11]);
    const centerText=moon?"Earth":"Sun";
    const centerLabel=orbitLabel(centerText,cx,cy,17,occupied);
    for(const {planet,p:[x,y,depth]} of markers){
      const {name,color,diameter,flatten,center}=planet;
      const sizeFactor=Math.max(.64,Math.min(1.4,s/215));
      const radius=scaleView===2&&moon?s*(center?6371:1737)/384400
        :center?(moon?18:16)*sizeFactor:(moon?5:5+9*Math.sqrt(diameter/139822))*depth*sizeFactor;
      const direction=[cx-x,cy-y,(1-depth)*s*2.6];
      const magnitude=Math.hypot(...direction) || 1;
      const light=center?[-.55,-.4,.75]:direction.map(value=>value/magnitude);
      const isFlyingTarget=flight?.planet.name===name;
      if(!isFlyingTarget && radius<1)dot(sky,x,y,1.2,color||"#fff");else if(!isFlyingTarget) drawPlanetSphere(sky,name,x,y,radius,sceneTime*.055+yaw/TAU,light,{orbitSprite:true,slot:moon?"lunarOrbit":"orbit",flatten,tilt:name==="Saturn"?-.28:0});
      if(!center && !isFlyingTarget){
        const [labelX,labelY]=orbitLabel(name,x,y,radius,occupied);
        label(name,labelX,labelY,"#dfedff");
        if(!moon && stop===2) planetTargets.push({planet,x,y,radius,light,labelX,labelY,width:sky.measureText(name).width});
        if(moon && stop===1) planetTargets.push({planet:companions[0],x,y,radius,light,labelX,labelY,width:sky.measureText(name).width});
      }
      if(center&&!moon&&stop===2)planetTargets.push({planet:solarStar,x,y,radius,light,labelX:centerLabel[0],labelY:centerLabel[1],width:26});
      if(center && moon && stop===1) planetTargets.push({planet:planetCatalog[2],x,y,radius,light,labelX:x+15,labelY:y-12,width:30});
    }
    label(centerText,...centerLabel);
    return;
  }
  if(index===3) {
    for (const [a,b,c,d] of stars.slice(0,155)) {
      const [x,y,k]=project(a*2-1,b*1.5-.75,c*2-1,cx,cy,s);
      dot(sky,x,y,d*1.9*k,"#babaf7a0");
    }
    for(const object of deepSky.filter(item=>item.chapter===3)){
      const [x,y]=project(...object.xyz,cx,cy,s);
      if(flight?.planet===object) continue;
      drawDestinationMark(object,x,y,stop===3);
    }
    return;
  }
  if(index>4){skyMap(index,cx,cy,s);return;}
  spiral(0,cx,cy,s,yaw,pitch+.24);
  if(stop===4){
    const [x,y]=project(.5,0,.18,cx,cy,s,pitch+.24);
    dot(sky,x,y,3,"#fff0ab");if(Math.abs(x-cx)>s*.35)label("Sun’s region",x+6,y+(Math.abs(y-cy)<24?35:16));
    if(flight?.planet!==deepSky[4]) drawDestinationMark(deepSky[4],cx,cy,stop===4);
    for(const object of nearbyGalaxies){
      if(flight?.planet===object) continue;
      const [gx,gy]=project(...object.xyz,cx,cy,s*1.34,pitch+.12);
      drawDestinationMark(object,gx,gy,stop===4);
    }
  }
}

let settledView;
function drawSky(position) {
  sky.lineWidth=1;
  const [w,h]=size(scene,sky);
  if(w<1||h<1) return;
  // Leave the last fully painted frame on screen for stationary maps.
  // Paint twice after arrival so transient streaks have cleared.
  const stable=!flight&&Number.isInteger(position)&&position>=3&&position!==7;
  const key=stable?[position,w,h,scene.width,scene.height,yaw,pitch,mapZoom,skyRevision,reduced.matches].join("/"):null;
  if(key&&settledView===key)return;
  settledView=stable&&(reduced.matches||lastPass===position)?key:null;
  planetTargets=[];
  const mobile=w<=750 && h>w*.93;
  const cx=w*(mobile?.5:.714),cy=h*(mobile?.291:.472);
  const s=Math.min(w*(mobile?.396:.242),h*(mobile?.181:.35))*(stop>=4?mapZoom:1);
  paintSpace(w,h,position);
  glow(cx,cy,Math.max(s*1.65,1),"#19407738");
  const depth = reduced.matches ? 1 : 1.15 - .03 * position;
  const phase=.15*Math.cos(position*3.14),offset=.03*Math.sin(yaw);
  for(let i=0;i<stars.length;i++){
    const [x,y,r]=stars[i];
    const parallax=reduced.matches?1:depth*(1+phase*r+offset);
    dot(sky,cx+(x*w-cx)*parallax,cy+(y*h-cy)*parallax,.23+r*1.16,starInk[i]);
  }
  if(flight?.progress===1) return;
  if(!reduced.matches && !flight) passage(w,h,cx,cy,position);
  if (reduced.matches) {
    drawStage(stop,cx,cy,stop===0?heroSize(w,h,mobile):s);
    return;
  }
  const from = Math.floor(position);
  const fraction = position - from;
  const blend = fraction * fraction * (3 - 2 * fraction);
  sky.globalAlpha = 1 - blend;
  drawStage(from,cx,cy,from===0?heroSize(w,h,mobile)*2**(-fraction*4.1):s*2**(-fraction*2.6));
  if (fraction > 0) {
    sky.globalAlpha = blend;
    drawStage(from+1,cx,cy,s*2**((1-fraction)*1.15));
  }
  sky.globalAlpha = 1;
}

const solarStar={name:"Sun",type:"star",kind:"Our host star",color:"#ffc95b",facts:[["Mean diameter","About 1.39 million km"],["Distance from Earth","1 AU on average"],["Light travel time","About 8 min 20 s"]],note:"Bright granules trace rising hot plasma. Cooler material sinks along their edges. The extended loops illustrate magnetic activity.",source:"https://science.nasa.gov/sun/facts/"};
let scaleView=0;
const toggleScale=document.createElement("button");
toggleScale.className="outline";toggleScale.hidden=true;
$("reset").before(toggleScale);
toggleScale.onclick=()=>{scaleView=(scaleView+1)%3;linear=scaleView===2;updateScaleMode()};
function updateScaleMode(){
  toggleScale.textContent=["Cinematic","True size","True distance"][scaleView]+"  ↻";
  if(stop===1||stop===2){
    if(scaleView===0)storyChapter(stop);
    else $("description").textContent=scaleView===1?"Compare diameters at the same scale. The spacing is arranged for clarity. Select a name to fly closer.":stop===1?"Earth and the Moon share a distance and size scale. A dot marks the Moon when it is smaller than one pixel.":"The orbits use one linear distance scale. Bodies are enlarged so you can find them. Use Planets to select an inner world.";
  }
  window.studyText?.();
  toggleScale.title="Cycle through cinematic, true size and true distance";
  $("mode").textContent=(stop===1||stop===2)?[stop===1?"Enlarged bodies":"Compressed orbits","Relative diameters · spacing adjusted",stop===1?"Same scale · tiny markers":"Linear AU · bodies enlarged"][scaleView]:stages[stop][6];
}
let mapZoom=1;
function zoomMap(factor){
  mapZoom=Math.max(.65,Math.min(2.25,mapZoom*factor));
  $("mapMinus").disabled=mapZoom<=.65;
  $("mapPlus").disabled=mapZoom>=2.25;
}
$("mapPlus").onclick=()=>zoomMap(1.24);
$("mapMinus").onclick=()=>zoomMap(1/1.24);
function select(index) {
  if(flight && index!==flight.chapter) finishFlight();
  for(const button of markerButtons.values()) button.hidden=true;
  stop=index;mapZoom=1;
  const [title,category,description,measure,labelText]=stages[stop];
  $("sceneTitle").textContent=title;$("category").textContent=category;$("description").textContent=description;
  $("measure").textContent=measure;$("measureLabel").textContent=labelText;

  journey.dataset.chapter = String(stop);
  storyChapter(index);zoomMap(1);$("mapZoom").hidden=index<4;
  toggleScale.hidden=stop!==2&&stop!==1;updateScaleMode();
  $("browsePlanets").hidden=stop<1;


  Array.from($("stops").children).forEach((button,i)=>{
    button.classList.toggle("inRange",Math.abs(i-Math.min(7,Math.max(2,stop)))<=2);
    if(i===stop) button.setAttribute("aria-current","step");else button.removeAttribute("aria-current");
  });
}

let focusUntil=0,focusedJourney=-1,travelGoal=null;
function releaseTravel(){travelGoal=null;focusUntil=0}
for(const type of ["wheel","touchstart","pointerdown","hashchange"])window.addEventListener(type,releaseTravel,{passive:true});
window.addEventListener("keydown",e=>{if(["PageDown","PageUp","Home","End"," "].includes(e.key))releaseTravel()});
stage.addEventListener("focusin",e=>{
  if(!flight && e.target.closest(".sceneTools,#targetControls,#stops")){
    focusedJourney=journeyPosition;focusUntil=performance.now()+320;
  }
});
function scrollToStop(index,instant=false) {
  if(!instant){
    focusUntil=0;
    if(!reduced.matches){
      travelGoal={to:index,from:Math.max(0,journeyPosition),start:performance.now(),duration:350+Math.min(700,Math.abs(index-journeyPosition)*135)};
      return;
    }
  }
  const bounds = journey.getBoundingClientRect();
  const travel = bounds.height - stage.offsetHeight;
  window.scrollTo({
    top: window.scrollY + bounds.top + travel * index / lastStop,
    behavior:"instant",
  });
}

function formatSpan(km) {
  if (km < AU * .1) return scaleFormat.format(km) + " km";
  if (km < LY * .1) return scaleFormat.format(km / AU) + " AU";
  const years = km / LY;
  if (years >= 999999990) return scaleFormat.format(years / 1e9) + " billion ly";
  if (years >= 999999.99) return scaleFormat.format(years / 1e6) + " million ly";
  return scaleFormat.format(years) + " ly";
}

let priorTravel,insideTour=false;
function updateJourney() {
  if(travelGoal&&!flight){
    const {from,to,start,duration}=travelGoal;
    const t=Math.min(1,(performance.now()-start)/duration);
    scrollToStop(from+(to-from)*t*t*(3-2*t),true);
    if(t>=1)travelGoal=null;
  }
  let bounds = journey.getBoundingClientRect();
  const travel = Math.max(1, bounds.height - stage.offsetHeight);
  if(priorTravel!==travel && insideTour && journeyPosition>=0){
    scrollToStop(flight?.chapter ?? journeyPosition,true);
    bounds=journey.getBoundingClientRect();
  }
  priorTravel=travel;
  insideTour=bounds.top<=0 && bounds.bottom>=stage.offsetHeight-1;
  document.body.classList.toggle("inLabs",bounds.bottom<stage.offsetHeight*.8);
  document.body.classList.toggle("away",bounds.top < -50);
  const rawPosition = -bounds.top / travel * lastStop;
  const nearest = Math.round(rawPosition);
  // Browsers can round a chapter's scroll target to a device pixel.
  const snapped = Math.abs(rawPosition-nearest) * travel / lastStop < 1 ? nearest : rawPosition;
  // Keep focus changes inside the inspection panel from scrolling the journey.
  const locked=!travelGoal && !flight && performance.now()<focusUntil && focusedJourney>=0;
  const position = flight ? flight.chapter : locked ? focusedJourney : Math.min(lastStop, Math.max(0, snapped));
  if((locked||flight) && Math.abs(snapped-position)>.001)scrollToStop(position,true);
  if (position === journeyPosition) return position;
  journeyPosition = position;
  if (Math.round(position) !== stop) select(Math.round(position));
  prepareDeepView(stop);
  const from = Math.min(lastStop - 1, Math.floor(position));
  const logSpan = logSpans[from] + (position - from) * (logSpans[from + 1] - logSpans[from]);
  const span = formatSpan(10 ** logSpan);
  $("zoomScale").textContent = span;
  updateLight(10 ** logSpan,position);
  const progress=innerWidth<=900?Math.min(1,Math.max(0,(position-Math.min(5,Math.max(0,stop-2)))/4)):position/lastStop;
  $("zoomFill").style.transform = `scaleX(${progress})`;


  return position;
}

stages.forEach(([title],i)=>{
  const button=document.createElement("button");button.textContent=title;button.setAttribute("aria-label",title);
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
$("reset").onclick=()=>{yaw=0;pitch=.65;sceneTime=0;mapZoom=1;zoomMap(1);};
$("next").onclick=()=>scrollToStop((stop+1)%stages.length);
$("methodButton").onclick=()=>$("methods").showModal();

const planetPicker = $("planetPicker");
const chapterObjects = (chapter) => chapter===5?nearbyGalaxies:chapter>5?outerObjects.filter(o=>o.chapter===chapter):chapter>=3
  ? [...nearbyGalaxies,...deepSky].filter(object=>object.chapter===chapter)
  : chapter===1 ? [planetCatalog[2]] : [...planetCatalog,solarStar];

function newFlight(planet,origins,trigger,parent=null) {
  requestPlanetMap(planet.name,"high");
  for(const child of companions)if(child.center===planet.name)requestPlanetMap(child.name,"low");
  const longitude=planet.name==="Titania"?-.04:planet.name==="Triton"?-.03:sceneTime*.055+yaw/TAU;
  return {planet,origins,trigger,parent,chapter:stop,progress:reduced.matches?1:0,leaving:false,
    longitude,initialLongitude:longitude,latitude:planet.name==="Titania"?.93:planet.name==="Triton"?.70:0,zoom:1,magnification:1};
}

function showPlanet(planet) {
  if(!planet || stop<1 || flight?.leaving) return;
  releaseTravel();
  const isCompanion=Boolean(planet.center);
  const trigger=flight?.trigger ?? document.activeElement;
  const origins=flight?.origins ?? new Map(planetTargets.map(target=>[target.planet,target]));
  if(isCompanion){
    const host=planetCatalog.find(body=>body.name===planet.center);
    const parent=flight ?? newFlight(host ?? planetCatalog[2],origins,trigger);
    const childOrigins=new Map(companionTargets.map(target=>[target.planet,target]));
    if(!flight && origins.has(planet)) childOrigins.set(planet,origins.get(planet));
    parent.progress=1;
    flight=newFlight(planet,childOrigins,trigger,parent);
  } else {
    flight=newFlight(planet,origins,trigger);
    if(!planet.type) inspectedPlanet=planet;
  }
  scrollToStop(stop,true);
  presentFlight();
  if(document.activeElement!==planetPicker) scene.focus({preventScroll:true});
}

function presentFlight() {
  stage.classList.remove("folded");
  const {planet,chapter,parent}=flight;
  const proxima=planet.name==="Proxima Centauri"||planet.name==="Sun";
  $("stellarActivity").hidden=!proxima;
  if(proxima){
    $("stellarActivity").querySelector("p").textContent=planet.name==="Sun"?"Watch a simulated flare release magnetic energy above the surface.":"Proxima can brighten suddenly during a magnetic flare. The timing and scale are illustrative.";
    stellarFlareStart=-Infinity;
    $("starFlare").textContent="Show a flare";
  }
  const blackHole=planet.type==="blackhole";
  const supernova=planet.name==="SN 1987A";
  planetDetails.dataset.kind=planet.type ?? "planet";
  $("lensingPanel").hidden=!blackHole;
  $("supernovaPanel").hidden=!supernova;
  $("objectFacts").hidden=blackHole || supernova;
  $("planetNote").hidden=blackHole || supernova;
  $("zoomOut").setAttribute("aria-label",blackHole?"Move farther away":"Zoom out");
  $("zoomIn").setAttribute("aria-label",blackHole?"Move closer":"Zoom in");
  $("zoomAmount").setAttribute("aria-label",blackHole?"Observer distance":"View magnification");
  $("flightHelp").textContent="Drag to orbit · Scroll or use + and − to zoom";
  $("planetName").textContent=planet.name;
  document.querySelector(".planetFacts .study").textContent=planet.type==="moon"||planet.type==="spacecraft"||planet.a||["Sun","M87","M31*","M87*"].includes(planet.name)||deepSky.includes(planet)||nearbyGalaxies.includes(planet)?"Learn & compare":"Chapter guide";
  $("planetClass").textContent=planet.kind ?? "Rocky planet";
  const days=planet.days;
  const period=days<1 ? periodFormat.format(days*24)+" hours"
    : days<730 ? periodFormat.format(days)+" Earth days"
    : periodFormat.format(days/365.25)+" Earth years";
  const facts=planet.facts ?? (planet.type==="spacecraft" ? [
    ["Orbits","Earth"],["Example altitude · not live","About "+planet.altitude+" km"],["Orbital period",planet.period],
  ] : planet.type==="moon" ? [
    ["Mean diameter",periodFormat.format(planet.diameter)+" km"],
    ["Orbit size from centre of "+planet.center,diameterFormat.format(planet.distance)+" km"],
    ["Orbital period",period],
  ] : [
    ["Mean diameter",diameterFormat.format(planet.diameter)+" km"],
    ["Orbit size · semimajor axis",scaleFormat.format(planet.a)+" AU · "+scaleFormat.format(planet.a*AU/1e6)+" million km"],
    ["Orbital period",period],
  ]);
  facts.forEach(([term,value],index)=>{
    $("factLabel"+(index+1)).textContent=term;
    $([ "planetDiameter","planetDistance","planetPeriod" ][index]).textContent=value;
  });
  $("planetNote").textContent=Field.planetNotes[planet.name] ?? planet.note ?? planet.description ?? "The semimajor axis describes the size of the planet’s orbit. Its actual distance varies.";
  $("stretchPanel").hidden=planet.style!=="expansion";
  $("stretch").oninput=()=>{
    expansionScale=Number($("stretch").value);
    $("stretchValue").textContent=expansionScale.toFixed(2)+"×";
  };
  const partial=["Titania","Triton"].includes(planet.name);
  if(showSurvey)surveyToggle();
  $("survey").hidden=!partial;
  $("survey").onclick=surveyToggle;
  if(planet.name==="Europa")$("planetNote").textContent+=" The warm colour of the fractures is illustrative.";
  if(partial)$("planetNote").textContent+=" Terrain outside Voyager coverage is an illustration.";
  if(["Saturn","Uranus","Neptune","Titan"].includes(planet.name))$("planetNote").textContent+=" Cloud motion and shading are illustrated.";
  const observation=loadRelief(planet.name);
  $("observationCredit").hidden=!observation;
  if(observation){
    $("observationLink").href=observation.imageSource;
    $("observationLink").textContent=observation.instrument+" image";
    $("observationTeam").textContent="Credit: "+observation.credit+".";
  }
  $("objectSource").hidden=!planet.source || supernova;
  if(planet.source) $("objectSource").href=planet.source;
  const asset=destinationVisuals[planet.name];
  $("visualAsset").hidden=!asset;
  if(asset){
    $("visualAssetLink").textContent=asset[0];
    $("visualAssetLink").href=asset[1];
    $("visualAssetCredit").textContent=" · "+asset[2];
  }
  inspectExtras(planet);
  const family=[...companions,...galaxyLandmarks].filter(item=>item.center===planet.name);
  $("companionList").hidden=family.length===0;
  $("companionHeading").textContent=planet.type==="galaxy"?"Selected landmarks":"Selected orbiting objects";
  $("lightJourney").hidden=!planet.distanceLy;
  if(planet.distanceLy){
    $("lightTime").textContent=planet.distanceText.replace("light-years","years");
    $("lightOrigin").textContent=planet.name;
  }
  $("companionButtons").replaceChildren(...family.map(object=>{
    const button=document.createElement("button");
    button.type="button";button.textContent=object.name;button.onclick=()=>showPlanet(object);
    return button;
  }));
  const options=parent || blackHole ? [] : chapterObjects(chapter);
  planetPicker.hidden=$("pickerLabel").hidden=options.length<2;
  if(options.length>=2){
    $("pickerLabel").textContent=chapter>=3?"Fly to another object":"Fly to another planet";
    planetPicker.replaceChildren(...options.map(({name})=>new Option(name,name)));
  }
  planetPicker.value=planet.name;
  $("backToSystem").textContent="Back to "+(parent?.planet.name ?? stages[chapter][0]);
  stage.classList.add("inspecting");
  planetDetails.hidden=false;
  planetDetails.querySelector(".planetFacts").scrollTop=0;
  scene.style.cursor="grab";
  scene.setAttribute("aria-label", "3D view of "+planet.name+". Arrow keys rotate. Plus and minus zoom. Escape returns to the previous view.");
  if(blackHole) openBlackHoleLab();
  else {
    updateMagnification();
    if(supernova) openSupernova();
  }
}

function finishFlight(restoreFocus=false) {
  if(restoreFocus && flight?.parent){
    flight=flight.parent;
    presentFlight();
    scene.focus({preventScroll:true});
    return;
  }
  if(showSurvey)surveyToggle();
  const trigger=flight?.trigger;
  flight=null;
  stage.classList.remove("inspecting");
  planetDetails.hidden=true;
  scene.style.cursor="grab";
  scene.setAttribute("aria-label","3D space view. Drag or use the arrow keys to rotate the camera.");
  if(restoreFocus) (trigger instanceof HTMLElement ? trigger : scene).focus({preventScroll:true});
}

function returnToSystem() {
  if(!flight || flight.leaving) return;
  if(flight.planet.type==="blackhole") pauseFreeFall();
  if(flight.planet.name==="SN 1987A") pauseSupernova();
  if(reduced.matches){finishFlight(true);return;}
  flight.leaving=true;
  planetDetails.hidden=true;
  scene.focus({preventScroll:true});
}

function updateMagnification() {
  $("zoomAmount").textContent=flight.magnification.toFixed(1)+"×";
  $("zoomOut").disabled=flight.magnification<=.65;
  $("zoomIn").disabled=flight.magnification>=1.85;
}

function zoomPlanet(factor) {
  if(!flight || flight.leaving) return;
  if(flight.planet.type==="blackhole"){changeBlackHoleDistance(factor);return;}
  flight.magnification=Math.min(1.85,Math.max(.65,flight.magnification*factor));
  updateMagnification();
}

function moveFlight(dt) {
  flight.progress=Math.min(1,Math.max(0,flight.progress+dt*(flight.leaving?-1:1)/.85));
  flight.zoom+=(flight.magnification-flight.zoom)*(reduced.matches?1:1-Math.exp(-dt*15));
  if(flight.leaving && flight.progress===0) finishFlight(true);
}

function drawDestinationMark(object,x,y,interactive) {
  glow(x,y,31,object.color+"90");
  if(object.type==="galaxy") renderGalaxy(object,x,y,18,yaw/TAU,pitch*.32,true);
  else {
    glow(x,y,12,object.color);
    dot(sky,x,y,3,object.color);
    dot(sky,x,y,1.9,"white");
    sky.save();sky.translate(x,y);sky.scale(1,.06);glow(0,0,19,"#fffaffc0");sky.restore();
  }
  const name=object.mapLabel ?? object.name;
  sky.font="12px system-ui";
  const width=sky.measureText(name).width;
  const labelX=Math.max(8,Math.min(x+10,scene.clientWidth-width-12));
  let labelY=Math.max(66,Math.min(scene.clientHeight*(scene.clientWidth<=750?.46:.79),y-(object.type==="galaxy"?15:9)));
  if(stop>=4){
    for(let i=0;i<6&&planetTargets.some(t=>Math.abs(t.labelY-labelY)<17&&labelX<t.labelX+t.width+6&&labelX+width>t.labelX);i++)labelY+=18;
    sky.fillStyle="#020713c9";sky.fillRect(labelX-3,labelY-12,width+7,16);
  }
  label(name,labelX,labelY,object.color);
  if(interactive) planetTargets.push({
    planet:object,x,y,radius:object.type==="galaxy"?14:6,light:[-.48,-.36,.8],labelX,labelY,width:sky.measureText(name).width,
  });
}

const galaxyFields=new Map();
function galaxyField(shape) {
  if(galaxyFields.has(shape)) return galaxyFields.get(shape);
  const seed=random(shape==="andromeda"?818:shape==="triangulum"?147:901);
  const cloud=shape==="magellanic", arms=shape==="triangulum"?3:2;
  const points=Array.from({length:2650},(_,i)=>{
    const halo=seed()<.22;
    const radius=Math.pow(seed(),halo?1.8:.85);
    const angle=halo || cloud ? seed()*TAU
      : i%arms*TAU/arms+radius*(shape==="andromeda"?5.6:4.6)+(seed()-.5)*(.46+radius*.42);
    const x=radius*Math.cos(angle)*(cloud?1.08:1);
    const z=radius*Math.sin(angle)*(cloud?.73:1);
    const y=(seed()-.5)*(halo?.30:.075)*(1-radius*.43);
    return [x,y,z,radius,seed()];
  });
  galaxyFields.set(shape,points);
  return points;
}

function galaxyScreenPoint(x,y,z,rotation,latitude,cx,cy,r) {
  const roll=rotation*TAU, inclination=Math.max(-1.35,Math.min(1.42,.62+latitude));
  const u=x*Math.cos(roll)+z*Math.sin(roll),depth=z*Math.cos(roll)-x*Math.sin(roll);
  const v=y*Math.cos(inclination)-depth*Math.sin(inclination);
  const scale=1/(1+depth*Math.cos(inclination)*.20+y*Math.sin(inclination)*.20);
  return [cx+u*r*scale,cy+v*r*scale,scale];
}

function renderGalaxy(object,x,y,r,rotation,latitude,small=false) {
  // Use one camera transform for the disk and its selectable landmarks.
  if(!small){
    spiral({andromeda:1,triangulum:2,magellanic:3}[object.shape],x,y,r,rotation*TAU,Math.max(-1.35,Math.min(1.42,.62+latitude)));
    return;
  }
  const field=galaxyField(object.shape);
  glow(x,y,r*.92,object.color+"42");
  glow(x,y,r*(object.shape==="andromeda"?.44:.29),object.color+"81");
  if(!small){
    sky.save();sky.translate(x,y);
    sky.scale(1,Math.max(.19,Math.abs(Math.sin(.62+latitude))));
    glow(0,0,r*.98,object.color+"37");
    sky.restore();
  }
  for(let i=0;i<field.length;i+=small?14:1){
    const [wx,wy,wz,rad,brightness]=field[i];
    const [px,py,scale]=galaxyScreenPoint(wx,wy,wz,rotation,latitude,x,y,r);
    if(!small && i%5===0)mist(px,py,r*.1*scale);
    const color=rad<.29?"#ffe6b9b0":brightness>.86?"#f5eeffd9":object.color+(brightness>.4?"87":"40");
    dot(sky,px,py,(small?.54:Math.max(.44,r*.0061*(.34+brightness)))*scale,color);
  }
}

function landmarkMarkers(items,x,y,r,rotation,latitude) {
  return items.map(planet=>{
    const [px,py]=galaxyScreenPoint(...planet.xyz,rotation,latitude,x,y,r);
    sky.font="12px system-ui";
    return {planet,x:px,y:py,radius:9,labelX:px+12,labelY:py-9,width:sky.measureText(planet.name).width,
      light:[-.48,-.36,.8],front:true};
  });
}

function drawCompanionOrbits(family,x,y,radius,zoom,latitude,view,w,h) {
  const ringed=view.planet.name==="Saturn";
  const near=radius*(ringed?2.25:1.2);
  const outer=Math.max(near+12,Math.min(w*(w>750?.224:.35),h*.41)*Math.sqrt(zoom));
  const opening=Math.max(.20,Math.min(.60,.32+latitude*.27));
  const orbitSize=object=>object.distance ?? 6371+object.altitude;
  const ordered=[...family].sort((a,b)=>orbitSize(a)-orbitSize(b));
  return ordered.map((planet,index)=>{
    const r=near+(outer-near)*(index+1)/family.length;
    const days=planet.days ?? .064;
    const direction=planet.name==="Triton"?-1:1;
    const theta=.58+index*1.83+view.longitude*TAU+direction*companionTime*Math.min(1.9,1.1/Math.sqrt(days));
    sky.beginPath();
    sky.ellipse(x,y,r,r*opening,0,0,TAU);
    sky.strokeStyle=planet.type==="spacecraft"?"#80aaff66":"#b6add951";
    sky.stroke();
    const px=x+Math.cos(theta)*r, py=y+Math.sin(theta)*r*opening;
    const markerRadius=planet.type==="spacecraft"?8:5+4*Math.sqrt(planet.diameter/5262);
    const labelX=px+markerRadius+4,labelY=py-7;
    sky.font="12px system-ui";
    return {planet,x:px,y:py,radius:markerRadius,labelX,labelY,width:sky.measureText(planet.name).width,
      light:[-.48,-.36,.8],front:Math.sin(theta)>0 || Math.hypot(px-x,py-y)>radius+markerRadius};
  });
}

let destinationRenderer, destinationRendererLoading;
function drawDestinationModel(name,x,y,r,rotation,latitude) {
  if(destinationRenderer) return destinationRenderer.drawModel(sky,name,x,y,r,rotation,latitude);
  if(destinationRendererLoading===undefined){
    destinationRendererLoading=import("./spacecraft-view.js?v=18a").then(module=>{
      destinationRenderer=module;
    }).catch(()=>{destinationRendererLoading=null;});
  }
  return destinationRendererLoading ? "loading" : "unavailable";
}

function renderObject(object,x,y,r,rotation,light,latitude,slot,options={}) {
  const {type,name,color}=object;
  if(type==="shadow"){
    const angle=shadowDegrees(10)*Math.PI/360;
    if(!deepVolume(lensShader,x,y,r*1.22,[rotation*TAU,(name==="M87*"?1.14:.32)+latitude,0,1.42],[10,0,.82,angle/.82],Math.floor(worldTime*20)/20))dot(sky,x,y,r*.36,"#020309");
    return;
  }
  if(type==="structure"){structure(object.style==="thread"?"strand":object.style==="flow"?"stream":object.style,x,y,r,rotation*TAU,latitude+.62);return;}
  if(type==="nucleus"||name==="NGC 206"){spiral(type==="nucleus"?4:5,x,y,r,rotation*TAU,.62+latitude);return;}
  if(type==="galaxy"){
    renderGalaxy(object,x,y,r,rotation,latitude,slot==="marker");
    return;
  }
  if(type==="nucleus" || type==="remnant"){
    const galactic=type==="nucleus";
    glow(x,y,r*.96,color+"66");
    sky.save();sky.translate(x,y);sky.rotate(-.3+rotation*TAU);
    const opening=Math.max(.19,Math.min(.83,.42+latitude*.42));
    for(const [fraction,tint] of galactic
      ? [[.76,"#edab7d85"],[.60,"#ffc699bc"],[.23,"#92b9ffd0"]]
      : [[.76,"#d584777c"],[.57,"#fcca95db"],[.34,"#ef9f818a"]]){
      sky.beginPath();sky.ellipse(0,0,r*fraction,r*fraction*opening,0,0,TAU);
      sky.strokeStyle=tint;sky.lineWidth=r*(galactic?.055:.022);sky.stroke();
    }
    if(galactic) dot(sky,0,0,r*.052,"#080a16");
    else for(let i=0;i<21;i++){
      const angle=TAU*i/21;
      dot(sky,Math.cos(angle)*r*.57,Math.sin(angle)*r*.57*opening,r*.013,"#fff0c9");
    }
    sky.restore();return;
  }
  if(type==="spacecraft" || name==="Phobos" || name==="Deimos"){
    if(type==="spacecraft"&&slot==="flyby"){
      const R=Math.max(scene.clientWidth,scene.clientHeight)*.73;
      sky.save();sky.globalAlpha*=.62;
      const base=y+Math.min(scene.clientHeight*.14,r*.63)+R;
      glow(x,base,R*1.08,"#2d8bff99");
      if(!cinematicEarth(x,base,R,.16+rotation*.2,.26))drawPlanetSphere(sky,"Earth",x,base,R,.16+rotation*.2,[-.54,-.62,.54],{slot:"limb",resolution:512,latitude:.26});
      sky.restore();
    }
    const model=slot==="flyby" ? drawDestinationModel(name,x,y,r*1.12,rotation,latitude) : null;
    if(model==="ready") return;
    if(type==="spacecraft"){
      if(model) {
        sky.save();
        sky.textAlign="center";
        label(model==="loading"?"Loading 3D model…":"3D view unavailable · Model source in the facts panel",x,y,"#d6e5ff");
        sky.restore();
      } else dot(sky,x,y,r*.55,color);
      return;
    }
  }
  if(type==="star"){
    renderStar(object,x,y,r,rotation,latitude);
    return;
  }
  if(type==="blackhole"){
    glow(x,y,r,color+"90");
    sky.save();sky.translate(x,y);sky.rotate(-.26+rotation*.2);
    sky.strokeStyle="#ef9b62";sky.lineWidth=r*.045;
    sky.beginPath();sky.ellipse(0,0,r*.81,r*(.26+Math.abs(latitude)*.19),0,0,TAU);sky.stroke();
    dot(sky,0,0,r*.34,"#020307");
    sky.strokeStyle="#ffba765c";sky.lineWidth=r*.042;
    sky.beginPath();sky.arc(0,0,r*.36,.18,Math.PI*1.68);sky.stroke();sky.restore();
    return;
  }
  if(type==="cluster" || type==="nebula"){
    const cluster=type==="cluster";
    if(cluster){drawResolvedCluster(object,x,y,r,rotation,latitude);return;}
    const roll=rotation*TAU, cos=Math.cos(roll), sin=Math.sin(roll);
    const samples=cluster?140:330;
    glow(x,y,r*1.3,color+"50");
    for(let i=0;i<samples;i++){
      const [a,b,c,d]=stars[i];
      const ox=(a-.5)*2, oy=(b-.5)*2;
      const sx=x+(ox*cos-oy*sin)*r;
      const sy=y+(ox*sin+oy*cos)*r*(.61+latitude*.15)+(c-.5)*r*.27;
      if(!cluster && i%4!==0) glow(sx,sy,r*(.07+.15*d),i%2?"#de85bd29":"#7767d72d");
      else dot(sky,sx,sy,(i%21===0?.038:.006)*r*(.6+d),i%2?color:"#efeaff");
    }
    return;
  }
  if(name==="Earth"&&slot==="flyby"&&cinematicEarth(x,y,r,rotation,latitude))return;
  if(slot==="flyby" && world(object,x,y,r,rotation,latitude))return;
  if(name==="Titan" && slot==="flyby") glow(x,y,r*1.065,"#b1cfff80");
  drawPlanetSphere(sky,name,x,y,r,rotation,light,{
    latitude,slot,resolution:slot==="marker"?48:320,...options,
    ...(name==="Phobos" || name==="Deimos" ? {flatten:.81} : {}),
  });
}

function drawStellarFlare(x,y,r) {
  const elapsed=(performance.now()-stellarFlareStart)/1000;
  if(elapsed<0 || elapsed>3.1) return;
  const strength=Math.sin(Math.PI*elapsed/3.1)**.55, px=x+r*.8,py=y-r*.56;
  glow(px,py,r*.48*strength+.1,`rgba(255,127,60,${.75*strength})`);
  glow(px,py,r*.17*strength+.1,`rgba(255,224,176,${.93*strength})`);
  sky.save();sky.translate(px,py);sky.rotate(-.55);
  for(let i=0;i<4;i++){
    sky.beginPath();sky.moveTo(-r*.16,r*.02);
    sky.quadraticCurveTo(r*.02,-r*(.24+i*.06)*strength,r*(.18+i*.024),r*.01);
    sky.strokeStyle=`rgba(255,${153+i*17},106,${strength*(.76-i*.10)})`;
    sky.lineWidth=1.05;sky.stroke();
  }
  sky.restore();
}

$("starFlare").onclick=()=>{
  stellarFlareStart=performance.now();
  $("starFlare").textContent="Replay flare";
};

function drawFlight() {
  if(!flight) return;
  const {width:w,height:h}=scene.getBoundingClientRect();
  if(w<1 || h<1) return;
  companionTargets=[];
  const wide=stage.classList.contains("folded");
  const panelH=w<=750&&!wide?h*(1-sheetShift*1.85):h;
  if(flight.planet.type==="blackhole" && flight.progress===1 && !flight.leaving){
    sky.fillStyle="#070a14";sky.fillRect(0,0,w,h);
    drawBlackHoleLab(w,panelH,flight.longitude,flight.latitude);
    return;
  }
  if(flight.planet.name==="SN 1987A" && flight.progress===1 && !flight.leaving){
    drawSupernova(w,panelH,flight);
    return;
  }
  if(flight.parent && flight.progress<1) drawFocus(flight.parent,w,h,false);
  drawFocus(flight,w,h,true);
}

function drawFocus(view,w,h,interactive) {
  const {planet,progress,zoom,longitude,latitude}=view;
  const {name,flatten}=planet;
  const folded=stage.classList.contains("folded");
  const mobile=w<=750 && (h>510 || h>w*.93);
  const origin=view.origins.get(planet) ?? {x:w*.67,y:h*.44,radius:9,light:[-.48,-.36,.8]};
  const t=progress*progress*(3-2*progress);
  const x=origin.x+(w*(folded?.5:mobile?.50:.34)-origin.x)*t;
  const y=origin.y+(h*(folded?.5:mobile?(.29-sheetShift*.45):.47)-origin.y)*t-Math.sin(Math.PI*t)*Math.min(40,h*.07);
  const isGalaxy=planet.type==="galaxy";
  const family=(isGalaxy?galaxyLandmarks:companions).filter(object=>object.center===name);
  const radiusLimit=family.length
    ? isGalaxy ? Math.min(w*(mobile?.42:.25),h*(mobile?.20:.39))
      : Math.min(w*(name==="Saturn"?(mobile?.13:.09):(mobile?.205:.14)),h*(mobile?.14:.25))
    : name==="Saturn"
    ? Math.min(w*(mobile?.195:.13),h*.21)
    : Math.min(w*(mobile?.36:.23),h*(mobile?.205:.36));
  const radius=origin.radius*(radiusLimit*(mobile&&!folded?Math.max(.62,1-sheetShift*1.7):1)*(folded?Math.min(1.35,w*(name==="Saturn"?.19:.42)/radiusLimit,h*.36/radiusLimit):1)*zoom/origin.radius)**t;
  const portraitLight=[-.64,-.42,.64];
  const light=origin.light.map((value,i)=>value+(portraitLight[i]-value)*t);
  sky.fillStyle=`rgba(5,8,17,${.86*t})`;
  sky.fillRect(0,0,w,h);
  glow(x,y,Math.max(20,radius*2.1),`rgba(71,84,151,${.27*t})`);
  const orbiting=family.length && t>.65
    ? isGalaxy ? landmarkMarkers(family,x,y,radius,longitude,latitude)
      : drawCompanionOrbits(family,x,y,radius,zoom,latitude,view,w,h)
    : [];
  const boxes=isGalaxy?[]:[[x-radius*.78,y-radius*.8,x+radius*.78,y+radius*.8]];
  const captions=[];
  const drawMarkers=(front)=>orbiting.filter(marker=>marker.front===front).forEach(marker=>{
    if(marker.planet===flight?.planet) return;
    if(isGalaxy){
      glow(marker.x,marker.y,21,marker.planet.color+"78");
      dot(sky,marker.x,marker.y,4.5,marker.planet.color);
    } else renderObject(marker.planet,marker.x,marker.y,marker.radius,companionTime*.06,marker.light,0,"marker");
    if((front||Math.hypot(marker.x-x,marker.y-y)>radius)&&marker.x>=0&&marker.x<w&&marker.y>50&&marker.y<h*.94)captions.push(marker);
    if(interactive && !view.leaving && (front || Math.hypot(marker.x-x,marker.y-y)>radius)) companionTargets.push(marker);
  });
  drawMarkers(false);
  const usesRelief=drawDeepRelief(planet,x,y,radius,longitude-view.initialLongitude,latitude,zoom);
  if(!usesRelief) renderObject(planet,x,y,radius,longitude,light,latitude,"flyby",{
    resolution:Math.min(name==="Earth"?768:640,Math.max(name==="Earth"?576:384,Math.ceil(radius*Math.min(devicePixelRatio,2)/64)*128)),slot:"flyby",flatten,latitude,
    tilt:name==="Saturn"?-.28-.06*t:-.12*t,
    ringOpening:Math.max(.07,Math.min(.9,.34+latitude*.56)),
  });
  drawMarkers(true);
  for(const m of captions){
    [m.labelX,m.labelY]=orbitLabel(m.planet.name,m.x,m.y,m.radius,boxes);
    label(m.planet.name,m.labelX,m.labelY,"#eaf3ff");
  }
}

function hitPlanet(event) {
  if(stop<1 || flight?.leaving) return null;
  const bounds=scene.getBoundingClientRect(), x=event.clientX-bounds.left, y=event.clientY-bounds.top;
  let hit=null, best=Infinity;
  for(const marker of flight ? companionTargets : planetTargets){
    const distance=Math.hypot(x-marker.x,y-marker.y);
    const textHit=x>=marker.labelX-2 && x<=marker.labelX+marker.width+2 && y>=marker.labelY-12 && y<=marker.labelY+4;
    const score=textHit ? 0 : distance;
    if((textHit || distance<=Math.max(22,marker.radius+6)) && score<=best){
      hit=marker.planet;best=score;
    }
  }
  return hit;
}

function syncDestinationButtons() {
  const visible=new Set();
  const targets=flight ? companionTargets : planetTargets;
  if(!flight?.leaving){
    for(const {planet,x,y} of targets){
      if(!planet.type && !planet.diameter) continue;
      let button=markerButtons.get(planet);
      if(!button){
        button=document.createElement("button");
        button.type="button";
        button.setAttribute("aria-label","Visit "+planet.name);
        button.onclick=()=>showPlanet(planet);
        markerButtons.set(planet,button);
        targetControls.append(button);
      }
      visible.add(button);
      if(button.hidden)button.hidden=false;
      const transform=`translate(${Math.round(x)-14}px, ${Math.round(y)-14}px)`;
      if(button.style.transform!==transform)button.style.transform=transform;
    }
  }
  for(const button of markerButtons.values()) if(!button.hidden&&!visible.has(button)) button.hidden=true;
}

planetPicker.onchange=()=>showPlanet(chapterObjects(stop).find(planet=>planet.name===planetPicker.value));
$("browsePlanets").onclick=()=>showPlanet(stop===2 && inspectedPlanet ? inspectedPlanet : chapterObjects(stop)[0]);
for(const object of [...nearbyGalaxies].sort((a,b)=>a.distanceLy-b.distanceLy)){
  const row=document.createElement("button");
  row.className="galaxyRow";row.type="button";
  row.style.setProperty("--distance",100*(Math.log10(object.distanceLy)-5)/2+"%");
  row.style.setProperty("--galaxy-color",object.color);
  const heading=document.createElement("span");
  heading.className="galaxyRowLabel";
  const name=document.createElement("strong"),distance=document.createElement("span");
  name.textContent=object.name;distance.textContent=object.distanceText;
  heading.append(name,distance);
  const track=document.createElement("span");
  track.className="galaxyRowTrack";track.setAttribute("aria-hidden","true");
  row.append(heading,track);
  row.onclick=()=>{
    releaseTravel();scrollToStop(4,true);
    requestAnimationFrame(()=>{
      const position=updateJourney();
      if(stop===4){drawSky(position);showPlanet(object);}
    });
  };
  $("galaxyRows").append(row);
}
$("backToSystem").onclick=returnToSystem;
$("zoomIn").onclick=()=>zoomPlanet(1.22);
$("zoomOut").onclick=()=>zoomPlanet(1/1.22);
scene.addEventListener("wheel",(event)=>{
  if(!flight) return;
  event.preventDefault();
  const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?240:1);
  zoomPlanet(Math.exp(-Math.max(-220,Math.min(220,delta))*.0017));
},{passive:false});
const fingers=new Map();
function fingerSpan(){const [a,b]=[...fingers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])}
scene.onpointerdown=(event)=>{
  if(flight&&event.pointerType==="touch"){
    fingers.set(event.pointerId,[event.clientX,event.clientY]);
    if(fingers.size>1){scene.setPointerCapture(event.pointerId);drag=null;return}
  }
  if(event.button!==0) return;
  scene.setPointerCapture(event.pointerId);
  drag={x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,planet:hitPlanet(event),moved:false};
};
scene.onpointermove=(event)=>{
  if(fingers.has(event.pointerId)&&fingers.size===2){
    const old=fingerSpan();fingers.set(event.pointerId,[event.clientX,event.clientY]);
    if(old>5)zoomPlanet(Math.max(.8,Math.min(1.25,fingerSpan()/old)));return
  }
  if(!drag){scene.style.cursor=hitPlanet(event)?"pointer":"grab";return;}
  if(!drag.moved && Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)>5) drag.moved=true;
  if(!drag.moved) return;
  rotateCamera(event.clientX-drag.x,event.clientY-drag.y);
  drag.x=event.clientX;drag.y=event.clientY;
};
scene.onpointerup=()=>{
  if(drag?.planet && !drag.moved){
    scene.focus({preventScroll:true});
    showPlanet(drag.planet);
  }
  drag=null;
};
scene.onpointercancel=scene.onlostpointercapture=e=>{fingers.delete(e.pointerId);drag=null;};
function rotateCamera(dx,dy) {
  if(flight){
    if(!flight.leaving){
      flight.longitude-=dx*.0025;
      flight.latitude=Math.max(-1.54,Math.min(1.54,flight.latitude+dy*.007));
    }
  } else {
    yaw+=dx*.007;
    pitch=Math.max(-1.1,Math.min(1.4,pitch+dy*.006));
  }
}
scene.onkeydown=(event)=>{
  if(!flight && stop>=4 && ["+","=","-","_"].includes(event.key)){event.preventDefault();zoomMap(["+","="].includes(event.key)?1.24:1/1.24);return;}
  if(flight && ["+","=","-","_"].includes(event.key)){
    event.preventDefault();
    zoomPlanet(["+","="].includes(event.key)?1.22:1/1.22);
    return;
  }
  const changes={ArrowLeft:[-14,0],ArrowRight:[14,0],ArrowUp:[0,-14],ArrowDown:[0,14]}[event.key];
  if(!changes)return;
  event.preventDefault();
  rotateCamera(...changes);
};
document.addEventListener("keydown",event=>{
  if($("academy")?.open)return;
  if(flight && event.key==="Escape"){event.preventDefault();returnToSystem();}
});

function frame(now){
  const elapsed=previous===undefined?0:(now-previous)/1000;
  const dt=Math.min(.035,elapsed);
  previous=now;
  if($("academy")?.open){requestAnimationFrame(frame);return}
  // Labs own the screen. Keep their orbit simulation alive without painting
  // the journey hidden behind the modal (including fractional viewport edges).
  if($("voyage")?.open){
    drawOrbitLab(dt,now);
    requestAnimationFrame(frame);
    return;
  }
  if(!paused && !flight)sceneTime+=dt;
  if(!paused && flight)worldTime+=dt;
  if(!paused && flight && !flight.parent && !flight.leaving) companionTime+=dt;
  const position = updateJourney();
  if(flight) moveFlight(Math.min(.18,elapsed));
  if(flight?.planet.type==="blackhole" && !flight.leaving && holeView.mode==="fall" && freeFall.playing){
    setFallPosition(freeFall.position+Math.min(.18,elapsed)*68);
  }
  if(flight?.planet.name==="SN 1987A" && !flight.leaving && snTimeline.playing){
    setSupernovaPosition(snTimeline.position+Math.min(.18,elapsed)*54);
  }
  const frameBounds = stage.getBoundingClientRect();
  if (frameBounds.bottom >= 1 && frameBounds.top < innerHeight) {
    drawSky(position);
    drawFlight();
    syncDestinationButtons();
  }
  drawOrbitLab(dt,now);
  requestAnimationFrame(frame);
}
let sheetShift=0;
bindFreeFall();bindBlackHoleLab();bindSupernova();bindOrbitLab();updateJourney();pauseState();requestAnimationFrame(frame);
if(location.hash==="#milky-way"){releaseTravel();scrollToStop(4,true);}
