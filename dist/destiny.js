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
 let count=ok?1500:r<25?420:r<115?2600:5600;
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
setup(4,options("Initial mass","birthMass",["Sun-like","Massive · about 15 Suns"])+slider("Life stage","lifePhase",1,6,1,3)+`<div id="lifeStory"></div>${button("Next stage","nextStage")}${button("Stellar spectra","toSpectrum")}${button("Explore SN 1987A","nova")}<p>Stages are illustrative. Time, colour and radii are compressed. Mass loss and companions can change a star’s fate.</p><a href="https://science.nasa.gov/mission/webb/star-lifecycle/" target="_blank" rel="noopener">NASA · Stellar evolution ↗</a>`);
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
setup(6,slider("Milestone","ageStep",1,12,1,11)+`<div id="eraStory"></div>${button("Earlier","ago")} ${button("Later","after")}<p>Time intervals vary between steps. The scenes are reconstructions, with the final step showing a possible future.</p>${button("Model cosmic expansion","expand")}`);
setup(7,options("Experiment","studioKind",["Surface gravity","Stellar spectrum","Galaxy rotation"])+slider("Mass · Earths","dm",.1,5,.1,1)+slider("Radius · Earths","dr",.5,2,.1,1)+slider("Temperature · K","dk",2500,18000,100,5800)+slider("Halo speed · km/s","dv",0,250,5,180)+`<div id="studioFacts"></div>${button("Open calculation graphs","graphs")}`);
const n=id=>id==="lifePhase"?Math.round(+$(id).value):+$(id).value,idx=id=>$(id).selectedIndex,fmt=v=>Number(v.toPrecision(4)).toLocaleString("en",{maximumSignificantDigits:4});
function duration(t){if(t>=31557600e9)return fmt(t/31557600/(t>=31557600e12?1e12:1e9))+(t>=31557600e12?" trillion years":" billion years");return t<90?fmt(t)+" seconds":t<3600?fmt(t/60)+" minutes":t<86400?fmt(t/3600)+" hours":t<31557600?fmt(t/86400)+" days":fmt(t/31557600)+" years"}
function html(el,v){if(el._v!==v){el.innerHTML=v;el._v=v}}
function hud(v){html(q(".hud",pages[k]),v)}
let depart=null,flightStart=0,wave=!reduced.matches;
const tips=[
 ["A signal travels at the speed of light. Even an instant reply takes twice the one-way time to reach Earth.","Try a distant star and compare the simulated duration with the time on your clock.","One-way time = distance / 299,792.458 km/s in static space. Distances are rounded. The positions of planets change."],
 ["A light-year measures distance. Looking far away means seeing older light.","Rotate the map to see how projection changes the apparent distance.","Distances uses heliocentric positions. Galaxy markers remain enlarged. The comparison ruler uses a logarithmic scale."],
 ["A planet keeps falling toward its star while its sideways motion carries it past.","Lock launch speed before changing mass to isolate gravity’s effect.","Circular speed = √(GM/r). Escape speed = √2 times circular speed. The orbit uses a Newtonian test body."],
 ["An event has a place and a time. Observers can disagree about both and still agree on which events can influence each other.","Change one setting while the diagram stays in view. The bends are magnified.","Open Learn for the metric and Lorentz transformation. Clock rates around the spherical mass assume stationary observers."],
 ["Stars shine because nuclei combine and release energy.","Compare the two tracks. Massive stars use fuel faster despite having more of it.","The Sun-like track leaves a degenerate carbon–oxygen core. A massive star can form an iron core that collapses when pressure support fails."],
 ["The dark shadow is an apparent image. The horizon is the boundary for escape.","Compare the stationary clock with a falling observer’s own clock.","For a nonspinning hole, hovering gives dτ/dt = √(1 − Rₛ/r). The free-fall timeline uses a radial trajectory from rest at infinity."],
 ["Follow the illustrated changes from hot matter to galaxies.","Compare the unequal gaps between milestones, then explore expansion.","Scale factor a = 1/(1+z) for cosmological redshift. Compare the age integral with the comoving particle horizon."],
 ["Move a slider to see what changes. Each picture represents an idealized model.","Keep one variable fixed while you change another. Open the graph for numerical trends.","The calculations assume a spherical body, a blackbody spectrum or circular motion in a model mass distribution."]];

function details(){
 let p=pages[k];if(!p)return;
 all(".drange",p).forEach(el=>q("output",el).textContent=q("input",el).value);
 tidy();picks.forEach(sync=>sync());if(k===2){labPauseState();$("gravity").previousElementSibling.textContent="Gravity at "+$("bodyStyle").value.toLowerCase()}
 if(k===0){
 const j=idx("endPoint"),[name,d]=ranges[j],t=d/299792.458;
 q(".dintro h2",p).textContent="Send a signal to "+(j<2?"the ":"")+name;
 pulseInfo();if(depart===null)q('[data-act="send"]',p).textContent="Send light";
 $("voyStats").innerHTML=readout("Light travel time",duration(t))+readout("Distance",d>LY?fmt(d/LY)+" ly":d.toLocaleString("en")+" km");
 $("travelTimes").innerHTML=`<p>${j===2?"Mars uses an illustrative 225 million km separation. ":""}${j===0?"Playback in real time. An instant echo takes 2.56 seconds.":"Six seconds of playback represent "+duration(t)+"."}</p>${readout("Spacecraft · 17 km/s",duration(d/17))}${readout("Aircraft · 900 km/h",duration(d/.25))}<p>Constant-speed comparisons only. ${idx("distanceView")?"Objects smaller than a pixel get a locator. Andromeda is marked as a point.":"Bodies enlarged and spacing compressed."}</p>`;
 $("rulerMarker").style.left=(100*Math.log10(d)/24)+"%";
 }
 if(k===1){const a=group[idx("atlasPick")];$("atlasStats").innerHTML=`<h3>${a.name}</h3><strong>${a.distanceText}</strong><p>${a.note}</p><small>${idx("atlasScale")===1?"J2000 directions · proportional 3D distances":"Illustrated sizes and spacing"}</small>`;q('[data-act="approach"]',p).textContent=idx("atlasScale")===2?"Return to map":"Fly closer"}
 if(k===4){$("fate").textContent=stageLine();const step=n("lifePhase"),big=idx("birthMass"),name=stellarName(step-1,big),story=stellarText(step-1,big);
 $("lifeStory").innerHTML=`<h3>${name}</h3><p>${story}</p>`;q('[data-act="nextStage"]',p).textContent=step===6?"Start again":"Next stage";hud(name+" · "+step+" / 6");$("lifePhaseVal").textContent=step+" / 6"}
 if(k===6){const [time,title,copy]=eras[n("ageStep")-1];$("eraStory").innerHTML=`<h3>${title}</h3><strong>${time}</strong><p>${copy}</p>`;hud(time+(n("ageStep")===12?" · projection":""));q('[data-act="ago"]',p).disabled=n("ageStep")===1;q('[data-act="after"]',p).disabled=n("ageStep")===12}
 if(k===7){
 const j=idx("studioKind");$("extraSlider").hidden=j<3;q('[data-act="graphs"]',p).hidden=j>2;const g=9.82*n("dm")/n("dr")**2,b=2897772/n("dk"),v=Math.hypot(160/Math.sqrt(10),n("dv"));
 ["dm","dr","dk","dv"].forEach((id,h)=>$(id).parentNode.hidden=j!==[0,0,1,2][h]);
 if(j>2){let [name,value,copy]=extraInfo(j-3);hud(value);$("studioFacts").innerHTML=readout(name,value)+"<p>"+copy+"</p>";dirty();return}const a=[fmt(g)+" m/s²",Math.round(b)+" nm",fmt(v)+" km/s"][j];
 hud(a);$("studioFacts").innerHTML=readout(["Surface gravity","Peak wavelength","Outer orbital speed"][j],a)+"<p>"+["Double the radius at fixed mass and the surface pull drops to one quarter. Surface textures are illustrative.", "Hotter stars radiate most intensely at shorter wavelengths. The spectrum extends beyond what our eyes see.","The outer tracer moves faster with added halo mass. This synthetic galaxy illustrates why rotation can reveal unseen matter."][j]+"</p>"}
 dirty()
}

