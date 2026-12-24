"use strict";
(()=>{
const topics=[
 ["distance","Cosmic distances","Send a beam of light from Earth and follow it across space.","#8ee5ff","Send a signal to the Moon",1],
 ["galaxyGuide","Galaxy atlas","Fly between the Milky Way and its galactic neighbours.","#d7bcff","Explore the Local Group",5],
 ["laboratory","Gravity & orbits","Change a planet’s speed and watch its path unfold.","#ffc081","Launch a world into orbit",2],
 ["spacetime","Space & time","Bend light, compare clocks and explore dimensions.","#6deded","See how gravity changes time",4],
 ["stars","Life of stars","Follow a cloud of gas from starlight to its final glow.","#ffab93","Follow a star’s evolution",3],
 ["holes","Black holes","Trace light and fall through the horizon of Sagittarius A*.","#ffca8d","Approach Sagittarius A*",4],
 ["history","Cosmic history","Rewind 13.8 billion years to the first moments of the universe.","#f1bbff","Travel through cosmic time",9],
 ["studio","Physics studio","Experiment with surface gravity, spectra and invisible mass.","#86efce","Investigate a physical law",0]
];
const q=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>[...p.querySelectorAll(s)];
const button=(name,action,chosen=false)=>`<button data-act="${action}" ${chosen?'aria-pressed="true"':''}>${name}</button>`;
const slider=(title,id,min,max,step,value)=>`<label class="drange">${title}<output id="${id}Val"></output><input aria-label="${title}" id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
const options=(name,id,opts)=>`<label class="dchoice">${name}<select id="${id}">${opts.map(v=>"<option>"+v+"</option>").join("")}</select></label>`;
const note=(t,b)=>`<details><summary>${t}</summary><p>${b}</p></details>`;
const hub=$("portals");
hub.innerHTML=topics.map(([id,title,desc,col],j)=>`<a href="#${id}" class="portal" style="--tone:${col}"><canvas width="1000" height="490" aria-hidden="true"></canvas><div><span class="serial">0${j+1}　/　${["LIGHT","GALAXIES","MOTION","RELATIVITY","STARS","EXTREME GRAVITY","THE UNIVERSE","EXPERIMENTS"][j]}</span><h3>${title}</h3><p>${desc}</p><span class="go">Open ${j===7?"studio":"experience"} <b>↗</b></span></div></a>`).join("");
const win=document.createElement("dialog");win.id="voyage";win.setAttribute("aria-labelledby","topicTitle");document.body.append(win);
win.innerHTML=`<div id="dtop"><a href="#discover" id="allLabs" aria-label="Back to all experiences">← <span>All experiences</span></a><h1 id="topicTitle"></h1><div class="dnav"><button id="focusLab" aria-label="Toggle focus view" title="Focus view">⛶</button><button id="deeper">Learn</button><a id="nextLab">Next →</a></div></div><div id="dock"></div>`;
let k=-1,frame=0,now=0,then=0,refresh=0,backTo=null,depth=0,returnLabel,engine,ctx;
try{depth=JSON.parse(localStorage.cosmosStudy)?.level||0}catch{}
const states=topics.map(()=>({yaw:0,pitch:0,zoom:1,run:!reduced.matches,clock:0,section:0}));
const pages=[],charts=q(".galaxyChart"),oldScale=q(".scale"),lab=$("laboratory"),space=$("spacetime"),lensing=$("lensingPanel"),lensHome=lensing.parentNode,lensNext=lensing.nextSibling;
const readout=(a,b)=>`<div class="dstat"><span>${a}</span><strong>${b}</strong></div>`;
function setup(j,content){
 const p=document.createElement("section");p.className="room";p.hidden=true;
 p.innerHTML=`<div class="dgrid"><div class="visual"><canvas class="universeView" tabindex="0" aria-label="${topics[j][1]} illustration. Drag or use arrow keys to rotate."></canvas><div class="dtools">${button("−","minus")}${button("+","plus")}${button("Reset","reset")}${button(states[j].run?"Pause rotation":"Rotate","spin")}</div><div class="hud"></div></div><aside class="drawer"><div class="dintro"><span class="serial">0${j+1}　/　COSMOS</span><h2>${topics[j][4]}</h2></div>${content}</aside></div>`;
 $("dock").append(p);pages[j]=p;
 const can=q("canvas",p),s=states[j],pointers=new Map();
 const zoom=f=>{s.zoom=Math.min(4,Math.max(.55,s.zoom*f));dirty()};
 let drag;
 can.onpointerdown=e=>{can.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);drag=null};
 can.onlostpointercapture=e=>{pointers.delete(e.pointerId);drag=null};
 can.onpointermove=e=>{
 const last=pointers.get(e.pointerId);if(!last)return;
 pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(pointers.size>1){const [a,b]=pointers.values(),len=Math.hypot(a[0]-b[0],a[1]-b[1]);if(drag)zoom(len/drag);drag=len;return}
 s.yaw+=(e.clientX-last[0])*.009;s.pitch=Math.max(-1.3,Math.min(1.3,s.pitch+(e.clientY-last[1])*.009));dirty()
 };
 can.onkeydown=e=>{if(e.key.startsWith("Arrow")){e.preventDefault();s.yaw+=(e.key==="ArrowLeft"?-1:e.key==="ArrowRight"?1:0)*.14;s.pitch+=(e.key==="ArrowUp"?1:e.key==="ArrowDown"?-1:0)*.09;dirty()}if(e.key==="+")zoom(1.15);if(e.key==="-")zoom(.87)};
 can.onwheel=e=>{if(!e.ctrlKey){e.preventDefault();zoom(Math.exp(-e.deltaY*.001))}};
 q('[data-act="plus"]',p).onclick=()=>zoom(1.2);q('[data-act="minus"]',p).onclick=()=>zoom(1/1.2);
 q('[data-act="reset"]',p).onclick=()=>{Object.assign(s,{yaw:0,pitch:0,zoom:1,clock:0});dirty()};
 q('[data-act="spin"]',p).onclick=e=>{s.run=!s.run;e.target.textContent=s.run?"Pause rotation":"Rotate";dirty()};
}
function halo(x,y,r,c,p=1){let a=ctx.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,"transparent");ctx.save();ctx.globalAlpha=p;ctx.globalCompositeOperation="lighter";ctx.fillStyle=a;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()}
function path(pts,c,w=1){ctx.beginPath();pts.forEach(([x,y])=>ctx.lineTo(x,y));ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}
function mark(x,y,r,c){dot(ctx,x,y,r,c)}
function legend(str,x,y,c="#e6f5ff"){ctx.save();ctx.font="500 13px system-ui";ctx.textAlign="center";ctx.fillStyle=c;ctx.shadowColor="black";ctx.shadowBlur=5;let w=ctx.measureText(str).width/2+5;ctx.fillText(str,Math.max(w,Math.min(ctx.canvas.clientWidth-w,x)),y);ctx.restore()}
function bg(w,h,j,angle=0){
 ctx.fillStyle="#030814";ctx.fillRect(0,0,w,h);
 const rand=random(711+j),c=topics[j][3];
 halo(w*.62,h*.48,w*.61,c,.083);halo(w*.25,h*.7,w*.48,"#3146a0",.14);
 for(let i=0;i<1000;i++){
 let x=(rand()*w+w*(1+.04*Math.sin(angle)*((i%7)/7)))%w,y=rand()*h,r=rand()**7*1.05+.19;
 if(i%75===0){halo(x,y,7,c,.53);r=1.25}
 ctx.fillStyle=i%3?"#bcd1f388":"#fff7efbd";ctx.fillRect(x,y,r,r)}
}
function globe(n,x,y,r,turn=0,pitch=0,slot="room",sun=false){
 halo(x,y,r*(sun?2.3:1.28),sun?"#ff7514":"#4e99ff",sun?.67:.44);
 drawPlanetSphere(ctx,n,x,y,r,turn,[-.62,-.4,.67],{resolution:Math.min(512,Math.max(88,Math.ceil(r*2/40)*40)),slot,latitude:pitch,emissive:sun,tilt:n==="Saturn"?-.31:0});
}
function volume(shader,x,y,r,a,b,t=0){
 try{if(engine===undefined)engine=newDeepEngine(ctx);return engine?.(shader,x,y,r,a,b,t,ctx)}catch{engine=null;return false}
}
function disk(x,y,r,angle,inc,style=1,quality=true){
 let ok=quality&&volume(spiralShader,x,y,r*1.24,[angle,inc,.2,1.24],[style,0,0,0]);
 const rng=random(832+style),cos=Math.cos(inc),sin=Math.sin(inc);
 ctx.save();ctx.globalCompositeOperation="lighter";ctx.translate(x,y);ctx.rotate(-.24);
 if(!ok){halo(0,0,r*.85,"#8b84fc",.19);halo(0,0,r*.35,"#ffb674",.57)}
 let count=ok?1800:7900;
 for(let n=0;n<count;n++){let f=rng()**1.7,t=angle+f*5.7+n%3*TAU/3+(rng()-.5)*1.13,z=(rng()-.5)*(.058+.18*(1-f)**4),a=f*Math.cos(t),b=f*Math.sin(t),s=r/(1+.25*b*sin);
 const X=a*s,Y=(b*cos+z*sin)*s;
 ctx.fillStyle=f<.29?"#ffdbad87":n%4?"#91caff78":"#ffd7cd8a";let p=(rng()**5*1.3+.33)*Math.min(1.65,r/100);ctx.fillRect(X,Y,p,p)}
 ctx.restore()
}
function shadow(x,y,r,u,v,dist=10,fall=false,t=0){
 let a=(fall?fallSample(freeFall.position).shadow:shadowDegrees(dist))*Math.PI/360;
 let f=fall?1.56:Math.min(3.10,.57+.94*a);
 ctx.save();ctx.translate(x,y);ctx.rotate(-.16+.22*Math.sin(u));
 if(!volume(lensShader,0,0,r,[u,v,0,1.42],[dist,+fall,f,a/f],t)){
 let R=r*Math.min(.85,.18+a*.42);halo(0,0,R*2,"#ff7c25",.8);
 ctx.shadowBlur=14;ctx.shadowColor="#ff6a1a";
 for(let i=0;i<30;i++){ctx.beginPath();ctx.ellipse(0,0,R*(1+i*.006),R*(1+i*.006),0,0,TAU);ctx.strokeStyle=i%4?"#ff9e4b30":"#ffedaa80";ctx.stroke()}
 mark(0,0,R,"black");
 for(let j=0;j<32;j++){ctx.beginPath();ctx.ellipse(0,0,R*(1.5+j*.033),R*(.14+j*.004+Math.abs(v)*.25),0,0,Math.PI);ctx.strokeStyle="#ffb97166";ctx.stroke()}}
 ctx.restore()
}
function web(x,y,r,yaw,pitch,n=1600){
 const rng=random(735),nodes=Array.from({length:32},()=>[rng()*2-1,rng()*2-1,rng()*2-1]);
 const project=([a,b,c])=>{let X=a*Math.cos(yaw)-c*Math.sin(yaw),Z=c*Math.cos(yaw)+a*Math.sin(yaw),s=r/(1+.35*(Z*Math.cos(pitch)-b*Math.sin(pitch)));return [x+X*s,y+s*(b*Math.cos(pitch)+Z*Math.sin(pitch))*.65,s/r]};
 for(const p of nodes){
 let a=project(p);halo(a[0],a[1],13*a[2],"#ffcc9d",.65);
 for(const q of nodes){if(p===q||Math.hypot(...p.map((z,i)=>z-q[i]))>.88)continue;
 for(let j=0;j<n/50;j++){let s=rng(),b=project(p.map((z,i)=>z+(q[i]-z)*s+(rng()-.5)*.084));ctx.fillStyle=j%3?"#bdadff91":"#a9d7ff70";ctx.fillRect(b[0],b[1],b[2]*1.4,b[2]*1.4)}}}
}
function cover(can,j){
 ctx=can.getContext("2d");let w=can.width,h=can.height,x=730,y=243;bg(w,h,j);
 if(j===0){globe("Earth",826,300,247,.035,0,"poster");globe("Moon",548,123,49,.35,0,"poster")}
 if(j===1)disk(x,y,318,.64,.98,1);
 if(j===2){ctx.save();ctx.translate(x,y);ctx.rotate(-.32);for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(0,0,165+i*69,61+i*37,0,0,TAU);ctx.strokeStyle="#ffdfa399";ctx.lineWidth=1.6;ctx.stroke()}globe("Sun",0,0,102,0,0,"poster",true);globe("Earth",131,106,38,.1,0,"orbitcard");ctx.restore()}
 if(j===3){for(let i=-18;i<=18;i++)for(let b=0;b<2;b++)path(Array.from({length:90},(_,m)=>{let a=(m-45)*12,v=i*29,X=b?a:v,Z=b?v:a;return [x+X+Z*.33,265+Z*.51+132*Math.exp(-(X*X+Z*Z)/22500)]}),"#60ddfd70",1.6);globe("Earth",x,196,113,.05,0,"curve")}
 if(j===4){let rng=random(422);for(let n=0;n<240;n++){let a=rng()*TAU,r=rng()*335;halo(x+r*Math.cos(a),y+.75*r*Math.sin(a),rng()*70,n%3?"#bd3859":"#ff7f37",.18)}globe("Sun",x+22,y,154,0,0,"flare",true)}
 if(j===5)shadow(x,y,388,.11,.23,8);
 if(j===6)web(x,y,260,.4,.14,3500);
 if(j===7)globe("Saturn",755,240,133,0,.28,"poster");
}

const ranges=[["Moon",384400],["Sun",AU],["Mars",225e6],["Proxima Centauri",4.24*LY],["Andromeda",2.5e6*LY]];
setup(0,options("Light from Earth to","endPoint",ranges.map(a=>a[0]))+options("Distance display","distanceView",["Illustrated","True distance & size"])+`<div id="voyStats"></div>${button("Send light","send")}<div id="tripStatus" aria-live="polite"></div><div id="travelTimes"></div>${note("Kilometres, AU and light-years","One astronomical unit (AU) is about 149.6 million km. A light-year measures the distance light travels in a year. The ruler below multiplies distance by 1,000 at every step.")}<details id="scaleTools"><summary>Logarithmic distance ruler</summary></details>`);
q("#scaleTools").append(q(".ruler",oldScale));oldScale.hidden=true;
const group=[{name:"Milky Way",note:"The Sun lies within our galaxy’s stellar disk. The disk spans roughly 100,000 light-years.",distanceText:"You are here"},...nearbyGalaxies];
setup(1,options("Focus on","atlasPick",group.map(o=>o.name))+options("Map scale","atlasScale",["Enlarged galaxies","Relative distances","Inspect selected galaxy"])+`<div id="atlasStats"></div>${button("Fly closer","approach")}${button("View landmarks","landmarks")}<details id="compareGal"><summary>Compare distances</summary></details>`);
$("atlasPick").selectedIndex=1;
$("compareGal").append(charts);
const galaxyOrig=$("galaxyGuide");galaxyOrig.id="formerAtlas";galaxyOrig.hidden=true;
pages[1].id="galaxyGuide";
const plotLab=q(".labVisual",lab),plotSpace=q(".spacetimeFigure",space);
for(const [j,p,grid,side] of [[2,lab,".labGrid",".labControls"],[3,space,".spacetimeGrid",".spacetimeControls"]]){
 pages[j]=p;p.hidden=true;p.classList.add("room");$("dock").append(p);q(grid,p).classList.add("dgrid");q(side,p).classList.add("drawer");
}
q(".labControls",lab).prepend($("labTitle"));$("labTitle").textContent="What holds a planet in orbit?";
q(".labControls",lab).append(q(".labPlayback",lab),$("labFootnote"));
plotLab.insertAdjacentHTML("beforeend",'<div class="hud" id="orbitInfo"></div>');
q(".presets",lab).insertAdjacentHTML("afterend",'<p id="whyOrbit"></p>');
q(".labControls",lab).insertAdjacentHTML("beforeend",button("Compare worlds","compare"));
q(".spacetimeControls",space).append($("spacetimeCaption"),q(".spacetimeNotes",space));
const sceneNames=["Dimensions","Curved spacetime","Gravity & orbits","Light bending","Gravity & clocks","Motion & clocks","Light & causality","Gravitational waves","Extra dimensions","Black hole clocks"];
const modes=q(".spacetimeModes",space);modes.hidden=true;
q(".spacetimeGrid",space).before(document.createElement("div"));
q(".spacetimeGrid",space).previousElementSibling.outerHTML=options("Scene","stScene",sceneNames);
$("stScene").value="Curved spacetime";
plotSpace.insertAdjacentHTML("beforeend",'<div id="relativityResult" class="hud"></div>');
q(".spacetimeControls",space).append($("solarComparison"));
const custom=document.createElement("section");custom.className="dgrid specials";custom.hidden=true;
custom.innerHTML=`<div class="visual"><canvas id="stObject" aria-label="Projected geometry" tabindex="0"></canvas><div class="hud"></div></div><aside class="drawer"><h2 id="specialTitle"></h2><p id="specialText"></p>${slider("Spatial dimensions","countD",0,4,1,4)}${slider("Rotation · degrees","angleD",0,360,1,31)}${slider("Wave phase · degrees","phaseD",0,360,1,55)}${button("Pause","wavePlay")}${button("Explore the maths","math")}</aside>`;
space.append(custom);
const tracks=[
 ["Gas & dust","Gravity draws cooler gas inward. Its centre heats up as the cloud contracts."],
 ["Main sequence","Hydrogen fuses into helium in the core. The outward pressure gradient balances gravity."],
 ["Giant phase","The core runs low on hydrogen and contracts. The outer layers expand and cool."],
 ["Final stages","A Sun-like star sheds its outer layers. A dense white dwarf remains inside the glowing gas."]];
setup(4,options("Initial mass","birthMass",["Sun-like","Massive · about 15 Suns"])+slider("Life stage","lifePhase",1,4,1,2)+`<div id="lifeStory"></div>${button("Next stage","nextStage")}${button("Stellar spectra","toSpectrum")}${button("Explore SN 1987A","nova")}<p>Stages are illustrative. Time, colour and radii are compressed. Mass loss and companions can change a star’s fate.</p><a href="https://science.nasa.gov/mission/webb/star-lifecycle/" target="_blank" rel="noopener">NASA · Stellar evolution ↗</a>`);
setup(5,'<div id="holeControls"></div>');
const eras=[
 ["First moments","Hot beginnings","Expansion stretches the universe and the hot mixture of particles cools. The mechanism behind a proposed early burst of inflation is still unknown."],
 ["First minutes","Light nuclei","Protons and neutrons combine into light nuclei, especially helium. Free electrons scatter light."],
 ["380,000 years","First free light","Electrons bind to nuclei. Light can now travel long distances. We detect this ancient glow as microwaves today."],
 ["First hundreds of millions of years","First stars","Gas falls into the densest regions. The first stars ignite. The exact timing is uncertain."],
 ["First billion years","Young galaxies","Stars assemble into galaxies. Exploding stars enrich gas with the raw materials for future planets."],
 ["9.2 billion years","The Solar System","A cloud collapses to form the Sun. Material in the surrounding disk builds the planets."],
 ["13.8 billion years","Today","We see distant galaxies as they were long ago. The observable region spans roughly 92 billion light-years in today’s distances."],
 ["Possible future","A fading sky","If accelerated expansion continues, distant galaxies gradually recede from view. Bound systems can remain together."]];
setup(6,slider("Milestone","ageStep",1,8,1,7)+`<div id="eraStory"></div>${button("Earlier","ago")} ${button("Later","after")}<p>Time intervals vary between steps. The scenes are reconstructions, with the final step showing a possible future.</p>${button("Model cosmic expansion","expand")}`);
setup(7,options("Experiment","studioKind",["Surface gravity","Stellar spectrum","Galaxy rotation"])+slider("Mass · Earths","dm",.1,5,.1,1)+slider("Radius · Earths","dr",.5,2,.1,1)+slider("Temperature · K","dk",2500,18000,100,5800)+slider("Halo speed · km/s","dv",0,250,5,180)+`<div id="studioFacts"></div>${button("Open calculation graphs","graphs")}`);
const n=id=>+$(id).value,idx=id=>$(id).selectedIndex,fmt=v=>Number(v.toPrecision(4)).toLocaleString("en",{maximumSignificantDigits:4});
function duration(t){return t<90?fmt(t)+" seconds":t<3600?fmt(t/60)+" minutes":t<86400?fmt(t/3600)+" hours":t<31557600?fmt(t/86400)+" days":fmt(t/31557600)+" years"}
function html(el,v){if(el._v!==v){el.innerHTML=v;el._v=v}}
function hud(v){html(q(".hud",pages[k]),v)}
let depart=null,flightStart=0,wave=!reduced.matches;
const tips=[
 ["A signal travels at the speed of light. Even an instant reply takes twice the one-way time to reach Earth.","Try a distant star and compare the simulated duration with the time on your clock.","One-way time = distance / 299,792.458 km/s in static space. Distances are rounded. The positions of planets change."],
 ["A light-year measures distance. Looking far away means seeing older light.","Rotate the map to see how projection changes the apparent distance.","Relative mode uses radial distances from Earth with schematic directions. Galaxy markers remain enlarged. The comparison ruler uses a logarithmic scale."],
 ["A planet keeps falling toward its star while its sideways motion carries it past.","Lock launch speed before changing mass to isolate gravity’s effect.","Circular speed = √(GM/r). Escape speed = √2 times circular speed. The orbit uses a Newtonian test body."],
 ["An event has a place and a time. Observers can disagree about both and still agree on which events can influence each other.","Change one setting while the diagram stays in view. The bends are magnified.","Open Learn for the metric and Lorentz transformation. Clock rates around the spherical mass assume stationary observers."],
 ["Stars shine because nuclei combine and release energy.","Compare the two tracks. Massive stars use fuel faster despite having more of it.","The Sun-like track leaves a degenerate carbon–oxygen core. A massive star can form an iron core that collapses when pressure support fails."],
 ["The dark shadow is an apparent image. The horizon is the boundary for escape.","Compare the stationary clock with a falling observer’s own clock.","For a nonspinning hole, hovering gives dτ/dt = √(1 − Rₛ/r). The free-fall timeline uses a radial trajectory from rest at infinity."],
 ["Follow the illustrated changes from hot matter to galaxies.","Compare the unequal gaps between milestones, then explore expansion.","Scale factor a = 1/(1+z) for cosmological redshift. Compare the age integral with the comoving particle horizon."],
 ["Move a slider to see what changes. Each picture represents an idealized model.","Keep one variable fixed while you change another. Open the graph for numerical trends.","The calculations assume a spherical body, a blackbody spectrum or circular motion in a model mass distribution."]];

function details(){
 let p=pages[k];if(!p)return;
 all(".drange",p).forEach(el=>q("output",el).textContent=q("input",el).value);
 picks.forEach(sync=>sync());
 if(k===0){
 const j=idx("endPoint"),[name,d]=ranges[j],t=d/299792.458;
 q(".dintro h2",p).textContent="Send a signal to "+(j<2?"the ":"")+name;
 if(depart===null)q('[data-act="send"]',p).textContent="Send light";
 $("voyStats").innerHTML=readout("Light travel time",duration(t))+readout("Distance",d>LY?fmt(d/LY)+" ly":d.toLocaleString("en")+" km");
 $("travelTimes").innerHTML=`<p>${j===2?"Mars uses an illustrative 225 million km separation. ":""}${j===0?"Playback in real time. An instant echo takes 2.56 seconds.":"Six seconds of playback represent "+duration(t)+"."}</p>${readout("At 17 km/s",duration(d/17))}${readout("At 900 km/h",duration(d/.25))}<p>Constant-speed comparisons only. ${idx("distanceView")?"Objects smaller than a pixel get a locator. Andromeda is marked as a point.":"Bodies enlarged and spacing compressed."}</p>`;
 $("rulerMarker").style.left=(100*Math.log10(d)/24)+"%";
 }
 if(k===1){const a=group[idx("atlasPick")];$("atlasStats").innerHTML=`<h3>${a.name}</h3><strong>${a.distanceText}</strong><p>${a.note}</p><small>${idx("atlasScale")===1?"Radial distances proportional · directions schematic":"Illustrated sizes and spacing"}</small>`;q('[data-act="approach"]',p).textContent=idx("atlasScale")===2?"Return to map":"Fly closer"}
 if(k===4){const step=n("lifePhase"),big=idx("birthMass");let [name,story]=tracks[step-1];if(big&&step===4){name="Core collapse";story="The massive star’s core can collapse, triggering a supernova and leaving a neutron star or black hole."}
 $("lifeStory").innerHTML=`<h3>${name}</h3><p>${story}</p>`;q('[data-act="nextStage"]',p).textContent=step===4?"Start again":"Next stage";hud(name+" · "+step+" / 4")}
 if(k===6){const [time,title,copy]=eras[n("ageStep")-1];$("eraStory").innerHTML=`<h3>${title}</h3><strong>${time}</strong><p>${copy}</p>`;hud(time+(n("ageStep")<8?" after the Big Bang":" · projection"));q('[data-act="ago"]',p).disabled=n("ageStep")===1;q('[data-act="after"]',p).disabled=n("ageStep")===8}
 if(k===7){
 const j=idx("studioKind"),g=9.82*n("dm")/n("dr")**2,b=2897772/n("dk"),v=Math.hypot(160/Math.sqrt(10),n("dv"));
 ["dm","dr","dk","dv"].forEach((id,h)=>$(id).parentNode.hidden=j!==[0,0,1,2][h]);
 const a=[fmt(g)+" m/s²",Math.round(b)+" nm",fmt(v)+" km/s"][j];
 hud(a);$("studioFacts").innerHTML=readout(["Surface gravity","Peak wavelength","Outer orbital speed"][j],a)+"<p>"+["Double the radius at fixed mass and the surface pull drops to one quarter. Surface textures are illustrative.", "Hotter stars radiate most intensely at shorter wavelengths. The spectrum extends beyond what our eyes see.","The outer tracer moves faster with added halo mass. This synthetic galaxy illustrates why rotation can reveal unseen matter."][j]+"</p>";q(".law",p).textContent=["g = GM / R²","λmax ≈ 2,898,000 nm K / T","v² = vvisible² + vhalo²"][j]}
 dirty()
}

q(".labSwitches",lab).insertAdjacentHTML("beforebegin",options("Orbiting body","bodyStyle",["Planet","Probe"]));
q(".plotLegend",lab).innerHTML='● Star　 <span>● Orbiting body</span>';
const mobile=()=>innerWidth<851;
function dirty(){refresh=0}
function illustrate(time,dt){
 const s=states[k];if(!s)return;
 if(k===2){
 const model=labState.model;
 html($("orbitInfo"),$("labVelocity").textContent+"　·　"+$("orbitType").textContent+"　·　"+$("labRange").textContent);
 html($("whyOrbit"),model.escape?"This launch exceeds escape speed. The body can leave the star behind.":model.ratio<.9999?"Below circular speed, the body starts falling closer to the star.":model.ratio>1.0001?"Above circular speed, the body swings farther out and returns.":"Gravity turns the sideways motion into a circular orbit.");
 return}
 if(k===3&&!q(".spacetimeGrid",space).hidden){
 const a=idx("stScene");
 html($("relativityResult"),a===2?$("spacetimeReadout").textContent:a===3?$("solarDeflection").textContent+" light deflection":a===4?$("solarDailyLag").textContent+" lost per far-clock day":a===1?$("solarDeflection").textContent+" bend　·　"+$("solarDailyLag").textContent+" lag per day":$("spacetimeReadout").textContent);return}
 const can=k===3?$("stObject"):q("canvas",pages[k]);ctx=can.getContext("2d");const [w,h]=size(can,ctx);if(w<5||h<5)return;
 const x=w/2,y=h*.52,r=Math.min(w,h)*.38*s.zoom,u=s.yaw+s.clock*.075,v=s.pitch;
 bg(w,h,k,u);
 if(k===0){
 const j=idx("endPoint"),[name,d]=ranges[j],actual=idx("distanceView"),t=d/299792.458;
 let L=w*.66,dx=L*.5*Math.cos(u*.57)*s.zoom,dy=h*.21*Math.sin(u*.57+v)*s.zoom;
 let a=[x-dx,y-dy],b=[x+dx,y+dy],r1=actual?L*6371*s.zoom/d:r*.32,r2=actual?L*[1737,695700,3389,107000,0][j]*s.zoom/d:r*[.16,.45,.25,.4,.41][j];
 ctx.setLineDash([3,6]);path([a,b],"#96c7ff92");ctx.setLineDash([]);
 const p=depart===null?0:Math.min(1,(time-depart)/(j?6000:t*1000)),pt=[a[0]+p*2*dx,a[1]+p*2*dy];
 if(p){path([a,pt],"#ffddb0",1.8);halo(...pt,22,"#ffc363");mark(...pt,4,"white")}
 if(r1>1)globe("Earth",...a,r1,.05+u/TAU,v);else mark(...a,2,"#8fdcff");
 if(j===4&&!actual)disk(...b,r2,u,.88);else if(r2>1)globe(["Moon","Sun","Mars","Sun"][j],...b,r2,u/TAU,v,"target",j===1||j===3);else mark(...b,2,"#ffdda9");
 legend("Earth",a[0],a[1]+r1+22);legend(name,b[0],b[1]+r2+22);
 hud(p===1?"Arrived　·　"+duration(t):p>0?duration(p*t)+"　/　"+duration(t):"Earth → "+name);
 if(p===1&&$("tripStatus").textContent==="Travelling…")$("tripStatus").textContent="Signal received. "+(j===0?"An instant reply arrives back on Earth after 2.56 seconds.":"The true one-way time is "+duration(t)+".")
 }else if(k===1){
 const j=idx("atlasPick"),mode=idx("atlasScale"),raw=flightStart?Math.min(1,(time-flightStart)/1450):1,z=mode===2?raw*raw*(3-2*raw):0;
 const targets=[];
 for(let i=0;i<4;i++){
 let a=[-2.46,.6,-.54,2.31][i]+s.yaw,rad=mode===1?(group[i].distanceLy||0)/2730000:[.69,.89,.77,.84][i],f=Math.min(w*.37,h*.54)*rad;
 const X=x+Math.cos(a)*f*(1-z),Y=y+Math.sin(a)*f*.8*(1-z);
 if(i!==j&&z>.85)continue;
 let R=(mode===1?12:Math.min(w,h)*[.164,.207,.126,.09][i])*s.zoom*(1-z)+(i===j?r*1.02*z:0);
 if(i===j)halo(X,Y,R*1.6,"#936bff",.2);
 disk(X,Y,R,u+i,.6+v+i*.08,i,i===j&&mode!==1);
 legend(group[i].name,X,Y+R*.64+17,i===j?"#fce3a9":"#d9edff");
 targets.push({X,Y,R,i})}
 s.targets=targets;hud(mode===2?"Drag to turn　·　"+group[j].name:"Select a galaxy　·　Drag to orbit")
 }else if(k===3){
 const isWave=idx("stScene")===7;
 const a=(n("angleD")+s.yaw*60)*Math.PI/180;
 const phase=n("phaseD")*Math.PI/180+(wave?time*.0016:0),d=n("countD");
 let points=[];
 for(let m=0;m<(isWave?48:2**d);m++){
 let [X,Y,Z,W]=[0,1,2,3].map(j=>j<d?(m>>j&1?1:-1):0);
 if(isWave){let e=.29*Math.sin(phase);X=2.05*Math.cos(m*TAU/48)*(1+e);Y=2.05*Math.sin(m*TAU/48)*(1-e);Z=W=0}
 else if(d===4)[X,W]=[X*Math.cos(a)-W*Math.sin(a),X*Math.sin(a)+W*Math.cos(a)];
 let b=isWave?.08:d<3?0:a,c=isWave?.24:.43;
 if(!isWave&&d<3)[X,Y]=[X*Math.cos(a)-Y*Math.sin(a),X*Math.sin(a)+Y*Math.cos(a)];
 let D=X*Math.sin(b)+Z*Math.cos(b),F=r*.43/(1+.13*D-.2*W);
 points.push([x+(X*Math.cos(b)-Z*Math.sin(b))*F,y+(Y*Math.cos(c)+D*Math.sin(c))*F])}
 if(isWave)path([...points,points[0]],"#82d4f9");
 points.forEach((p,i)=>{if(!isWave)points.forEach((b,j)=>{if(i<j&&Number.isInteger(Math.log2(i^j)))path([p,b],(i^j)===8?"#ffbe75":"#75d9ff",1.7)});halo(...p,14,"#44ddff",.7);mark(...p,3,"white")});
 html(q(".hud",custom),isWave?"Stretch exaggerated · one polarization":["Point","Line segment","Square","Cube","Tesseract projection"][d]+"　·　"+points.length+" vertices")
 }else if(k===4){
 let st=n("lifePhase"),big=idx("birthMass"),R=r*[0,.13,big?.72:.52,1,.068][st];
 if(st===1||st===4){if(!volume(blastShader,x,y,r*1.68,[u,.6+v,.23,1.54],[st===1?2:30,.9,.4,1],s.clock*.05))web(x,y,r,u,v);
 let rand=random(611);for(let i=0;i<460;i++){let a=rand()*TAU+u,b=r*(.23+rand());halo(x+Math.cos(a)*b,y+Math.sin(a)*b*.62,rand()*r*.36,i%3?"#bb678f":"#346cdd",.09)}}
 ctx.save();if(big&&st===2||st===4)ctx.filter="grayscale(1) brightness(1.6)";globe("Sun",x,y,R,u/TAU,v,"stellar",true);ctx.restore();
 if(big&&st===2)halo(x,y,R*1.65,"#87baff",.68)
 }else if(k===5){
 if(holeView.mode==="fall"&&freeFall.playing)setFallPosition(freeFall.position+Math.min(.15,dt)*68);
 let falling=holeView.mode==="fall",distance=falling?fallSample(freeFall.position).radius:holeView.distance;
 if(holeView.mode==="rays"){
 const a=r/5;halo(x,y,a*2.4,"#ff7611",.7);mark(x,y,a,"black");ctx.beginPath();ctx.arc(x,y,1.5*a,0,TAU);ctx.strokeStyle="#ffa857";ctx.stroke();
 path(holeView.ray.points.map(([m,n])=>[x+a*m,y-a*n]),"#ffe7be",2.2);
 legend("Photon sphere",x,y+a*1.5+25);
 }else shadow(x,y,r*1.72,u,.29+v,distance,falling,s.clock);
 hud((falling?"Free fall":"Observer")+"　·　"+fmt(distance)+" Rₛ　·　"+(distance<=1?"Inside horizon":"Outside horizon"))
 }else if(k===6){
 const j=n("ageStep");
 if(j<3){const rand=random(722);for(let a=0;a<900;a++){let angle=rand()*TAU+u,R=rand()*Math.max(w,h)*s.zoom;halo(x+R*Math.cos(angle),y+R*Math.sin(angle),10+rand()*65,j===2&&a%2?"#368cef":"#ff9237",.17)}}
 else if(j===5){globe("Sun",x-r*.57,y,r*.39,u/TAU,0,"early",true);globe("Earth",x+r*.62,y+r*.16,r*.18,.05+u/TAU,v)}
 else if(j===7)disk(x,y,r*.4,u,v+.6);
 else {web(x,y,r*1.37,u,v,3000);if(j===4||j===6)disk(x,y,r*.66,u,.93+v)}
 }else if(k===7){
 const j=idx("studioKind");
 if(!j){let R=r*.47*n("dr");for(let i=0;i<14;i++){let a=i*TAU/14;path([1.8,1.12].map(b=>[x+Math.cos(a)*R*b,y+Math.sin(a)*R*b]),"#82e2ff88",1.5);mark(x+Math.cos(a)*R*1.12,y+Math.sin(a)*R*1.12,2,"#84fada")}globe("Earth",x,y,R,.03+u/TAU,v)}
 if(j===1){let temp=n("dk");ctx.save();ctx.filter="grayscale("+Math.min(1,Math.max(0,(temp-3500)/4100))+") brightness("+Math.min(2,temp/4550)+")";globe("Sun",x,y,r*.69,u/TAU,v,"blackbody",true);ctx.restore();if(temp>7200)halo(x,y,r,"#84b5ff",.8);
 let g=ctx.createLinearGradient(w*.15,0,w*.85,0);["#734fff","#43b5ff","#45e398","#ffdf66","#ff5942"].forEach((col,i)=>g.addColorStop(i/4,col));ctx.fillStyle=g;ctx.fillRect(.15*w,h*.82,w*.7,5);legend("Visible band · 380–730 nm",x,h*.82-9)}
 if(j===2){halo(x,y,r*1.55,"#4f8fff",n("dv")/410);disk(x,y,r,u,v+.58,0);
 let a=s.clock*Math.hypot(50.6,n("dv"))/170;mark(x+r*Math.cos(a),y+r*.69*Math.sin(a),5,"#ffcb76")}
 }
}

function loop(t){
 if(k<0)return;
 frame=requestAnimationFrame(loop);
 if($("academy").open||document.hidden){then=t;return}
 if(refresh&&t-refresh< (k===5?48:34))return;
 let dt=Math.min(.15,(t-then)/1000);then=t;refresh=t;
 if(states[k].run)states[k].clock+=dt;
 illustrate(t,dt)
}
function setScene(){
 let j=idx("stScene"),special=j===0||j===7;
 custom.hidden=!special;q(".spacetimeGrid",space).hidden=special;space.dataset.mode=j;
 if(!special)q('[data-spacetime-mode="'+["","curvature","curvature","curvature","curvature","motion","light","","extra","gravity"][j]+'"]',space).click();
 else{
 $("specialTitle").textContent=j?"A passing gravitational wave":"From a point to a tesseract";
 $("specialText").textContent=j?"A passing wave changes separations between freely falling test masses. One direction stretches while the perpendicular one shrinks.":"Add a direction at each step. The tesseract projects four spatial dimensions into a flat image. Ordinary spacetime uses three spatial directions plus time.";
 $("countD").parentNode.hidden=$("angleD").parentNode.hidden=!!j;
 $("phaseD").parentNode.hidden=!j;q('[data-act="wavePlay"]').hidden=!j;q('[data-act="wavePlay"]').textContent=wave?"Pause":"Play";
 }
 if(j>=2&&j<=4)$("spacetimeExperiment").textContent=["How strongly does the Sun pull?","How far does the ray turn?","Which clock falls behind?"][j-2];
 if(j===2)$("spacetimeDescription").textContent="Increase solar mass or shorten the distance to see gravity strengthen. In Orbit Lab, test the resulting paths.";
 if(j===3)$("spacetimeDescription").textContent="Move the ray closer to the Sun. Compare its curved path with the dashed straight reference. The bend is exaggerated.";
 if(j===4)$("spacetimeDescription").textContent="Move the near clock inward. The difference is tiny. Watch the lag in milliseconds below the diagram.";
 space.dispatchEvent(new Event("labshown"));dirty()
}
const sceneLinks=["dimensions","curvature","gravity","lensing","clocks","motion","causality","waves","extra","black-hole-clocks"];
function beginReading(tab,index){
 if(k<0)return;
 window.openReading(tab,index,depth)
}
function shut(){
 cancelAnimationFrame(frame);
 if(k===5){pauseFreeFall();lensHome.insertBefore(lensing,lensNext);lensing.hidden=true;scene.setAttribute("aria-label",returnLabel)}
 if(k!==-1)pages[k].hidden=true;k=-1;
 if(win.open)win.close();
 document.documentElement.classList.remove("insideLab");space.dispatchEvent(new Event("labshown"))
}
function home(){shut();backTo=null;history.replaceState(null,"","#discover");$("discover").scrollIntoView({behavior:"instant"})}
function launch(j,sub){
 if(j<0)return;
 if(k>=0&&j!==k)shut();
 k=j;let p=pages[k],a=topics[k];p.hidden=false;win.classList.remove("focusLab");
 $("topicTitle").textContent=a[1];win.style.setProperty("--tone",a[3]);$("nextLab").href="#"+topics[(k+1)%8][0];
 $("allLabs").innerHTML=backTo?"← Return to guide":"← <span>All experiences</span>";
 document.documentElement.classList.add("insideLab");
 if(!win.open)win.showModal();
 if(k===3){$("stScene").selectedIndex=sub&&sceneLinks.includes(sub)?sceneLinks.indexOf(sub):1;setScene()}
 if(k===5&&lensing.parentNode!==$("holeControls")){returnLabel=scene.getAttribute("aria-label");$("holeControls").append(lensing);lensing.hidden=false;openBlackHoleLab()}
 if(k===7&&sub==="spectrum")$("studioKind").selectedIndex=1;
 if(k===1)flightStart=0;
 details();q(".drawer",p).scrollTop=0;win.scrollTop=0;cancelAnimationFrame(frame);then=performance.now();frame=requestAnimationFrame(loop)
}
function route(){
 const [id,sub]=location.hash.slice(1).split("/");
 const j=topics.findIndex(a=>a[0]===id);
 if(j<0){if(k>=0)shut();return}
 launch(j,sub)
}
function jumpTo(j,sub=""){
 const hash="#"+topics[j][0]+(sub?"/"+sub:"");history.pushState(null,"",hash);launch(j,sub)
}
window.addEventListener("hashchange",route);
window.addEventListener("popstate",()=>{if($("academy").open&&k>=0)$("academy").close()});
window.enterLab=(id,i,page,level)=>{depth=level;backTo={i,page};jumpTo(id==="laboratory"?2:3)};
window.leaveLab=()=>{if(k>=0){shut();backTo=null;history.replaceState(null,"",location.pathname)}};
function exit(){
 if(backTo){let {i,page}=backTo;backTo=null;shut();history.replaceState(null,"",location.pathname);window.openReading(page,i,depth)}
 else home()
}
win.oncancel=e=>{e.preventDefault();exit()};
$("allLabs").onclick=e=>{e.preventDefault();exit()};
$("nextLab").onclick=e=>{e.preventDefault();backTo=null;jumpTo((k+1)%8)};
$("focusLab").onclick=()=>win.classList.toggle("focusLab");
$("deeper").onclick=()=>beginReading([0,0,0,2,0,2,4,6][k],topics[k][5]);
document.addEventListener("click",e=>{
 const link=e.target.closest("a[href]");if(!link||e.defaultPrevented||e.metaKey||e.ctrlKey||link.origin!==location.origin)return;
 let j=topics.findIndex(a=>link.hash==="#"+a[0]);if(j<0)return;e.preventDefault();jumpTo(j)
});
win.addEventListener("input",e=>{
 if(e.target.id==="stScene"){let sceneID=sceneLinks[idx("stScene")];history.replaceState(null,"","#spacetime/"+sceneID);setScene()}
 if(e.target.id==="phaseD"){wave=false;q('[data-act="wavePlay"]').textContent="Play"}
 if(k===0){depart=null;$("tripStatus").textContent=""}
 if(k===1)flightStart=0;
 details()
});
const atlas=q("canvas",pages[1]);let start;
atlas.addEventListener("pointerdown",e=>start=[e.clientX,e.clientY]);
atlas.addEventListener("pointerup",e=>{
 if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>8)return;
 const p=states[1].targets?.find(a=>Math.hypot(e.offsetX-a.X,e.offsetY-a.Y)<Math.max(a.R,24));if(!p)return;
 $("atlasPick").selectedIndex=p.i;details()
});
function visitObject(obj){
 window.leaveLab();releaseTravel();scrollToStop(4,true);updateJourney();drawSky(4);
 if(obj)showPlanet(obj)
}
all(".galaxyRow",charts).forEach((el,i)=>el.onclick=()=>{let obj=[...nearbyGalaxies].sort((a,b)=>a.distanceLy-b.distanceLy)[i];$("atlasPick").selectedIndex=group.indexOf(obj);$("atlasScale").selectedIndex=2;flightStart=performance.now();details()});
win.addEventListener("click",e=>{
 const b=e.target.closest("button"),act=b?.dataset.act;if(!act)return;
 
 switch(act){
 case "send":depart=performance.now();$("tripStatus").textContent="Travelling…";b.textContent="Send again";break;
 case "approach":$("atlasScale").selectedIndex=idx("atlasScale")===2?0:2;flightStart=reduced.matches?0:performance.now();break;
 case "landmarks":visitObject(nearbyGalaxies[idx("atlasPick")-1]);return;
 case "nova":window.leaveLab();$("novaJump").click();return;
 case "nextStage":$("lifePhase").value=n("lifePhase")%4+1;break;
 case "ago":$("ageStep").stepDown();break;
 case "after":$("ageStep").stepUp();break;
 case "wavePlay":wave=!wave;b.textContent=wave?"Pause":"Play";break;
 case "expand":beginReading(3,9);return;
 case "compare":beginReading(1,2);return;
 case "graphs":beginReading(6,0);$("demo").selectedIndex=idx("studioKind");$("demo").dispatchEvent(new Event("input",{bubbles:true}));for(let id of ["massEarth","radiusEarth","tempK","halo"]){if($(id)){$(id).value=$(({massEarth:"dm",radiusEarth:"dr",tempK:"dk",halo:"dv"})[id]).value;$(id).dispatchEvent(new Event("input",{bubbles:true}))}}return;
 case "toSpectrum":jumpTo(7,"spectrum");return;
 case "math":beginReading(2,4);return;
 }
 details()
});
const picks=[];
const shortNames={atlasScale:["Overview","Distances","Close-up"],distanceView:["Illustrated","True scale"],birthMass:["Sun-like","Massive"],studioKind:["Gravity","Spectrum","Rotation"]};
function thumb(c,id,i){
 const prev=ctx;ctx=c.getContext("2d");ctx.clearRect(0,0,128,96);
 try{
 if(id==="atlasPick"||id==="endPoint"&&i===4){
 if(id==="atlasPick"&&/Cloud/.test(group[i].name)){
 const rng=random(328);ctx.save();ctx.translate(64,48);ctx.rotate(-.41);ctx.globalCompositeOperation="lighter";
 for(let n=0;n<24;n++){let x=(rng()-.5)*78,y=(rng()-.5)*30;halo(x,y,10+rng()*20,n%4?"#87bfff":"#ff9784",.18);
 for(let m=0;m<55;m++){ctx.fillStyle=m%3?"#c5d7ff65":"#ffd9ba90";ctx.fillRect(x+(rng()-.5)*32,y+(rng()-.5)*23,1,1)}}
 ctx.restore()
 }else disk(64,48,47,i*1.9,[.6,1.14,.75,.32,.99][i],id==="atlasPick"&&/Cloud/.test(group[i].name)?2:1,false)
 }else{
 let hot=id==="birthMass"||i===1||i===3;
 globe(id==="birthMass"?"Sun":["Moon","Sun","Mars","Sun"][i],64,48,id==="birthMass"&&!i?24:36,.1,0,id+i,hot)
 }
 }finally{ctx=prev}
}
function makePicker(id){
 const el=$(id),wrap=el.parentElement,scene=id==="stScene",label=wrap.firstChild.textContent.trim();
 let groupBox=document.createElement("div");groupBox.className="picker "+id;
 groupBox.setAttribute("role","group");groupBox.setAttribute("aria-label",label);
 const art=["endPoint","atlasPick","birthMass"].includes(id);
 let names=Array.from(el.options,o=>o.textContent);
 groupBox.innerHTML=(scene?'<button class="openScenes" aria-expanded="false"></button>':'<div class="cap">'+({endPoint:"Destination",atlasPick:"Select a galaxy",atlasScale:"View",distanceView:"Scale"}[id]||label)+'</div>')+'<div class="pickRow">'+names.map((v,i)=>`<button type="button" class="pick" aria-label="${v}">${art?'<canvas width="128" height="96" aria-hidden="true"></canvas>':""}<span>${shortNames[id]?.[i]||v.replace("Large Magellanic Cloud","Large Magellanic<br>Cloud").replace("Proxima Centauri","Proxima<br>Centauri")}${id==="birthMass"?"<small>"+(i?"≈ 15 solar masses":"1 solar mass")+"</small>":""}</span></button>`).join("")+"</div>";
 if(id==="labRate"){wrap.after(groupBox);wrap.hidden=true;wrap.style.display="none"}
 else{wrap.replaceWith(groupBox);groupBox.append(el);el.hidden=true}
 const row=q(".pickRow",groupBox),buttons=all(".pick",row),toggle=q(".openScenes",groupBox);
 const show=flag=>{row.hidden=!flag;toggle.setAttribute("aria-expanded",flag)};
 if(scene){
 groupBox.classList.add("dchoice");show(false);
 toggle.onclick=()=>show(row.hidden);
 win.addEventListener("pointerdown",e=>{if(!groupBox.contains(e.target))show(false)});
 win.addEventListener("keydown",e=>{if(e.key==="Escape"&&!row.hidden){e.preventDefault();show(false);toggle.focus()}});
 groupBox.onfocusout=e=>{if(!groupBox.contains(e.relatedTarget))show(false)}
 }
 buttons.forEach((b,i)=>{
 b.onclick=()=>{
 if(scene){show(false);toggle.focus()}
 if(el.selectedIndex===i)return;
 el.selectedIndex=i;for(let t of ["input","change"])el.dispatchEvent(new Event(t,{bubbles:true}))
 };
 
 });
 picks.push(()=>{buttons.forEach((b,i)=>b.setAttribute("aria-pressed",String(el.selectedIndex===i)));if(toggle)toggle.textContent="⊞   "+names[el.selectedIndex]+"   ·   "+(el.selectedIndex+1)+" / 10"})
}
["endPoint","distanceView","atlasPick","atlasScale","birthMass","studioKind","bodyStyle","labRate","stScene"].forEach(makePicker);
function paintPicks(){if(!["Sun","Moon","Mars"].every(n=>planetMaps.has(n))&&performance.now()<16000)return setTimeout(paintPicks,300);all(".picker canvas",win).forEach(c=>thumb(c,c.closest(".picker").querySelector("select").id,all(".pick",c.closest(".pickRow")).indexOf(c.parentNode)))}
window.addEventListener("load",paintPicks);
pages.forEach((p,j)=>{
 const panel=q(".drawer",p);
 panel.insertAdjacentHTML("beforeend",`<div class="insights"><p>${tips[j][0]}</p><details><summary>Explore the science</summary><p>${tips[j][1]}</p><p>${tips[j][2]}</p><div class="law"></div></details></div>`);
});

const observer=new IntersectionObserver(entries=>{for(let e of entries)if(e.isIntersecting){
 const c=e.target,j=+c.dataset.art;observer.unobserve(c);
 function paint(){if(!planetMaps.has("Earth")||!planetMaps.has("Sun")){if(performance.now()<18000)return setTimeout(paint,200)}cover(c,j)}
 setTimeout(paint,j*45)
}},{rootMargin:"260px"});
all("canvas",hub).forEach((c,j)=>{c.dataset.art=j;observer.observe(c)});
window.addEventListener("DOMContentLoaded",()=>{route()});
})();