q(".labSwitches",lab).insertAdjacentHTML("beforebegin",options("Orbiting body","bodyStyle",["Planet","Probe"]));
q(".plotLegend",lab).innerHTML='● Star　 <span>● Orbiting body</span>';
const mobile=()=>innerWidth<851;
function dirty(){refresh=0}
function labelMap(points,w,h,j,mode){
 let used=[];
 ctx.font="500 13px system-ui";
 for(let t of [...points].sort((a,b)=>(b.i===j)-(a.i===j))){
 const name=group[t.i].name,L=ctx.measureText(name).width*.5+9;
 t.lx=Math.min(w-L,Math.max(L,t.X));let base=t.Y+Math.min(80,t.R*.64)+18;
 t.ly=Math.min(h-54,Math.max(65,base));
 for(let d of [0,-32,32,-64,64,-96,96,-128,128]){
 let v=t.ly+d;
 if(v>=66&&v<h-47&&!used.some(o=>Math.abs(o.y-v)<24&&Math.abs(o.x-t.lx)<L+o.L)&&!points.some(o=>Math.hypot(o.X-t.lx,o.Y-v)<17)){t.ly=v;break}}
 used.push({x:t.lx,y:t.ly,L});
 if(mode!==2)path([[t.X,t.Y],[t.lx,t.ly-6]],"#c7deff80");
 ctx.fillStyle="#040916cc";ctx.fillRect(t.lx-L,t.ly-12,2*L,21);legend(name,t.lx,t.ly+3,t.i===j?"#fce3a9":"#d9edff")
 }
}
function illustrate(time,dt){
 const s=states[k];if(!s)return;
 if(k===2){
 const model=labState.model;
 html($("orbitInfo"),$("labVelocity").textContent+"　·　"+$("orbitType").textContent+"　·　"+$("labRange").textContent);
 html($("whyOrbit"),model.parabolic?"Exactly escape speed. The body coasts outward, slowing toward zero speed at infinity.":model.escape?"This launch exceeds escape speed. The body can leave the star behind.":model.ratio<.9999?"Below circular speed, the body starts falling closer to the star.":model.ratio>1.0001?"Above circular speed, the body swings farther out and returns.":"Gravity turns the sideways motion into a circular orbit.");
 return}
 if(k===3&&!q(".spacetimeGrid",space).hidden){
 const a=idx("stScene");
 html($("relativityResult"),a===2?$("spacetimeReadout").textContent:a===3?$("solarDeflection").textContent+" light deflection":a===4?$("solarDailyLag").textContent+" lost per far-clock day":a===1?$("solarDeflection").textContent+" bend　·　"+$("solarDailyLag").textContent+" lag per day":$("spacetimeReadout").textContent);return}
 const can=k===3?$("stObject"):q("canvas",pages[k]);ctx=can.getContext("2d");const [w,h]=size(can,ctx);if(w<5||h<5)return;
 const x=w/2,y=h*.52,r=Math.min(w,h)*.38*s.zoom,u=s.yaw+s.clock*.075,v=s.pitch;
 if(k===4){
  const d=Math.min(devicePixelRatio,2);
  if(!evo.sky||evo.sky.width!==can.width||evo.sky.height!==can.height||evo.skyYaw!==s.yaw){
   const sky=evo.sky=document.createElement("canvas");sky.width=can.width;sky.height=can.height;
   const dest=ctx;ctx=sky.getContext("2d");ctx.setTransform(d,0,0,d,0,0);
   bg(w,h,k,s.yaw);ctx=dest;evo.skyYaw=s.yaw
  }
  ctx.drawImage(evo.sky,0,0,can.width/d,can.height/d)
 }else if(k!==6)bg(w,h,k,u);
 if(k===0){
 const j=idx("endPoint"),[name,d]=ranges[j],actual=idx("distanceView"),t=d/299792.458;
 let L=w*.66,dx=L*.5*Math.cos(u*.57)*s.zoom,dy=h*.21*Math.sin(u*.57+v)*s.zoom;
 let a=[x-dx,y-dy],b=[x+dx,y+dy],r1=actual?L*6371*s.zoom/d:r*.32,r2=actual?L*[1737,695700,3389,107000,0][j]*s.zoom/d:r*[.16,.45,.25,.4,.41][j];
 ctx.setLineDash([3,6]);path([a,b],"#96c7ff92");ctx.setLineDash([]);
 const p=depart===null?0:Math.min(1,(time-depart)/(j?6000:t*1000)),pt=[a[0]+p*2*dx,a[1]+p*2*dy];
 if($("chase").checked&&depart!==null){let shift=x-pt[0],rise=y-pt[1],f=1+Math.sin(p*Math.PI)*1.8;for(let v of [a,b,pt]){v[0]=x+(v[0]+shift-x)*f;v[1]=y+(v[1]+rise-y)*f}r1*=f;r2*=f;if(p===1){b[0]=x;b[1]=y;r2=r*.63}} if(p){path([a,pt],"#ffddb0",1.8);halo(...pt,22,"#ffc363");mark(...pt,4,"white")}
 if(r1>1)globe("Earth",...a,r1,.05+u/TAU,v);else mark(...a,2,"#8fdcff");
 if(j===4&&(!actual||($("chase").checked&&p===1)))disk(...b,r2,u,.88);else if(r2>1)globe(["Moon","Sun","Mars","Sun"][j],...b,r2,u/TAU,v,"target",j===1||j===3);else mark(...b,2,"#ffdda9");
 legend("Earth",a[0],a[1]+r1+22);legend(name,b[0],b[1]+r2+22);
 hud(p===1?"Arrived　·　"+duration(t):p>0?duration(p*t)+" · "+fmt(p*d/(d>LY?LY:1))+(d>LY?" ly":" km"):"Earth → "+name);
 if(p===1&&$("tripStatus").textContent==="Travelling…")$("tripStatus").textContent="Signal received. "+(j===0?"An instant reply arrives back on Earth after 2.56 seconds.":"The true one-way time is "+duration(t)+".")
 }else if(k===1){
 atlas24(w,h,x,y,r,s,u,v,time)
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
 starFilm(x,y,r,u,v,dt)
 }else if(k===5){
 if(holeView.mode==="fall"&&freeFall.playing)setFallPosition(freeFall.position+Math.min(.15,dt)*68);
 let falling=holeView.mode==="fall",distance=falling?fallSample(freeFall.position).radius:holeView.distance;
 if(holeView.mode==="rays"){
 const a=r/5;halo(x,y,a*2.4,"#ff7611",.7);mark(x,y,a,"black");ctx.beginPath();ctx.arc(x,y,1.5*a,0,TAU);ctx.strokeStyle="#ffa857";ctx.stroke();
 path(holeView.ray.points.map(([m,n])=>[x+a*m,y-a*n]),"#ffe7be",2.2);
 legend("Photon sphere",x,y+a*1.5+25);
 }else if(!(falling?$("pairView"):$("holeDiagram")).checked||h<215)shadow(x,y,r*1.72,u,.29+v,distance,falling,s.clock);
 hud((falling?"Free fall":"Observer")+"　·　"+fmt(distance)+" Rₛ　·　"+(Math.abs(distance-1)<1e-6?"At horizon crossing":distance<1?"Inside horizon":"Outside horizon"))
 }else if(k===6){
 historyScene(n("ageStep"),x,y,r,u,v,w,h,s.clock);
 }else if(k===7){
 const j=idx("studioKind");if(j>2)extraArt(j-3,x,y,r,u,s.clock);
 if(!j){let R=r*.47*n("dr");for(let i=0;i<14;i++){let a=i*TAU/14;path([1.8,1.12].map(b=>[x+Math.cos(a)*R*b,y+Math.sin(a)*R*b]),"#82e2ff88",1.5);mark(x+Math.cos(a)*R*1.12,y+Math.sin(a)*R*1.12,2,"#84fada")}globe("Earth",x,y,R,.03+u/TAU,v)}
 if(j===1){let temp=n("dk");ctx.save();ctx.filter="grayscale("+Math.min(1,Math.max(0,(temp-3500)/4100))+") brightness("+Math.min(2,temp/4550)+")";globe("Sun",x,y,r*.69,u/TAU,v,"blackbody",true);ctx.restore();if(temp>7200)halo(x,y,r,"#84b5ff",.8);
 let g=ctx.createLinearGradient(w*.15,0,w*.85,0);["#734fff","#43b5ff","#45e398","#ffdf66","#ff5942"].forEach((col,i)=>g.addColorStop(i/4,col));ctx.fillStyle=g;ctx.fillRect(.15*w,h*.82,w*.7,5);let peak=2897772/temp;if(peak>=380&&peak<=730)mark(.15*w+w*.7*(peak-380)/350,h*.82+2,5,"white");legend("Visible band · 380–730 nm",x,h*.82-9)}
 if(j===0){let g=9.82*n("dm")/n("dr")**2,period=Math.sqrt(20/g),elapsed=s.clock%period;let f=(elapsed/period)**2;let X=w*.12;path([[X,h*.3],[X,h*.7]],"#88dfcf88");mark(X,h*(.3+f*.4),4,"#9fffd7");legend("10 m",X,h*.7+17)}
 if(j===2){halo(x,y,r*1.55,"#4f8fff",n("dv")/410);disk(x,y,r,u,v+.58,0);
 let a=s.clock*Math.hypot(50.6,n("dv"))/170;mark(x+r*Math.cos(a),y+r*.69*Math.sin(a),5,"#ffcb76")}
 }
 overlayLab(w,h,r,x,y,time);
}

function loop(t){
 if(k<0)return;
 frame=requestAnimationFrame(loop);
 if($("academy").open||document.hidden){then=t;return}
 if(k!==4&&k!==6&&refresh&&t-refresh< (k===5?58:k===1||k===6?50:34))return;
 let dt=Math.max(0,Math.min(k===4||k===6?.05:.15,(t-then)/1000));then=t;refresh=t;
 if(states[k].run)states[k].clock+=dt;
 museumTick(t,dt);illustrate(t,dt)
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
 if(k===5){$("seeStrain").checked=false;toggleStrain();$("pairView").checked=$("holeDiagram").checked=false;pauseFreeFall();lensHome.insertBefore(lensing,lensNext);lensing.hidden=true;scene.setAttribute("aria-label",returnLabel)}
 if(k!==-1)pages[k].hidden=true;k=-1;
 if(win.open)win.close();
 document.documentElement.classList.remove("insideLab");space.dispatchEvent(new Event("labshown"))
}
function home(){shut();backTo=null;history.replaceState(null,"","#discover");$("discover").scrollIntoView({behavior:"instant"})}
function launch(j,sub){
 if(j<0)return;
 if(k>=0&&j!==k)shut();
 k=j;let p=pages[k],a=topics[k];win.dataset.room=a[0];p.hidden=false;win.classList.remove("focusLab");
 $("topicTitle").textContent=a[1];win.style.setProperty("--tone",a[3]);$("nextLab").href="#"+topics[(k+1)%8][0];
 $("allLabs").innerHTML=backTo?"← Return to guide":"← <span>All experiences</span>";
 document.documentElement.classList.add("insideLab");
 if(!win.open)win.showModal();
 if(k===3){$("stScene").selectedIndex=sub&&sceneLinks.includes(sub)?sceneLinks.indexOf(sub):1;setScene()}
 if(k===5&&lensing.parentNode!==$("holeControls")){returnLabel=scene.getAttribute("aria-label");$("holeControls").append(lensing);lensing.hidden=false;openBlackHoleLab()}
 if(k===7&&sub==="spectrum")$("studioKind").selectedIndex=1;
 if(k===1)flightStart=0;if(k===4)evo.last=null;
 prepRoom();details();q(".drawer",p).scrollTop=0;win.scrollTop=0;cancelAnimationFrame(frame);then=performance.now();frame=requestAnimationFrame(loop)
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
 if(e.target.id==="lifePhase")return;
 if(e.target.id==="ageStep")transitionToScene();if(e.target.id==="atlasScale"){$("sizePair").checked=false;if(idx("atlasScale")!==2)mapSource=idx("atlasScale")}
 if(e.target.id==="stScene"){let sceneID=sceneLinks[idx("stScene")];history.replaceState(null,"","#spacetime/"+sceneID);setScene();prepRoom()}
 if(e.target.id==="phaseD"){wave=false;q('[data-act="wavePlay"]').textContent="Play"}
 if(k===0){depart=null;$("tripStatus").textContent=""}
 if(k===1)flightStart=0;
 details()
});
const atlas=q("canvas",pages[1]);let start;
atlas.addEventListener("pointerdown",e=>start=[e.clientX,e.clientY]);
atlas.addEventListener("pointerup",e=>{
 if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>8)return;
 const p=states[1].targets?.map(t=>({...t,d:Math.min(Math.hypot(e.offsetX-t.X,e.offsetY-t.Y),Math.hypot(e.offsetX-t.lx,e.offsetY-t.ly))})).sort((a,b)=>a.d-b.d).find(t=>t.d<Math.max(t.R,24));if(!p)return;
 $("atlasPick").selectedIndex=p.i;details()
});
function visitObject(obj){
 window.leaveLab();releaseTravel();scrollToStop(4,true);updateJourney();drawSky(4);
 if(obj)showPlanet(obj)
}
all(".galaxyRow",charts).forEach((el,i)=>el.onclick=()=>{let obj=[...nearbyGalaxies].sort((a,b)=>a.distanceLy-b.distanceLy)[i];$("atlasPick").selectedIndex=group.indexOf(obj);$("atlasScale").selectedIndex=2;flightStart=performance.now();details()});
win.addEventListener("click",e=>{
 const b=e.target.closest("button"),act=b?.dataset.act;if(!act)return;

 if(["ago","after"].includes(act)){transitionToScene();tour=0;historyStarted=true;historyElapsed=0}switch(act){
 case "send":depart=performance.now();$("tripStatus").textContent="Travelling…";b.textContent="Send again";break;
 case "approach":if($("sizePair").checked){$("sizePair").checked=false;$("atlasScale").selectedIndex=0;break}if(idx("atlasScale")!==2)mapSource=idx("atlasScale");$("atlasScale").selectedIndex=idx("atlasScale")===2?mapSource:2;flightStart=reduced.matches?0:performance.now();break;
 case "landmarks":visitObject(nearbyGalaxies[idx("atlasPick")-1]);return;
 case "nova":window.leaveLab();$("novaJump").click();return;
 case "rewind":
  if(tour)tour=0;
  else{
   if(!historyStarted||n("ageStep")===12){sliderChange("ageStep",1);historyElapsed=0}
   historyStarted=true;tour=1
  }break;
 case "historyRate":historySpeed=historySpeed===1?2:historySpeed===2?.5:1;b.textContent=historySpeed+"×";return;
 case "historyReset":sliderChange("ageStep",1);historyStarted=false;tour=0;tidy();return;
 case "nextStage":if(n("lifePhase")===6)$("restartLife").click();else driftTo(n("lifePhase")+1);return;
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


const panels=[],labels=["Explore","Understand","Science"];
const sliderChange=(id,value)=>{let el=$(id);el.value=value;el.dispatchEvent(new Event("input",{bubbles:true}))};
$("nextLab").before(Object.assign(document.createElement("button"),{id:"prevRoom",textContent:"‹",title:"Previous experience"}));
$("prevRoom").setAttribute("aria-label","Previous experience");
$("prevRoom").onclick=()=>{backTo=null;jumpTo((k+7)%8)};
$("nextLab").setAttribute("aria-label","Next experience");
function sheet(v){win.dataset.sheet=["compact","normal","reading"][v]}
sheet(1);
let dragSheet;
function study(panel,i){
 panel.i=i;panel.d.dataset.study=i;
 all("button",panel.nav).slice(1).forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));
 panel.d.scrollTop=0;updateMuseum();dirty()
}
function addToggle(id,label){return `<label class="switchLab"><input type="checkbox" id="${id}">${label}</label>`}
q(".labSwitches",lab).insertAdjacentHTML("afterbegin",addToggle("followBody","Follow the orbiting body"));
$("voyStats").insertAdjacentHTML("beforebegin",addToggle("chase","Follow the light pulse"));
$("lifeStory").insertAdjacentHTML("beforebegin",addToggle("coreView","Look inside the star"));
$("atlasStats").insertAdjacentHTML("beforebegin",addToggle("sizePair","Compare disk sizes"));
$("eraStory").insertAdjacentHTML("beforebegin",button("Play from the beginning","rewind"));
let tour=0,historyElapsed=0,historySpeed=1,historyStarted=false;
for(let [j,page] of pages.entries())for(let d of all(".drawer",page)){
 const nav=document.createElement("nav"),lesson=document.createElement("section"),science=document.createElement("section"),chart=document.createElement("div");
 let panel={j,d,nav,lesson,science,chart,i:0};panels.push(panel);
 nav.className="studyNav";nav.setAttribute("aria-label","Learning view");lesson.className="studyStory";science.className="research";chart.className="liveGraph";
 nav.innerHTML='<button class="pull" aria-label="Change information panel height"></button>'+labels.map((s,i)=>`<button aria-pressed="${!i}">${s}</button>`).join("");
 const handle=nav.firstChild;handle.onpointerdown=e=>{handle.setPointerCapture(e.pointerId);dragSheet=e.clientY};
 handle.onpointerup=e=>{let diff=dragSheet-e.clientY;dragSheet=null;sheet(Math.abs(diff)<14?(win.dataset.sheet==="normal"?2:1):diff>0?2:0)};
 handle.onkeydown=e=>{if(e.key==="Enter"||e.key===" ")sheet(win.dataset.sheet==="normal"?2:1)};
 all("button",nav).slice(1).forEach((b,i)=>b.onclick=()=>{if(win.dataset.sheet==="compact")sheet(1);study(panel,i)});
 let extra=document.createElement("div");extra.className="sources";
 for(let el of [...d.children]){
 if(el.matches(".insights")){el.remove();continue}
 if(el.matches("#labFootnote,#spacetimeCaption,#spacetimeSource,.spacetimeNotes,#scaleTools,.dintro~a"))extra.append(el);
 if(el.matches("#compareGal,#travelTimes,.labStats"))el.classList.add("moreData");
 }
 d.dataset.study=0;d.prepend(nav);
 if(j===2||j===7||j===3||j===4||j===6)d.append(chart);
 d.append(lesson,science,extra);
 if(j===7)$("studioFacts").before(chart);
 if(j===2)q(".labPlayback",d).before(chart);
 if(j===3&&d.contains($("solarComparison"))){$("solarSettings").after(chart);$("solarComparison").before(document.createComment("clocks"));$("solarSettings").after($("solarComparison"))}
 if(j===2){
 let adv=document.createElement("details");adv.innerHTML="<summary>Orbit settings and camera</summary>";
 q(".bodyStyle",d).before(adv);for(let el of all('label[for="labTilt"],#labTilt,.bodyStyle,.labSwitches',d))adv.append(el)
 }
}
function currentPanel(){return panels.find(p=>p.j===k&&!p.d.closest(".dgrid").hidden)}
function prepRoom(){
 sheet(1);tour=0;historyElapsed=0;historyStarted=false;previousArt=null;
 let p=currentPanel();if(p)study(p,0);
}
let lastTick=0;
function museumTick(t,dt){
 if(tour&&k===6&&!document.querySelector("#observatory25[open]")){
  historyElapsed+=dt*historySpeed;
  if(historyElapsed>=5){
   historyElapsed=0;autoStep=true;sliderChange("ageStep",n("ageStep")+1);autoStep=false;
   if(n("ageStep")===12){tour=0;tidy()}
  }
 }
 if(t-lastTick>150){lastTick=t;updateMuseum()}
}

function plot(fn,axis,value,x=.5,second=null,markY=null){
 let values=Array.from({length:81},(_,i)=>fn(i/80)),other=second?values.map((_,i)=>second(i/80)):[],max=Math.max(.0001,...values,...other),min=Math.min(0,...values,...other);
 const Y=y=>102-73*(y-min)/(max-min),X=x=>14+272*x;
 const curve=(arr,color)=>`<polyline fill="none" points="${arr.map((v,i)=>X(i/80)+","+Y(v)).join(" ")}" stroke="${color}" stroke-width="2"/>`;
 return `<svg viewBox="0 0 300 130" role="img" aria-label="${axis} · ${value}"><g fill="#afc6df" font-size="12"><text x="14" y="18">${value}</text><text x="14" y="121">${axis}</text></g><path d="M14 29V102H286 M14 ${Y(0)}H286" stroke="#394e67" fill="none"/>${curve(other,"#ffb867")}${curve(values,"var(--tone)")}<path stroke="#ffffff66" d="M${X(x)} 29V102"/><circle r="4" cx="${X(x)}" cy="${Y(markY??fn(x))}" fill="white"/></svg>`
}
const chapters=[
["How many directions?","A point has no length. Add a direction to make a line, then a square and a cube. The last shape is a projection of a four-dimensional cube.","Geometry · A cube in d dimensions has 2ᵈ vertices. A fourth spatial axis here is different from time."],
["A map of curved spacetime","The grid helps you see where paths change. Its vertical dip is an analogy. No force pulls a planet down through a sheet.","General relativity · Distances and elapsed times follow a spacetime metric. The dip is exaggerated."],
["Falling past the Sun","A moving planet keeps missing the Sun as gravity turns its path. Doubling the distance reduces the acceleration to a quarter.","Weak field · g = GM/r². The grid illustrates the effect, while the orbit lab predicts the trajectory."],
["Following starlight","A ray passing closer to the Sun turns more. An arcsecond is one 3,600th of a degree. The visible turn here is magnified.","Approximation · Deflection ≈ 4GM/(bc²) radians for weak bending. b is the impact parameter."],
["Two clocks, one comparison","Each clock ticks normally nearby. On comparison the clock deeper in the gravitational field has recorded less time. Satellite navigation also accounts for motion.","Stationary clocks · dτ/dt = √(1 − 2GM/rc²). The readout compares two radii and ignores orbital motion."],
["The traveller’s clock","Compare two clocks when they reunite. The moving clock records less time along this idealised round trip.","Special relativity · Δτ = Δt √(1 − v²/c²). The model assumes an instantaneous turnaround."],
["Could a signal arrive?","The cone marks the furthest light could travel. An event beyond its edge cannot receive a message from the origin in time.","Flat spacetime · Compare distance with c times the elapsed time."],
["A ripple in spacetime","Free masses stretch apart in one direction while moving closer in the other. The pattern reverses half a cycle later.","Measured phenomenon · Gravitational wave strain h is a fractional length change. The diagram greatly amplifies it."],
["A hidden direction","A distant cable looks like a line. Up close you can also travel around it. This illustrates how a small direction could escape detection.","Hypothesis · Compact additional spatial dimensions have not been confirmed."],
["Hovering near the horizon","Closer to the horizon, a stationary clock records less time for each distant minute. Hovering requires thrust.","Spherical model · Rate = √(1 − Rₛ/r). A freely falling clock follows a different path."]];
const references=[
["NASA · Measuring space","https://science.nasa.gov/exoplanets/what-is-a-light-year/"],
["NASA · Galaxies","https://science.nasa.gov/universe/galaxies/"],
["NASA · Kepler’s laws","https://science.nasa.gov/solar-system/orbits-and-keplers-laws/"],
["Stanford · Spacetime","https://einstein.stanford.edu/SPACETIME/spacetime2"],
["NASA · Types of stars","https://science.nasa.gov/universe/stars/types/"],
["NASA · Black hole anatomy","https://science.nasa.gov/universe/black-holes/anatomy/"],
["NASA · Cosmic history","https://science.nasa.gov/universe/overview/"],
["NASA · Stars","https://science.nasa.gov/universe/stars/"]];
function updateMuseum(){
 const pane=currentPanel();if(!pane)return;
 let title="",value="",copy="",formula="",note="",graph="",art="";
 if(k===0){
 let [name,d]=ranges[idx("endPoint")];title="How long until a reply?";value=duration(2*d/299792.458);copy="That is the round trip to "+name+" if the reply is immediate and the separation stays fixed. Incoming light tells us how the source looked when it left.";
 formula="t = d / c　·　c = 299,792.458 km/s";note="Light-years measure distance. Planetary separations change as planets orbit. At cosmological distances, space expands while light travels, so today’s distance divided by c does not generally give lookback time.";
 art=readout("Earth–Moon gaps",fmt(d/384400))+readout("Earth–Sun gaps",fmt(d/AU))+readout("One way",duration(d/299792.458));
 }
 if(k===1){
 let i=idx("atlasPick"),o=group[i];title=o.name;value=o.distanceText;copy=["Our Sun is inside the Milky Way. Spiral arms trace regions rich in young stars and gas.","The inclined spiral has a bright central bulge. Its light shows us a view from roughly 2.5 million years ago.","A smaller spiral with bright regions of newborn stars, including NGC 604.","A nearby irregular satellite. The light from SN 1987A crossed intergalactic space before reaching Earth."][i];
 formula="Distance modulus　m − M = 5 log₁₀(d / 10 pc)";note="Astronomers compare a calibrated star’s intrinsic brightness with its observed brightness, correcting for dust. Here m and M are apparent and absolute magnitudes. Distances projects the 3D positions onto your screen. It uses J2000 right ascension and declination with rounded heliocentric distances. Overview compresses radial distances for legibility. Disk orientations are illustrative. Gravity can hold nearby systems together despite cosmic expansion.";
 art=readout("Approx. disk span",diam[i].toLocaleString("en")+" ly")+readout("Relative to Milky Way",fmt(diam[i]/diam[0])+"×")+readout("Structure",["Barred spiral","Spiral","Spiral","Irregular"][i])+readout("Estimated stars",["Hundreds of billions","About 1 trillion","About 40 billion","Billions"][i])+readout("Look for",["Sagittarius A*","Central black hole","NGC 604","SN 1987A"][i]);
 }
 if(k===2&&labState.model){
 let m=labState.model,s=m.sample(labState.days),mu=m.circular**2*m.launch,kin=.5*s.speed**2,pot=-mu/s.distance;
 title=m.parabolic?"The escape threshold":m.escape?"An open path":m.eccentricity<1e-10?"Constant speed, changing direction":"Why the speed changes";value=fmt(s.gravity)+" m/s²";copy="At this distance the star changes the body’s velocity by about "+fmt(s.gravity)+" metres per second each second. "+(m.parabolic?"Zero total energy gives a parabolic path.":m.eccentricity<1e-10?"Gravity acts perpendicular to the velocity. It turns the motion while the speed stays constant.":m.escape?"The body can escape because its total energy is positive.":"As it falls inward it speeds up, sweeping out equal areas in equal times. The nearest point is periapsis and the farthest is apoapsis.");
 formula="E/m = v²/2 − GM/r　·　T² ∝ a³";note="For a fixed central mass, a bound orbit’s period T depends on its semimajor axis a. With no outside torque angular momentum is conserved. Circular speed is √(GM/r), and escape speed is √2 times that.";
 let sample=f=>m.sample(f*m.duration);
 graph=plot(f=>sample(f).speed**2/2,"Launch → end of plotted path","Energy per kg · km²/s²",Math.min(1,labState.days/m.duration),f=>-mu/sample(f).distance)+'<small>Kinetic '+fmt(kin)+' · potential '+fmt(pot)+' · blue marker on kinetic energy · gold potential · total '+fmt(m.parabolic?0:kin+pot)+' km²/s²</small>';
 art=readout("Eccentricity",fmt(m.eccentricity))+readout("Circular launch",fmt(m.circular)+" km/s");
 }
 if(k===3){
 let i=idx("stScene");[title,copy,formula]=chapters[i];value=[n("countD")+" spatial dimensions",$("solarDeflection").textContent,$("spacetimeReadout").textContent,$("solarDeflection").textContent,$("solarDailyLag").textContent+" per day",$("spacetimeReadout").textContent,$("spacetimeReadout").textContent,"Illustrative strain","Geometric analogy",$("spacetimeReadout").textContent][i];
 note="The plotted scene isolates one effect at a time. For solar experiments M is the star’s mass, r is distance from its centre and c is light speed.";
 if([1,4].includes(i)){
 const loss=parseFloat($("solarDailyLag").textContent)||0;
 graph=plot(f=>f*loss*365.25,"One day → one year","Accumulated clock lag · ms",1)+'<small>Magnified difference · '+fmt(loss)+' ms per day, '+fmt(loss*.36525)+' seconds in a year. Drag either clock vertically to change its distance.</small>'
 }
 if(i===3)graph=plot(f=>1.751*n("spacetimeInput")/(1+7*f),"1 → 8 solar radii","Deflection · arcseconds",(n("solarRayPass")-1)/7)+"<small>Drag the gold ray vertically to change its closest approach.</small>";
 }
 if(k===4){
 let i=n("lifePhase")-1,b=idx("birthMass");title=stellarName(i,b);value=b?"≈ 15 solar masses initially":"≈ 1 solar mass initially";copy=stellarText(i,b);formula="L = 4πR²σT⁴";note="Luminosity L depends on surface temperature T and radius R. Larger initial mass generally shortens the lifetime. Binary interactions, composition and mass loss affect the remnant. The two tracks are illustrative.";
 graph=hrChart(i,b);
 art=readout("Main sequence lifetime",b?"Order of 10 million years":"About 10 billion years")+readout("Main sequence fuel","Hydrogen → helium");
 }
 if(k===5){
 let fall=holeView.mode==="fall",a=fall?fallSample(freeFall.position).radius:holeView.distance;
 title=fall?"Two views of one fall":"Shadow or horizon?";value=fmt(a)+" horizon radii";copy=fall?$("fallLocal").textContent+" From far away, "+$("fallDistant")?.textContent?.replace(/^./,c=>c.toLowerCase()):"The bright disk is hot gas. The dark patch is a shadow enlarged by light bending. The event horizon is the boundary beyond which light cannot escape.";
 formula="Rₛ = 2GM/c²　·　Δg ≈ 2GMℓ/r³";note="A spherical nonspinning model. At equal r/Rₛ, tidal acceleration across the same body scales as 1/M². The interior sky is illustrative. Classical predictions near the singularity are incomplete.";
 art=readout("At the horizon · 2 m span","Tidal acceleration")+readout("4 million Suns","≈ 0.00013 g")+readout("10 Suns","≈ 21 million g")+"<p>A smaller hole can tear a traveller apart before crossing. A supermassive one can allow crossing first. The threshold depends on the body.</p>";
 }
 if(k===6){
 let i=n("ageStep")-1;title=eras[i][1];value=eras[i][0];copy=eras[i][2];formula="1 + z = 1/a　·　a today = 1";note="As space expands, wavelengths stretch and freely travelling thermal radiation cools. Matter density falls as 1/a³. Cosmic microwave maps and galaxy surveys constrain this model. Inflation is proposed, and the future depends on how dark energy evolves.";
 graph=pane.i===1?plot(f=>.1+.9*f,"Scale factor 0.1 → 1 today","Separation of two unbound galaxies",1)+'<small>Same pair, expanding space · horizontal axis is scale, not elapsed time.</small>':"";
 art="<p>Why is the observable universe about 92 billion light-years across at age 13.8 billion years? Space expanded while the earliest signals travelled. The matter that sent them is much farther away today. The entire universe may extend beyond what we can see.</p>"+readout("Approximate energy budget","5% ordinary matter")+readout("Dark components","27% matter · 68% energy");
 }
 if(k===7){let info=physicsInfo();[title,value,copy,formula,note,graph]=info}
 if(k===3&&[1,2,3,4].includes(idx("stScene")))note+=" Both solar clocks are stationary. The model excludes orbital motion and Earth’s own gravity. The light path and grid depth are exaggerated.";
 if(k===5)note+=" The two panels compare an illustrative moving viewpoint with an external reference. Signals reaching a distant observer are delayed and redshifted.";
 if(pane.chart.isConnected)html(pane.chart,graph);
 html(pane.lesson,`<div class="kicker">What you’re seeing</div><h2>${title}</h2><div class="leadValue">${value}</div><p>${copy}</p>${art}<div class="kicker">Try this</div><p>${tips[k][1]}</p>`);
 if(k===5&&holeView.mode==="fall"&&$("seeStrain").checked){let [a,b]=tideShape(fallSample(freeFall.position).radius);title="Why the cloud stretches";value=fmt(a)+"× longer · "+fmt(b)+"× as wide";copy="The leading particles fall toward the centre faster than the trailing ones. Side by side, particles converge. The shape accumulates over the whole fall. The instantaneous acceleration across two metres is a separate measurement.";art="<p>The cloud begins as a sphere at four horizon radii. Its particles start at rest relative to one another, with no forces holding them together. A solid object would resist deformation.</p>"+art}
 if(k===5)note+=" The particle cloud starts at four horizon radii with zero relative velocity in the infalling frame. Each particle follows gravity independently. The dashed outline is the initial unit sphere. This is geodesic deviation, not tissue strain. For u = r/(4Rₛ), radial length scales as (u² + 4/√u)/5 and both widths as 2√u − u." ;
 if(k===4)note+=" Playback uses equal chapter intervals, not equal physical times. The massive track depicts a neutron star as one possible outcome.";
 let ref=k===7?studies[[2,4,1,3,3,2,3,6,2,5,4][idx("studioKind")]]:k===0?studies[0]:references[k];html(pane.science,`<div class="kicker">Behind the scene</div><h2>${title}</h2><div class="eq">${formula}</div><p>${note}</p>${k===1?skyFacts(idx("atlasPick"))+'<a target="_blank" rel="noopener" href="https://arxiv.org/pdf/1204.1562">McConnachie · Local Group catalogue ↗</a>':k===5?'<a target="_blank" rel="noopener" href="https://arxiv.org/pdf/1602.07232">Tidal equations · uncharged limit ↗</a>':""}<a href="${ref[1]}" target="_blank" rel="noopener">${ref[0]} ↗</a>`)
}

const diam=[100000,200000,60000,14000];
function stellarName(i,b){return ["Molecular cloud","Protostar","Main sequence",b?"Red supergiant":"Red giant",b?"Core-collapse supernova":"Planetary nebula",b?"Compact remnant":"White dwarf"][i]}
function stellarText(i,b){return [tracks[0][1],"Gas falling inward heats the centre. Sustained hydrogen fusion has yet to begin.",b?"Hydrogen fuses rapidly in the hot core. The intense luminosity drains a large fuel supply in just millions of years.":tracks[1][1],b?"Shells of increasingly heavy nuclei develop. An iron-rich core can no longer power the star by fusion.":tracks[2][1],b?"The core collapses. A shock can blast enriched material into space.":"The star loses its outer envelope. Ultraviolet light from the exposed core makes this gas glow.",b?"A neutron star may remain. Sufficient fallback can instead produce a black hole.":"A dense carbon–oxygen core slowly cools. Electron degeneracy pressure resists gravity."][i]}
function hrChart(i,b){
 if(i<2||i>3)return '<small>'+["Cold molecular gas","Heating by contraction","","","Expanding ejecta","Cooling remnant"][i]+' · no single representative stellar photosphere plotted</small>';
 let T=i===2?(b?30000:5800):3500,L=i===2?(b?30000:1):(b?80000:1000),radius=Math.sqrt(L)*(5772/T)**2;
 return `<svg viewBox="0 0 300 150" role="img" aria-label="Illustrative Hertzsprung–Russell diagram"><path d="M20 18V122H285" fill="none" stroke="#618197"/><path d="M36 33L264 118" stroke="#7498ff55" stroke-width="13"/><g fill="#b7cce4" font-size="11"><text x="24" y="15">Brighter ↑</text><text x="27" y="140">Hotter</text><text x="236" y="140">Cooler</text><text x="95" y="102">Main sequence</text><text x="183" y="17">Giants</text></g><circle cx="${25+249*Math.log(40000/T)/Math.log(40000/2500)}" cy="${20+100*(5-Math.log10(L))/8}" r="6" fill="var(--tone)"/></svg><small>Illustrative H–R diagram · logarithmic axes</small>`+readout("Surface",T.toLocaleString("en")+" K")+readout("Luminosity",L.toLocaleString("en")+" Suns")+readout("Radius",fmt(radius)+" solar radii")
}
eras.splice(1,0,["Earliest fraction of a second","Inflation?","A proposed rapid expansion could stretch microscopic fluctuations to cosmic scales. The mechanism is unknown."],["First second","Particle soup","Cooling quarks bind into protons and neutrons. Matter and antimatter largely annihilate."]);
eras.splice(5,0,["Before the first stars","Dark ages","Neutral gas fills space. Gravity slowly draws it into denser regions. The background radiation shifts to longer wavelengths."]);
eras.splice(8,0,["Over billions of years","The cosmic web","Matter gathers along filaments around growing voids. Galaxy groups form at intersections."]);
// Both timelines use the same evolving projections. Distances and time are illustrative.
const historyAssets=new Map();
function historyTexture(id){
 if(historyAssets.has(id))return historyAssets.get(id);
 const c=document.createElement('canvas'),g=c.getContext('2d'),rng=random(304+id);
 const n=c.width=c.height=id===0?512:384;
 if(!id){
  const img=g.createImageData(n,n),a=img.data;
  const noise=Float32Array.from({length:65536},()=>rng()-.5);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   let f=0;
   for(let k=2;k<=256;k*=2){
    let X=i*k/n,Y=j*k/n,x=X|0,y=Y|0,u=smooth24(X-x),v=smooth24(Y-y);
    let l=x+256*y;
    f+=((noise[l]*(1-u)+noise[(l+1)&65535]*u)*(1-v)+(noise[(l+256)&65535]*(1-u)+noise[(l+257)&65535]*u)*v)*Math.pow(k,-.27)
   }
   let l=4*(j*n+i);a[l]=a[l+1]=a[l+2]=130+f*235;a[l+3]=255
  }
  g.putImageData(img,0,0)
 }else{
  const glow=g.createRadialGradient(192,192,0,192,192,192);
  glow.addColorStop(0,'#fffde2');glow.addColorStop(.08,'#ffbf88b0');glow.addColorStop(.4,'#7ba0ff28');glow.addColorStop(1,'#10204800');
  g.fillStyle=glow;g.fillRect(0,0,n,n);
  for(let j=0;j<15000;j++){
   let r=173*rng()**1.5,a=j%3*TAU/3+r*.035+(rng()+rng()-1)*.88+(j%4?0:rng()*6);
   g.fillStyle=r<38?'#ffdfa6':j%6?'#99bdff':'#ffcbea';g.globalAlpha=.09+rng()*.67;
   g.fillRect(192+Math.cos(a)*r,192+Math.sin(a)*r,1.3,1.3)
  }
 }
 historyAssets.set(id,c);return c
}
function historyScene(j,x,y,r,u,v,w,h,t){
 const rng=random(231),span=Math.max(w,h),a=u*.6;
 ctx.save();ctx.fillStyle='#020610';ctx.fillRect(0,0,w,h);
 if(j<=6){
  ctx.save();ctx.translate(x,y);ctx.rotate(a*.21);
  let d=span*(1.75+.16*Math.sin(t*.14));
  ctx.drawImage(historyTexture(0),-d*.5,-d*.5,d,d);
  ctx.globalCompositeOperation='overlay';ctx.rotate(.74-a*.4);
  ctx.drawImage(historyTexture(0),-d*.65,-d*.65,d*1.3,d*1.3);
  ctx.globalCompositeOperation='source-over';
  ctx.fillStyle=['','#f76310bc','#91312da8','#701a39ae','#91332eb2','#223d6e91','#020717f5'][j];ctx.fillRect(-d,-d,2*d,2*d);
  ctx.restore();
  if(j<=4){
   ctx.globalCompositeOperation='lighter';
   for(let i=0;i<520;i++){
    const z=(rng()+t*(j===2?.22:.033))%1,angle=rng()*TAU+a,dist=(.1+z*z)*span*r/Math.min(w,h)*2.6;
    const X=x+Math.cos(angle)*dist,Y=y+Math.sin(angle)*dist,fade=Math.sin(z*Math.PI);
    solarGlow(X,Y,(9+rng()*39)*z,j===3&&i%2?'#427fea':'#ff9f47',.42*fade);
    if(j>2&&i%4===0){
     ctx.globalAlpha=fade;mark(X,Y,3*z,'#ffe3b0');
     if(j===4){mark(X+4*z,Y,3*z,'#73c9ff');mark(X+2*z,Y+4*z,3*z,'#ffdead')}
    }
   }
  }
  ctx.restore();return
 }
 const co=Math.cos(a),si=Math.sin(a),cp=Math.cos(v),sp=Math.sin(v);
 const project=(X,Y,Z)=>{
  const z=Z*co+X*si,m=1/(1+.35*(z*cp-Y*sp));
  return [x+(X*co-Z*si)*r*m,y+(Y*cp+z*sp)*r*m,m]
 };
 ctx.globalCompositeOperation='lighter';
 for(let i=0;i<1550;i++){
  let [X,Y,m]=project((rng()-.5)*6,(rng()-.5)*3.7,rng()*2-1);
  let s=.36+rng()**9*1.25;
  ctx.globalAlpha=(.12+rng()*.67)*(j===12?.25:1);
  ctx.fillStyle=i%3?'#a2caff':'#fff1d6';ctx.fillRect(X,Y,m*s,m*s);
  if(i%49===0&&j!==12){solarGlow(X,Y,m*7,'#89bfff',.26);solarGlow(X,Y,m*1.5,'#ffffff',.95)}
 }
 ctx.restore();
 ctx.save();
 if(j===7||j===9||j===11){
  if(j===9)web(x,y,r*1.34,u,v,900);
  else {
   ctx.globalCompositeOperation='lighter';
   for(let i=0;i<62;i++){
    let [X,Y,m]=project((rng()-.5)*4,(rng()-.5)*2.6,rng()*2-1);
    solarGlow(X,Y,r*.44*m,i%2?'#324d92':'#832853',.16);
    if(j===7){solarGlow(X,Y,23*m,'#769aff',.36);solarGlow(X,Y,4*m,'#f2ffff',1)}
   }
  }
 }
 if(j===10){
  let cx=x-r*.35;
  for(let i=1;i<=4;i++){
   let angle=i*1.53+t*.45/i+u,d=r*(.4+i*.24);
   ctx.beginPath();ctx.ellipse(cx,y,d,d*.35,0,0,TAU);ctx.strokeStyle='#a5cfff44';ctx.stroke();
   globe(['','Mercury','Venus','Earth','Mars'][i],cx+d*Math.cos(angle),y+d*.35*Math.sin(angle),r*.057,.04,v,'history'+i)
  }
  solarSurface(cx,y,r*.32,u,v,0,0)
 }else if(j===8||j===11||j===12){
  ctx.globalAlpha=1;
  const disk=historyTexture(1);
  for(let i=j===12?0:32;i>=0;i--){
   let [X,Y,m]=i?project((rng()-.5)*5,(rng()-.5)*3,rng()*2-1):[x,y,1];
   const size=i?r*(.035+.12*rng())*m:r*(j===8?.86:j===11?.78:.50);
   ctx.save();ctx.translate(X,Y);ctx.rotate(i?rng()*TAU:-.38);
   ctx.scale(1,.12+.8*Math.abs(Math.cos(v+(i?rng()*2:.98))));
   ctx.rotate(-u*(i?.45:1));ctx.drawImage(disk,-size,-size,2*size,2*size);ctx.restore()
  }
 }
 ctx.restore()
}
window.drawGuideEra=(canvas,stage,time)=>{
 const previous=ctx;
 try{
  ctx=canvas.getContext('2d');
  const w=canvas.width,h=canvas.height;
  historyScene([1,4,5,7,8,10,11,12][stage],w/2,h/2,h*.51,time*.085,.1,w,h,time)
 }finally{ctx=previous}
};

function physicsInfo(){
 let j=idx("studioKind"),T=n("dk"),R=n("dr"),M=n("dm"),V=n("dv"),peak=2897772/T;
 if(j===0)return ["A fall near the surface",fmt(9.82*M/R**2)+" m/s²","After one second in vacuum, a released object has fallen about "+fmt(4.91*M/R**2)+" metres. At fixed mass, doubling radius quarters the acceleration.","g = GM/R²","Spherical body. Near the surface, distance fallen is approximately gt²/2 when released from rest.",plot(x=>9.82*M/(.5+x*1.5)**2,"Radius · 0.5 → 2 Earths","Surface gravity · m/s²",(R-.5)/1.5)];
 if(j===1)return ["Where does emission peak?",Math.round(peak)+" nm","The peak is "+(peak<380?"in the ultraviolet":peak>730?"in the infrared":"in the visible band")+". A star emits many colours together. Its peak alone does not determine its perceived colour.","λ peak ≈ 2,898,000 nm K / T","Ideal blackbody intensity per unit wavelength, normalised to its peak. Temperature is measured in kelvin.",plot(x=>{let l=100+x*1400;return (peak/l)**5*Math.expm1(4.965)/Math.expm1(14387769/(l*T))},"Wavelength · 100 → 1,500 nm","Relative intensity",(peak-100)/1400)];
 if(j===2){let visible=x=>160/Math.sqrt(1+9*x);return ["What keeps stars moving?",fmt(Math.hypot(visible(1),V))+" km/s","Halo speed describes the contribution of an unseen mass component to circular speed. Compare with the luminous matter alone.","v² = vvisible² + vhalo²","Simplified outer disk, from one to ten reference radii. The halo contributes a constant speed term.",plot(x=>Math.hypot(visible(x),V),"Radius · 1 → 10 relative units","Circular speed · km/s",1,visible)+"<small>Mint · combined model　Gold · visible mass</small>"]}
 return extraInfo(j-3)
}

const extras=[
["Doppler shift","Velocity · fraction of c",-.8,.8,.01,.1,x=>500*Math.sqrt((1+x)/(1-x)),"nm","A 500 nm line shifts red as a source recedes. Negative speeds mean approach.","λ observed / λ emitted = √((1+β)/(1−β))","Radial motion in flat spacetime. β is velocity divided by light speed."],
["Gravitational redshift","Emission radius · Rₛ",1.1,10,.1,2,x=>500/Math.sqrt(1-1/x),"nm","Light climbing away from a compact object reaches a distant observer with a longer wavelength.","λ∞ = λ local / √(1−Rₛ/r)","A static emitter sends a 500 nm line outside a nonspinning hole."],
["Escape speed","Radius · Earth radii",.5,4,.1,1,x=>11.19/Math.sqrt(x),"km/s","Launch faster than this threshold and the object can coast away without further thrust.","v = √(2GM/R)","One Earth mass. Ignores air and spin."],
["Time dilation","Speed · fraction of c",0,.99,.01,.8,x=>60*Math.sqrt(1-x*x),"s","Compare a moving clock with 60 seconds on the laboratory clock.","τ = t √(1−β²)","Constant relative speed, ignoring gravity."],
["Radioactive decay","Elapsed half-lives",0,8,.1,2,x=>100*2**(-x),"%","Each half-life leaves half the previous population on average. The dots represent the expected surviving fraction.","N/N₀ = 2⁻ˣ","A statistical average for independent decays. Individual decay times are unpredictable."],
["Orbital resonance","Outer / inner period",1.1,4,.1,2,x=>x**(2/3),"× radius","At 2 to 1 the inner body makes two circuits while the outer makes one.","a₂/a₁ = (P₂/P₁)²ᐟ³","Keplerian period comparison. A simple ratio alone does not establish dynamical resonance."],
["Cosmic expansion","Scale relative to today",.05,1,.01,.5,x=>1/x-1,"redshift","As space expands, wavelengths stretch. A scale of 0.5 doubles the wavelength by today.","z = 1/a − 1","Ideal cosmic expansion without local velocities."],
["Stellar luminosity","Temperature · kelvin",3000,15000,100,5800,x=>(x/5772)**4,"Suns","Double the temperature at fixed radius and total emitted power increases sixteenfold.","L = 4πR²σT⁴","One solar radius at a uniform effective temperature."]];
const more=document.createElement("div");more.innerHTML='<details><summary>More experiments · 8</summary><div class="chapterIndex"></div></details><div id="extraSlider"></div>';
q(".studioKind",pages[7]).after(more);
extras.forEach((row,i)=>{
 $("studioKind").add(new Option(row[0],row[0]));let b=document.createElement("button");b.textContent=row[0];q(".chapterIndex",more).append(b);
 b.onclick=()=>{$("studioKind").selectedIndex=3+i;$("extraSlider").innerHTML=slider(row[1],"extraX",...row.slice(2,6));q("details",more).open=false;details()}
});
function extraInfo(i){let [name,label,lo,hi,step,start,f,unit,copy,formula,note]=extras[i],v=n("extraX");return [name,fmt(f(v))+" "+unit,copy,formula,note,plot(t=>f(lo+(hi-lo)*t),lo+" → "+hi,name+" · "+unit,(v-lo)/(hi-lo))]}
function extraArt(i,x,y,r,u,t){
 let v=n("extraX"),f=extras[i][6](v);
 if(i===4){for(let a=0;a<100;a++)mark(x+((a%10)-4.5)*r*.16,y+(Math.floor(a/10)-4.5)*r*.16,r*.046,a<Math.round(f)?"#89ffe3":"#344157")}
 else if(i===5){globe("Sun",x,y,.16*r,u,0,"resStar",true);for(let j of [0,1]){let a=j?t/v:t,d=r*.43*(j?f:1);ctx.beginPath();ctx.ellipse(x,y,d,d*.62,0,0,TAU);ctx.strokeStyle="#ffffff77";ctx.stroke();globe(j?"Mars":"Earth",x+d*Math.cos(a),y+d*.62*Math.sin(a),r*.07,u,0,"res"+j)}}
 else if(i===6){for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)halo(x+r*a*v*.36,y+r*b*v*.31,10,"#ffda9f",.9)}
 else if(i===3){for(let j of [0,1]){let X=x+(j?1:-1)*r*.6;ctx.strokeStyle="#87dfff";ctx.beginPath();ctx.arc(X,y,.39*r,0,TAU);ctx.stroke();let a=t*(j?f/60:1);path([[X,y],[X+r*.3*Math.sin(a),y-r*.3*Math.cos(a)]],"white",2);legend((j?fmt(f):60)+" s",X,y+.58*r)}}
 else if(i===2){globe("Earth",x,y,r*.35*Math.sqrt(v),u,0,"esc");path([[x,y-r*.36*Math.sqrt(v)],[x,y-r*1.04]],"#ffeeac",2);mark(x,y-r*1.04,4,"white")}
 else if(i===7){globe("Sun",x,y,r*.52,u,0,"lum",true);halo(x,y,r*1.4,v>7000?"#bde1ff":"#ff9444",Math.min(.87,Math.sqrt(f)*.38))}
 else{let pts=[];for(let a=0;a<=200;a++)pts.push([x+r*2*(a/200-.5),y+Math.sin(a*.22*500/f-t*2)*r*.15]);path(pts,f>500?"#ff9f76":"#79c9ff",2);legend("Observed wavelength",x,y+r*.5)}
}
function connectSolar(){
 let c=$("spacetimePlot"),grab;
 c.addEventListener("pointerdown",e=>{
 if(![1,2,3,4].includes(idx("stScene")))return;
 let r=c.getBoundingClientRect(),X=(e.clientX-r.left)*520/r.width,Y=(e.clientY-r.top)*310/r.height;
 let closest=Object.entries(c.handles||{}).map(([id,[x,y]])=>[id,Math.hypot(X-x,Y-y)]).sort((a,b)=>a[1]-b[1])[0];
 if(!closest||closest[1]>24)return;
 let input=$(closest[0]);grab={input,start:e.clientY,val:+input.value,id:e.pointerId};c.setPointerCapture(e.pointerId);e.stopImmediatePropagation()
 },true);
 c.addEventListener("pointermove",e=>{if(grab&&grab.id===e.pointerId){e.stopImmediatePropagation();let {input,start,val}=grab;sliderChange(input.id,val+(start-e.clientY)*(input.max-input.min)/170)}},true);
 c.addEventListener("lostpointercapture",()=>grab=null)
}
connectSolar();
all(".stScene .pick").forEach((b,i)=>b.dataset.symbol=["◇","⌗","◎","↝","◷","⇄","△","∿","∞","◉"][i]);
function indexStrip(id,items){
 const row=document.createElement("div");row.className="chapterIndex";row.dataset.track=id;$(id).parentNode.after(row);
 items.forEach((s,i)=>{let b=document.createElement("button");b.textContent=s;b.onclick=()=>{tour=0;if(id==="lifePhase")driftTo(i+1);else sliderChange(id,i+1)};row.append(b)});
 picks.push(()=>all("button",row).forEach((b,i)=>{let active=n(id)===i+1;b.setAttribute("aria-pressed",String(active));if(active&&row.clientWidth&&row.dataset.position!==String(i)){
   row.dataset.position=String(i);
   if(row.scrollWidth>row.clientWidth)row.scrollTo({left:row.scrollLeft+b.getBoundingClientRect().left-row.getBoundingClientRect().left-(row.clientWidth-b.offsetWidth)/2,behavior:reduced.matches?"instant":"smooth"})
 }}))
}
indexStrip("lifePhase",["Cloud","Protostar","Fusion","Giant","Ejection","Remnant"]);
indexStrip("ageStep",["Hot origin","Inflation?","Particles","Nuclei","First light","Dark ages","Stars","Galaxies","Web","Sun","Today","Future?"]);

function sizeCompare(x,y,w,h,j,u){
 let i=j||1,m=Math.min(w*.185,h*.29),z=Math.max(diam[i],diam[0]);
 for(let a of [0,i]){
 let X=x+(a?1:-1)*w*.23;
 if(a===3)irregular(X,y,m*diam[a]/z,u,.2);else disk(X,y,m*diam[a]/z,u,.2,a,false);legend(group[a].name,X,y+m+17);legend(diam[a].toLocaleString("en")+" ly",X,y+m+37,"#b8c9ed")
 }
 hud("Approximate spans · boundaries vary")
}
function cutaway(x,y,r,stage,b,R){
 if(stage<3||stage>4){legend(stage<3?"Contracting gas · no sustained fusion":"Fusion has ended in the core",x,y+r*.73);return}
 ctx.save();ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,R,-Math.PI/2,Math.PI/2);ctx.clip();
 for(let [d,col] of [[1,"#842916"],[.75,"#e65c16"],[.47,"#ffc549"],[.22,"#ffffdc"]])mark(x,y,R*d,col);
 ctx.restore();let label=stage===3?"Hydrogen fusion":b?"Iron-rich core":"Contracting core";
 path([[x+8,y],[x+R*.52,y+R*.5],[x+R*.52,y+R*.87]],"white");
 legend(label,x,y+R*.96);legend("Section · layers enlarged",x,y-R*.83)
}

let previousArt=null,changeTime=0;
function transitionToScene(){
 if(![4,6].includes(k)||reduced.matches)return;
 let c=q("canvas",pages[k]);if(!c.width)return;
 previousArt=document.createElement("canvas");previousArt.width=c.width;previousArt.height=c.height;previousArt.getContext("2d").drawImage(c,0,0);changeTime=performance.now()
}
function overlayLab(w,h,r,x,y,time){
 if(previousArt&&(k===6||k===4)){let f=Math.min(1,(time-changeTime)/(k===6?1150:720));ctx.save();ctx.globalAlpha=1-smooth24(f);ctx.drawImage(previousArt,0,0,w,h);ctx.restore();if(f>=1)previousArt=null}
 if(h<215&&!(k===5&&holeView.mode==="fall"&&$("seeStrain").checked))return;
 if(k===0){
 let [name,d]=ranges[idx("endPoint")],p=depart===null?0:Math.min(1,(time-depart)/(idx("endPoint")?6000:1282));
 if(p>0){path([[w*.1,h-52],[w*.9,h-52]],"#49617a",2);path([[w*.1,h-52],[w*(.1+.8*p),h-52]],"#8ee5ff",2);mark(w*(.1+.8*p),h-52,4,"white")}
 if($("chase").checked&&p===1)legend("Arrival close-up · enlarged",x,75)
 }
 if(k===5){
 let falling=holeView.mode==="fall";
 if(falling&&$("seeStrain").checked){tideMesh(w,h,x,y,fallSample(freeFall.position).radius,states[5]);return}
 if(falling&&$("pairView").checked){
 const dist=fallSample(freeFall.position).radius;
 ctx.fillStyle="#02050dbd";ctx.fillRect(0,0,w,h);
 for(let i=0;i<2;i++){
 const X=w*(i?.75:.25),R=Math.min(w*.133,h*.2);
 ctx.save();ctx.beginPath();ctx.rect(i?w/2:0,0,w/2,h);ctx.clip();
 shadow(X,y,R*2.15,states[5].yaw,.39,i?12:dist,!i,states[5].clock);
 if(i){let p=Math.min(1,freeFall.position/440);halo(X+R*.32,y-R*.43,17,"#ff6944",1-p*.93);mark(X+R*.32,y-R*.43,Math.max(1,4-p*3),"#ff9772")}
 ctx.restore();
 legend(i?"Distant observer":"Falling observer",X,73);legend(i?"Earlier signals":$("fallClock").textContent,X,h-61,i?"#ffb283":"#a9eeff")
 }
 path([[x,60],[x,h-54]],"#ffffff55")
 }else if(!falling&&$("holeDiagram").checked){
 const R=Math.min(w,h)*.115;
 ctx.fillStyle="#030b16e8";ctx.fillRect(0,0,w,h);
 mark(x,y,R,"black");
 for(let [s,col] of [[2.598,"#c3a4ff"],[1.5,"#ffc882"],[1,"#7ddbf7"]]){
 ctx.strokeStyle=col;ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(x,y,R*s,0,TAU);ctx.stroke()
 }
 legend("Horizon",x,y+4,"#7ddbf7");legend("Photon sphere",x,y-R*1.5-7,"#ffc882");legend("Shadow radius at infinity",x,y+R*2.598+17,"#c3a4ff");legend("Cross-section · apparent vs physical",x,64)
 }
 }
 if(k===6&&n("ageStep")===11&&$("expandView").checked){
 ctx.fillStyle="#030816da";ctx.fillRect(0,0,w,h);
 let a=.15+.85*(states[6].clock%10)/10;
 for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){let X=x+i*w*.145*a,Y=y+j*h*.15*a;halo(X,Y,12,"#bddafe",.76);mark(X,Y,1.5,"white")}
 path([[x,y],[x+w*.435*a,y]],"#ffc480",2);mark(x+w*.435*a,y,4,"#ffc480");legend("Scale "+a.toFixed(2)+" · same galaxy pair",x,72)
 }
}
$("fallPanel").insertAdjacentHTML("afterbegin",addToggle("pairView","Compare observers · illustrated"));
q(".lensInfographic",lensing).insertAdjacentHTML("beforebegin",addToggle("holeDiagram","Show horizon cross-section"));
$("eraStory").insertAdjacentHTML("beforebegin",addToggle("expandView","Animate expanding distances"));
$("ageStep").oninput=()=>{if(!autoStep){tour=0;historyElapsed=0;historyStarted=true}};
let autoStep=false;
function tidy(){
 $("expandView").parentNode.hidden=n("ageStep")!==11;
 q('[data-act="rewind"]').textContent=tour?"Pause timeline":!historyStarted||n("ageStep")===12?"Play from the beginning":"Resume timeline";
 if(k===1&&$("sizePair").checked)q('[data-act="approach"]').textContent="Return to map";
}
function stageLine(){return idx("birthMass")?"Massive · possible neutron star or black hole":"Sun-like · white dwarf"}
function pulseInfo(){
 const e=$("tripStatus");if(!depart)e.textContent=idx("endPoint")?"Six seconds of playback · compressed time":"Real-time flight · mean lunar distance"
}

function irregular(x,y,R,u,v){
 const rand=random(6382);ctx.save();ctx.globalAlpha=Math.min(1,R/65);ctx.translate(x,y);ctx.rotate(-.37);ctx.globalCompositeOperation="lighter";
 for(let i=0;i<72;i++){
 let a=rand()*TAU,d=rand()**.6,dx=R*d*Math.cos(a),dy=R*d*Math.sin(a)*.55,dz=(rand()-.5)*R*.42;
 let X=dx*Math.cos(u)+dz*Math.sin(u),Y=dy*Math.cos(v)+dx*Math.sin(u)*Math.sin(v);
 halo(X,Y,R*(.18+rand()*.32),i%7===0?"#ff7285":"#82afff",.095);
 for(let j=0;j<Math.min(28,4+R*.16);j++){ctx.fillStyle=j%4===0?"#ffe4bba8":"#afcbff90";let s=.45+rand()*.7;ctx.fillRect(X+(rand()-.5)*R*.31,Y+(rand()-.5)*R*.24,s,s)}
 }ctx.restore()
}
function mapGuides(x,y,w,h,mode){
 if(mode!==1)return;
 let R=Math.min(w*.37,h*.54);
 ctx.save();ctx.lineWidth=1;ctx.strokeStyle="#a7bcd444";ctx.setLineDash([3,6]);
 for(let m of [1,2]){ctx.beginPath();ctx.arc(x,y,R*m/2.73,0,TAU);ctx.stroke()}
 ctx.restore();legend("Rings · 1 and 2 million light-years",x,72);
}
const keyFacts=[
 ["Earth–Moon","A reply travels twice the distance. Light needs about 1.28 seconds for one lunar crossing."],
 ["Distances","Ring spacing is one million light-years. The rings lie in the reference plane. Markers are enlarged and depth is projected."],
 ["Velocity and gravity","The blue arrow follows the motion. Gravity points inward, continuously turning that motion."],
 ["Closer to the Sun","A grazing ray is deflected most. Compare the gold curve with the straight dashed reference."],
 ["Inside a star","Fusion releases energy in the core. Heat escapes through outer layers before light reaches space."],
 ["Shadow and horizon","The apparent shadow and the physical horizon have different radii. The diagram uses a distant observer."],
 ["Stretching space","The gold line joins the same two galaxies as the distance between them grows."],
 ["Stellar colour","The white dot marks the peak when it falls inside the visible band. A star emits a broad range of colours."]
];
const teach=["Send light to the Moon","Show distance rings","Trace the forces","Trace starlight","Reveal the fusion core","Locate the horizon","Watch space expand","Find the spectrum peak"];
for(const panel of panels){
 let j=panel.j;
 const tool=document.createElement("div");tool.className="guided";
 tool.innerHTML=`<button>${teach[j]} ↗</button><p class="guidedHint">${keyFacts[j][1]}</p>`;
 panel.d.append(tool);
 tool.firstChild.onclick=()=>{
 if(j===0){$("endPoint").selectedIndex=0;$("chase").checked=false;$("distanceView").selectedIndex=0;depart=null}
 if(j===1){mapSource=1;$("sizePair").checked=false;$("atlasScale").selectedIndex=1;flightStart=0}
 if(j===2){$("labVectors").checked=true;$("labVectors").dispatchEvent(new Event("input",{bubbles:true}));$("labVectors").dispatchEvent(new Event("change",{bubbles:true}))}
 if(j===3){jumpTo(3,"lensing");sliderChange("solarRayPass",1);return}
 if(j===4){$("coreView").checked=true;sliderChange("lifePhase",3)}
 if(j===5){let b=all("button",lensing).find(b=>b.textContent.trim()==="Lensed sky");b?.click();$("holeDiagram").checked=true}
 if(j===6){tour=0;sliderChange("ageStep",11);$("expandView").checked=true;states[6].run=true;states[6].clock=0;q('[data-act="spin"]',pages[k]).textContent="Pause rotation"}
 if(j===7){$("studioKind").selectedIndex=1;sliderChange("dk",5800)}
 details();study(panel,0);
 if(j===0){q('[data-act="send"]',pages[0]).click()}
 }
}


function addScaleInset(w,h,x,y){
 if(h<290||w<300)return;
 const X=w-68,Y=h-103;
 ctx.save();ctx.beginPath();ctx.arc(X,Y,42,0,TAU);ctx.fillStyle="#050f20";ctx.fill();ctx.strokeStyle="#9bc8ff88";ctx.stroke();
 halo(X-13,Y-6,19,"#82bafe",.8);mark(X-13,Y-6,3,"white");halo(X+13,Y+7,11,"#ff987d",.8);mark(X+13,Y+7,2,"#ffc083");
 legend("MW",X-13,Y-16);legend("LMC",X+12,Y+22);
 ctx.restore()
}
const studies=[["Light travel and astronomical units","https://science.nasa.gov/solar-system/facts/"],["Galaxies and rotation","https://science.nasa.gov/universe/galaxies/"],["Orbits and gravity","https://science.nasa.gov/solar-system/orbits-and-keplers-laws/"],["Relativity","https://einstein.stanford.edu/SPACETIME/spacetime2"],["Stars","https://science.nasa.gov/universe/stars/types/"],["Cosmic expansion","https://science.nasa.gov/universe/overview/"],["Radioactive decay","https://www.epa.gov/radiation/radioactive-decay"]];
function expandScience(){
 const s=q(".sources",q(".spacetimeControls",space));
 for(let el of all(".solarSources,.solarNote",space))s.prepend(el);
 let info=document.createElement("p");info.textContent="One arcsecond is 1/3,600 of a degree. GPS accounts for both the effect of gravity on clock rates and the motion of orbiting satellites.";s.prepend(info);
 $("chase").parentNode.after(q('[data-act="send"]',pages[0]));
 $("lifeStory").insertAdjacentHTML("afterend",'<p id="fate" class="starFate"></p>');
 const transport=document.createElement('div');transport.className="film30";
 $("ageStep").parentNode.before(transport);transport.append(q('[data-act="rewind"]'));
 transport.insertAdjacentHTML("beforeend",button("↺","historyReset")+button("1×","historyRate"));
 transport.children[1].setAttribute('aria-label','Restart timeline');transport.children[2].title='Change timeline speed';
}
expandScience();

// Track coordinate is a storyboard clock, not linear physical time.
const evo={phase:3,play:false,target:null,rate:1};
const life=$("lifePhase");life.step=".001";
life.parentNode.insertAdjacentHTML("beforebegin",`<div id="starTransport" class="transport"><button id="playLife">Play full life</button><button id="restartLife" aria-label="Restart from gas cloud">↺</button><button id="lifeRate" aria-label="Change evolution speed">1×</button></div>`);
life.parentNode.insertAdjacentHTML("afterend",'<p id="evoReading" class="hint24"></p>');
function setPhase(value){
 evo.phase=Math.max(1,Math.min(6,value));life.value=evo.phase;
 const step=Math.round(evo.phase);
 if(evo.step!==step||evo.mass!==idx("birthMass")){evo.step=step;evo.mass=idx("birthMass");if(k===4)details()}
 html($("lifePhaseVal"),step+" / 6");
 let from=Math.floor(evo.phase),to=Math.min(6,from+1),b=idx("birthMass");
 const name=stellarName(from-1,b);
 let progress=evo.phase-from;
 let text=progress<.01||from===6?name:name+" → "+stellarName(to-1,b);
 if(life.getAttribute("aria-valuetext")!==text)life.setAttribute("aria-valuetext",text);
 html($("evoReading"),text+" · time compressed");
 if(k===4)hud(text.length>33&&mobile()?name+" · "+Math.round(progress*100)+"%":text);
 html($("playLife"),evo.play?"Pause evolution":evo.phase>=6||!evo.started?"Play full life":"Resume evolution")
}
function driftTo(value){
 evo.play=false;evo.started=true;
 if(reduced.matches){evo.target=null;setPhase(value)}else{
  evo.start=evo.phase;evo.elapsed=0;evo.duration=.45+.65*Math.abs(value-evo.phase);evo.target=value;
 }
}
$("playLife").onclick=()=>{
 evo.target=null;if(!evo.started||evo.phase>=6){if(evo.phase!==1)transitionToScene();evo.phase=1}
 evo.started=true;evo.play=!evo.play;setPhase(evo.phase)
};
$("restartLife").onclick=()=>{if(evo.phase!==1)transitionToScene();evo.target=null;evo.play=false;evo.started=false;setPhase(1)};
$("lifeRate").onclick=e=>{evo.rate=evo.rate===1?2:evo.rate===2?.5:1;e.currentTarget.textContent=evo.rate+"×"};
life.addEventListener("input",()=>{evo.play=false;evo.started=true;evo.target=null;setPhase(+life.value)});
life.addEventListener("keydown",e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();sliderChange("lifePhase",evo.phase+(e.key==="ArrowRight"?.05:-.05))}});
const smooth24=t=>{t=Math.max(0,Math.min(t,1));return t*t*(3-2*t)};
function evolve(dt){
 if(evo.play){evo.phase+=dt*evo.rate/5;if(evo.phase>=6)evo.play=false}
 if(evo.target!==null){
 evo.elapsed+=dt;
 const p=Math.min(1,evo.elapsed/evo.duration);
 evo.phase=evo.start+(evo.target-evo.start)*smooth24(p);
 if(p===1){evo.phase=evo.target;evo.target=null}
 }
 if(evo.phase!==evo.last||evo.mass!==idx("birthMass")||k===4&&$("playLife").textContent==="Pause evolution"&&!evo.play){setPhase(evo.phase);evo.last=evo.phase}
}
const shell24=(()=>{let seed=random(771);return Array.from({length:2400},()=>{
 let a=seed()*TAU,z=2*seed()-1,m=Math.sqrt(1-z*z);
 return [m*Math.cos(a),z,m*Math.sin(a),seed(),seed()]})})();
// Life of stars only. Rotate the sampled longitude continuously, including
// sub-texel motion. Keep one drawing surface across changes in stellar radius.
let sunGPU, sunCPU;
function solarRenderer(){
 const canvas=document.createElement('canvas');
 const gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false,premultipliedAlpha:true});
 if(!gl)return null;
 const program=gl.createProgram();
 function shader(type,code){
  const obj=gl.createShader(type);gl.shaderSource(obj,code);gl.compileShader(obj);
  if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(obj));
  gl.attachShader(program,obj);gl.deleteShader(obj)
 }
 shader(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x,-p.y);gl_Position=vec4(p,0.,1.);}');
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 varying vec2 uv;
 uniform sampler2D surface;
 uniform vec4 spin;
 uniform vec2 tone;
 void main(){
  float d=length(uv);
  if(d>1.)discard;
  float z=sqrt(max(0.,1.-d*d));
  vec2 yz=vec2(uv.y*spin.y-z*spin.z,z*spin.y+uv.y*spin.z);
  vec2 st=vec2(0.5+atan(uv.x,yz.y)/6.28318530718+spin.x,0.5+asin(clamp(yz.x,-1.,1.))/3.14159265359);
  vec3 col=texture2D(surface,st).rgb*(.35+.65*sqrt(z));
  col=mix(col,vec3(dot(col,vec3(.2126,.7152,.0722))),tone.x)*tone.y;
  float edge=smoothstep(0.,spin.w,1.-d);
  gl_FragColor=vec4(min(col,vec3(1.))*edge,edge);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(program,'p'),spin=gl.getUniformLocation(program,'spin'),tone=gl.getUniformLocation(program,'tone');
 gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 let loaded;
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();sunGPU=null});
 return (map,x,y,r,a,v,heat,gain)=>{
  if(loaded!==map){
   if((map.width&(map.width-1))||(map.height&(map.height-1)))throw Error('Non power-of-two solar map');
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,map);gl.generateMipmap(gl.TEXTURE_2D);loaded=map
  }
  const n=Math.min(896,Math.max(64,Math.ceil(r*2*Math.min(devicePixelRatio,2))));
  if(canvas.width<n){canvas.width=canvas.height=Math.ceil(n/256)*256}
  gl.viewport(0,0,n,n);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform4f(spin,a,Math.cos(v),Math.sin(v),2/n);gl.uniform2f(tone,heat,gain);
  gl.drawArrays(gl.TRIANGLES,0,3);
  ctx.drawImage(canvas,0,canvas.height-n,n,n,x-r,y-r,2*r,2*r)
 }
}
function solarSurface(x,y,r,u,v,heat,cool){
 const map=planetMaps.get("Sun"),turn=u/TAU%1,gain=1+.6*heat-.23*cool;
 halo(x,y,r*2.3,"#ff7514",.67*(1-heat));
 if(!map){mark(x,y,r,'#ffac46');return}
 try{
  if(sunGPU===undefined)sunGPU=solarRenderer();
  if(sunGPU){sunGPU(map,x,y,r,turn,v,heat,gain);return}
 }catch(e){sunGPU=null}
 // Software fallback. Cache sphere geometry and interpolate neighbouring
 // texture samples across the wrap seam instead of rounding the angle.
 if(!sunCPU){
  const c=document.createElement('canvas'),N=336;c.width=c.height=N;
  const g=c.getContext('2d');sunCPU={c,g,img:g.createImageData(N,N),pts:normals(N)}
 }
 const {c,g,img,pts}=sunCPU,out=img.data,src=map.data,w=map.width,h=map.height;
 if(sunCPU.pitch!==v){
  const cs=Math.cos(v),sn=Math.sin(v);
  for(let i=0;i<pts.length;i+=6){
   let Y=pts[i+2],Z=pts[i+3];
   pts[i+4]=(.5+Math.atan2(pts[i+1],Z*cs+Y*sn)/TAU)*w;
   pts[i+5]=Math.min(h-1,Math.floor((.5+Math.asin(Math.max(-1,Math.min(1,Y*cs-Z*sn)))/Math.PI)*h))*w
  }
  sunCPU.pitch=v
 }
 for(let i=0;i<pts.length;i+=6){
  const p=pts[i],f=pts[i+4]+(1+turn)*w,l=Math.floor(f),t=f-l,j=4*(pts[i+5]+l%w),m=l%w===w-1?j-4*(w-1):j+4;
  const light=.35+.65*Math.sqrt(pts[i+3]);
  for(let ch=0;ch<3;ch++)out[p+ch]=(src[j+ch]*(1-t)+src[m+ch]*t)*light;
  out[p+3]=Math.min(255,pts[i+3]*pts[i+3]*10752)
 }
 g.putImageData(img,0,0);ctx.save();
 if(heat||cool)ctx.filter="grayscale("+heat+") brightness("+gain+")";
 ctx.drawImage(c,x-r,y-r,2*r,2*r);ctx.restore()
}
const stellarGlows=new Map();
function solarGlow(x,y,r,color,alpha){
 let c=stellarGlows.get(color);
 if(!c){
  c=document.createElement('canvas');c.width=c.height=96;
  const g=c.getContext('2d'),fill=g.createRadialGradient(48,48,0,48,48,48);
  fill.addColorStop(0,color);fill.addColorStop(1,color+'00');
  g.fillStyle=fill;g.fillRect(0,0,96,96);stellarGlows.set(color,c)
 }
 ctx.globalAlpha=alpha;ctx.drawImage(c,x-r,y-r,2*r,2*r)
}

function starFilm(x,y,r,u,v,dt){
 evolve(dt);
 let b=idx("birthMass"),f=evo.phase,early=1-smooth24((f-1.1)/1.47),shed=smooth24((f-4.07)/.9);
 let flash=b?Math.exp(-(((f-4.58)/.088)**2)):0;
 let sizes=b?[.03,.35,.67,.96,.065,.05]:[.03,.29,.53,.93,.14,.105],i=Math.min(4,Math.floor(f)-1),mix=smooth24(f-i-1);
 let R=r*(sizes[i]*(1-mix)+sizes[i+1]*mix);
 let blue=b?smooth24(f-1.85)*(1-smooth24(f-3)):0;
 let cool=smooth24(f-3)*(1-shed);
 let stage=Math.round(f);
 if(early>.01||shed>.001){
 const ext=early>.01?1.53-.51*(f-1):.36+(f-4.07)*(b?.66:.5);
 const opacity=early>.01?early:shed*(1-.62*smooth24(f-5));
 let co=Math.cos(u),si=Math.sin(u),cp=Math.cos(.45+v),sp=Math.sin(.45+v);
 ctx.save();ctx.globalCompositeOperation="lighter";
 for(let j=0;j<shell24.length;j++){
 let [X,Y,Z,hue,a]=shell24[j],dx=X*co-Z*si,dz=Z*co+X*si;
 let size=ext*(early>.01?.3+hue*.9:.96+hue*.08)*(b?1+.085*Math.sin(13*X+9*Y)+.034*Math.cos(19*Y-12*Z):.71+Y*Y*.53);
 let sy=Y*cp-dz*sp,depth=Y*sp+dz*cp,D=r*size/(1+.19*depth),px=x+dx*D,py=y+sy*D;
 if(shed>.001&&j%2===0){
 let lace=Math.pow(1-Math.min(1,Math.abs(depth)),2),bright=.12+.8*lace;
 solarGlow(px,py,Math.max(2,r*(.018+.09*a)),b?(hue>.54?"#ff7143":"#86a0fc"):(a>.27?"#00cfff":"#f75899"),opacity*bright*.48)
 }
 if(j%11===0)solarGlow(px,py,r*(.06+.27*a),early>.01?(a>.45?"#995bbd":"#fa6b65"):b?(a>.5?"#fe6736":"#899dff"):(a>.35?"#2ce8f4":"#e9548e"),opacity*.12);
 ctx.fillStyle=hue>.5?"#fff2c6":"#98c9ff";ctx.globalAlpha=opacity*(.07+a*.5);ctx.fillRect(px,py,.6+a,.6+a)
 }
 ctx.restore();
 }
 const heat=Math.max(blue,shed);
 solarSurface(x,y,Math.max(2,R),u,v,heat,cool);
 if(heat>0)halo(x,y,R*1.9,"#63aaff",heat*.76);
 if(cool>0)halo(x,y,R*1.22,"#ff4220",cool*.38);
 if(flash>.002)halo(x,y,r*2.1,"#fff8db",flash);
 if(shed>.05&&b){
 ctx.save();ctx.translate(x,y);ctx.rotate(.56+u);
 for(let d of [-1,1])for(let i=1;i<50;i++){let g=i/50;halo(0,d*g*r*.72,r*(.02+.085*g),"#69acff",shed*.31*(1-g))}
 ctx.restore()}
 if($("coreView").checked)cutaway(x,y,r,stage,b,R)
}

// Heliocentric J2000 Cartesian positions, in millions of light-years.
const skyData=[
 [266.4051,-28.9362,.0267],[(42/60+44.3/3600)*15,41+16/60+9/3600,2.5],
 [(1+33/60+50.9/3600)*15,30+39/60+37/3600,2.73],
 [(5+23/60+34.5/3600)*15,-69-45/60-22/3600,.16]];
const unitSky=skyData.map(([ra,dec])=>{
 const a=ra*Math.PI/180,d=dec*Math.PI/180;
 return [Math.cos(a)*Math.cos(d),Math.sin(a)*Math.cos(d),Math.sin(d)]
});
const xyz24=unitSky.map((arr,i)=>arr.map(t=>t*skyData[i][2]));
const dot24=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const norm24=a=>a.map(t=>t/Math.hypot(...a));
const cross24=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
const axisA=norm24(unitSky[1].map((x,i)=>x+unitSky[2][i])),axisC=norm24(cross24(axisA,unitSky[1])),axisB=cross24(axisC,axisA);
// Reuse the small map symbols as the camera moves. Keep the full
// volumetric renderer for a selected galaxy and for close approaches.
const atlasTiles=new Map();
function atlasSymbol(i,X,Y,R,u,v){
 const key=[i,Math.ceil(R/12),Math.round(v*12),Math.round(u*12)].join("/");
 let tile=atlasTiles.get(key);
 if(!tile){
   const side=Math.max(96,Math.ceil(R/12)*12*6);
   tile=document.createElement("canvas");tile.width=tile.height=side;
   const destination=ctx;
   try{
     ctx=tile.getContext("2d");
     if(i===3)irregular(side/2,side/2,side/3,u,v);
     else disk(side/2,side/2,side/3,u+i,.56+v+i*.1,i,false);
   }finally{ctx=destination}
   if(atlasTiles.size>=12)atlasTiles.delete(atlasTiles.keys().next().value);
   atlasTiles.set(key,tile);
 }
 ctx.save();ctx.globalCompositeOperation="lighter";
 ctx.drawImage(tile,X-R*1.5,Y-R*1.5,R*3,R*3);ctx.restore()
}
function atlas24(w,h,x,y,r,s,u,v,t){
 const j=idx("atlasPick"),mode=idx("atlasScale"),z=mode===2?(flightStart?smooth24((t-flightStart)/1550):1):0;
 if($("sizePair").checked){sizeCompare(x,y,w,h,j,u);s.targets=[];return}
 let metric=mode===1||mode===2&&mapSource===1;
 const yaw=s.yaw+s.clock*.045,pitch=s.pitch+.18,co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 let kx=Math.min(w*.78,h*1.02)*s.zoom/3.4,coords=unitSky.map((a,i)=>a.map(c=>c*(metric?skyData[i][2]:[.83,2.33,2.85,1.41][i])));
 function project(a){
 const A=dot24(a,axisA),B=dot24(a,axisB),C=dot24(a,axisC),Z=C*co+A*si;
 return [(A*co-C*si)*kx,(B*cp-Z*sp)*kx,(B*sp+Z*cp)*kx]
 }
 const view=coords.map(project),offset=project(axisA.map(c=>c*(metric?1.25:.72)));
 let track=smooth24((s.zoom-1)/1.3),pan=track+(1-track)*z;
 let ox=x-offset[0]*(1-pan)-view[j][0]*pan,oy=y-offset[1]*(1-pan)-view[j][1]*pan;
 if(z<.95){
 ctx.save();ctx.globalAlpha=1-z;
 const floor=(a,b)=>{let p=project(axisA.map((c,i)=>c*a+axisC[i]*b));return [ox+p[0],oy+p[1]]};
 for(let n=-3;n<=6;n++){path([floor(-1.5,n*.5),floor(3,n*.5)],"#77c4ff21");path([floor(n*.5,-1.5),floor(n*.5,3)],"#77c4ff21")}
 if(metric){for(let m of [1,2])path(Array.from({length:97},(_,i)=>floor(m*Math.cos(i*TAU/96),m*Math.sin(i*TAU/96))),"#7cddff50")}
 for(let i=0;i<4;i++){
 let [a,b]=view[i];path([[ox,oy],[ox+a,oy+b]],i===j?"#d7bcff91":"#accdff39");
 ctx.setLineDash([3,5]);path([[ox+a,oy+b],floor(dot24(coords[i],axisA),dot24(coords[i],axisC))],"#9cd9fc70");ctx.setLineDash([])
 }
 mark(ox,oy,2.6,"#ffc876");ctx.restore()
 }
 const targets=[];
 for(let i of [0,1,2,3].sort((a,b)=>view[a][2]-view[b][2])){
 let [a,b,d]=view[i],X=ox+a,Y=oy+b;
 if(i!==j&&z>.76)continue;
 let R=(metric?Math.max(4,kx*diam[i]/2e6):Math.min(w,h)*[.11,.12,.082,.06][i]*s.zoom)*(1-z)+(i===j?r*z:0);
 if(i!==j)R*=1-z;
 if(i===j)halo(X,Y,Math.max(16,R*1.6),"#a08eff",.25);
 if(R>7&&R<=128&&i!==j)atlasSymbol(i,X,Y,R,u,v);
 else if(i===3&&R>7)irregular(X,Y,R,u,v);else if(R>6)disk(X,Y,R,u+i,.56+v+i*.1,i,i===j&&R>39);else{halo(X,Y,13,"#b4caff",.8);mark(X,Y,3,"white")}
 if(X>=0&&X<=w&&Y>=0&&Y<=h)targets.push({X,Y,R,i})
 }
 labelMap(targets,w,h,j,mode);s.targets=targets;
 if(metric&&mode===1&&h>240){
 let length=kx*(kx>w*.55?.25:1);
 path([[20,h-57],[20,h-51],[20+length,h-51],[20+length,h-57]],"#bbeaff",1.4);
 legend(kx>w*.55?"250,000 ly":"1 million ly",20+length/2,h-63);
 if(w>600){
 const X=w-86,Y=h-107;
 ctx.save();ctx.fillStyle="#071629";ctx.beginPath();ctx.arc(X,Y,62,0,TAU);ctx.fill();ctx.strokeStyle="#7392b6";ctx.stroke();
 for(let i of [0,3]){
 let px=X+view[i][0]*222/kx,py=Y+view[i][1]*222/kx;
 halo(px,py,10,i?"#ffac66":"#76baff");mark(px,py,2,"white");legend(i?"LMC":"MW",px,py+(view[3][1]>view[0][1]?1:-1)*(i?16:-10))
 }
 legend("Local detail · 100k ly",X,Y+80);path([[X-11,Y+60],[X+11,Y+60]],"#92c5ff",2);ctx.restore()
 }
 }
 hud(mode===2?group[j].name+" · close-up":metric?"3D positions · enlarged markers":"3D overview · compressed spacing")
}
let mapSource=0;
const skyFacts=i=>{
 let [a,b,d]=skyData[i],sep=Math.hypot(...xyz24[i].map((v,j)=>v-xyz24[0][j]));
 return readout("Right ascension",a.toFixed(3)+"°")+readout("Declination",b.toFixed(3)+"°")+readout("From the Sun",Math.round(d*1e6).toLocaleString("en")+" ly")+(i?readout("From Milky Way centre","≈ "+(sep>=1?sep.toFixed(3)+" million ly":Math.round(sep*1000)+" thousand ly")):"")
};

// Jacobi fields for an initially comoving, freely falling sphere released at 4 Rs.
function tideShape(r){
 let a=r/4;return [.2*a*a+.8/Math.sqrt(a),2*Math.sqrt(a)-a]
}
function tideMesh(w,h,x,y,radius,s){
 const [long,wide]=tideShape(radius),scale=Math.min(w,h)*.163/Math.max(1,long/1.62);
 const spin=s.yaw+s.clock*.16,tilt=Math.max(-1.2,Math.min(1.2,s.pitch+.26));
 let segment=scale*Math.min(s.zoom,1.45);
 ctx.fillStyle="#040916a8";ctx.fillRect(0,0,w,h);
 const point=(a,b,ref=false)=>{
 let R=ref?1:wide,L=ref?1:long,U=Math.sin(a)*R,V=Math.cos(a)*L;
 let A=U*Math.cos(b+spin),B=U*Math.sin(b+spin),D=B*Math.cos(tilt)+V*Math.sin(tilt),Y=V*Math.cos(tilt)-B*Math.sin(tilt);
 let factor=segment/(1+D*segment/(w*2.4));return [x+factor*A,y+factor*Y,D]
 };
 ctx.beginPath();ctx.arc(x,y,segment,0,TAU);ctx.setLineDash([4,5]);ctx.strokeStyle="#ffffff75";ctx.stroke();ctx.setLineDash([]);
 const points=[];
 for(let i=0;i<=20;i++){
 let line=[];for(let j=0;j<=32;j++){let p=point(i/20*Math.PI,j/32*TAU);line.push(p);if(i&&i<20&&j<32)points.push(p)}
 path(line,"#8ce6ff6b",.8)
 }
 for(let i=0;i<16;i++)path(Array.from({length:41},(_,j)=>point(j/40*Math.PI,i/16*TAU)),"#74cfff6e",.95);
 for(let [X,Y,D] of points.sort((a,b)=>b[2]-a[2])){
 ctx.globalAlpha=D>0?.29:.92;mark(X,Y,D>0?.78:1.14,D>0?"#64b4fe":"#cffaff")
 }
 ctx.globalAlpha=1;
 let d=Math.min(segment*wide+19,w*.35);
 for(let dir of [-1,1]){
 let tip=x+dir*d;
 path([[tip+dir*21,y],[tip,y],[tip+dir*5,y-5],[tip,y],[tip+dir*5,y+5]],"#7be5fc",2);
 let py=y+dir*Math.min(segment*long*Math.cos(tilt),h*.265);
 path([[x,py-dir*19],[x,py],[x-5,py-dir*6],[x,py],[x+5,py-dir*6]],"#ffc788",2)
 }
 if(h>260){legend("Radial length · "+fmt(long)+"×",x,73,"#ffd4a4");legend("Width · "+fmt(wide)+"×",x,h-56,"#aaf0ff")}
 const sample=fallSample(freeFall.position);
 html($("strainRead"),readout("Radial length",fmt(long)+"×")+readout("Width",fmt(wide)+"×")+readout("Radial difference over 2 m",fmt(sample.tide)+" g")+'<p>Dashed circle · original shape at this zoom. The view pulls back as the cloud stretches. Gold arrows point along the fall, blue arrows show sideways compression.</p>')
}
const tideUI=document.createElement("div");tideUI.id="strainView";
tideUI.innerHTML=addToggle("seeStrain","Watch tidal deformation")+'<div id="strainRead" hidden></div>';
$("fallPanel").prepend(tideUI);$("fallJumps").after($("strainRead"));
function toggleStrain(){
 const show=$("seeStrain").checked;
 $("strainRead").hidden=!show;
 if(show)$("pairView").checked=false;
 dirty()
}
$("seeStrain").onchange=toggleStrain;
$("pairView").onchange=()=>{if($("pairView").checked){$("seeStrain").checked=false;toggleStrain()}};

const observer=new IntersectionObserver(entries=>{for(let e of entries)if(e.isIntersecting){
 const c=e.target,j=+c.dataset.art;observer.unobserve(c);
 function paint(){if(!planetMaps.has("Earth")||!planetMaps.has("Sun")){if(performance.now()<18000)return setTimeout(paint,200)}cover(c,j)}
 setTimeout(paint,j*45)
}},{rootMargin:"260px"});
all("canvas",hub).forEach((c,j)=>{c.dataset.art=j;observer.observe(c)});
window.addEventListener("DOMContentLoaded",()=>{route()});
})();
