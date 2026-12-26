(()=>{
"use strict";
const lessons=[["A diameter runs through the centre from one side to the other. About four Moons would fit across Earth.","Compare Earth with the Moon. Does four times the diameter mean four times the volume?","Earth bulges at the equator. Its equatorial diameter is about 12,756 km. The mean diameter here describes a sphere of equal volume. Volume scales as diameter cubed."],["Even a radio message has a speed limit. A reply from the Moon takes a little over two and a half seconds, even with no thinking time.","Double the one-way time. Send the Moon pulse in real time. Then select the Sun and watch its much longer trip compressed into six seconds.","Using mean centre separation, 384,400 km ÷ 299,792.458 km/s ≈ 1.282 s. The orbit is elliptical, so the actual delay varies. Surface stations also shorten the path."],["A planet falls toward the Sun while moving sideways fast enough to keep missing it. That continuous fall is an orbit.","Compare Earth and Neptune. Neptune travels farther and moves more slowly. Try reducing sideways speed in Orbit lab.","The semimajor axis a is half the long axis of an ellipse. For small bodies around the Sun, period in Earth years ≈ a in AU raised to 3/2. At 30.07 AU this gives about 165 years."],["Proxima is one star. The Pleiades are a group of young stars. Orion Nebula is gas and dust where new stars form.","Compare Proxima with the Pleiades. Rotate Orion. Which details would a single telescope image leave uncertain?","Nearby stars shift against distant ones as Earth orbits. Distance in parsecs ≈ 1 / parallax in arcseconds for well measured parallaxes. The map arrangement and cloud depth are illustrative."],["Our Sun is one star inside a galaxy. We see the Milky Way as a band because we look along its crowded disk.","Compare 26,000 years of light travel from the centre with about 100,000 across the stellar disk.","The faint halo extends beyond the bright disk. Orbits of stars near Sagittarius A* reveal mass through their speeds and paths. A black hole’s dark shadow is larger than its horizon because light bends."],["Gravity binds a family of galaxies called the Local Group. Andromeda is a neighbour, but its light still takes millions of years to reach us.","Compare Andromeda with the Large Magellanic Cloud. Then find SN 1987A there. The flash reached old gas before the expanding debris did.","Pulsating stars reveal distances through a link between period and luminosity. Dust, depth within a galaxy and measurement uncertainty affect estimates. Supernova dates mark light arriving here. Motion between observations is reconstructed."],["M87 is a galaxy in the Virgo Cluster. Its light travelled for roughly 54 million years to reach Earth.","Trace light from a distant galaxy past a foreground cluster to Earth. Gravity bends the path so the background image may appear stretched.","Lensing constrains mass projected along the line of sight. Inferring a 3D distribution requires a model. The demonstration arcs illustrate an effect, not a photograph of Virgo."],["Galaxies drift under gravity as space expands. Mapping those drifts reveals a region called Laniakea.","Switch the arrows below. Compare expansion away from a reference point with extra motion toward a dense region.","At low redshift, radial speed ≈ H₀ × distance + peculiar velocity. Subtracting the expansion estimate reveals local flows. Inferred boundaries depend on the distances and flow model."],["Gravity gathers matter into long strands called filaments. Less crowded spaces between them are voids.","Compare two equal volumes below. Count the dots. How would the comparison change if one box were twice as big?","Density is mass per volume. Density contrast δ = (ρ − mean density) / mean density. Galaxy counts trace matter imperfectly because galaxies differ in mass and visibility."],["We see light from the past. While that light travelled, space stretched. The regions that sent the earliest signals are now much farther away.","Play the expansion model. Follow the same two galaxies, then compare elapsed time with the diameter today.","Redshift z tracks stretching via 1 + z = 1/a for freely travelling light with today’s scale factor 1. Lookback time measures elapsed time. Comoving distance factors out expansion. The oldest freely travelling microwave light comes from a little inside the particle horizon."]];










const nasa="https://science.nasa.gov/",jpl="https://ssd.jpl.nasa.gov/",ein="https://www.einstein-online.info/en/";
const sources=[jpl+"planets/phys_par.html",jpl+"sats/elem/",nasa+"solar-system/orbits-and-keplers-laws/",nasa+"solar-system/cosmic-distances/",deepSky[4].source,andromedaSource,nasa+"mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-87/","https://doi.org/10.1038/nature13674",nasa+"dark-matter/",nasa+"exoplanets/what-is-the-universe/"];
let level=0,page=0,i=0,A="Earth",B="Moon",timer,epoch=0;
try{const state=JSON.parse(localStorage.cosmosStudy);level=[0,1,2].includes(state.level)?state.level:0}catch{}
const save=()=>{try{localStorage.cosmosStudy=JSON.stringify({level})}catch{}};
const d=document.createElement("dialog");d.id="academy";d.setAttribute("aria-label","COSMOS learning guide");document.body.append(d);
const tabs=["Journey","Compare","Spacetime","Universe","Timeline","Glossary","Studio"];
const btn=(t,key,v="",on=false)=>`<button data-${key}="${v}" ${on?'aria-pressed="true"':''}>${t}</button>`;
const row=(a,b)=>`<div class="pair"><span>${a}</span><b>${b}</b></div>`;
const link=(s,t="How we know ↗")=>`<a href="${s}" target="_blank" rel="noopener">${t}</a>`;
const select=(id,label,list,v)=>`<label>${label}<select id="${id}">${list.map(x=>`<option ${x===v?"selected":""}>${x}</option>`).join("")}</select></label>`;
const range=(id,label,min,max,step,v)=>`<label for="${id}">${label} <output id="${id}Out">${v}</output><input id="${id}" aria-label="${label}" type="range" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
const svg=(s,h=165)=>`<svg aria-hidden="true" viewBox="0 0 400 ${h}">${s}</svg>`;
// Static miniature scenes for the Learn dialog. Never draw into the journey canvas.
// These images load only inside the learning guide.
const destinations = ['earth','moon','solar','stars','milky-way','local-group','virgo','laniakea','web','horizon'];
const journeyMotion = matchMedia('(prefers-reduced-motion: reduce)');
const scaleNames = [
 'Earth diameters','Earth–Moon distances','Neptune orbital distances','Sun–Proxima distances',
 'Milky Way disk widths','Local Group widths','distances to M87','Laniakea widths','cosmic web field widths'
];
function scaleComparison(k) {
 const distance = stages[k][5];
 const baseline = k ? stages[k-1][5] : 3474.8;
 const ratio = (distance / baseline).toLocaleString('en-US',{maximumSignificantDigits:3});
 const units = k ? scaleNames[k-1] : 'Moon diameters';
 // Keep the same 21 decades (10³ to 10²⁴ km) for every destination.
 const position = km => 100 * (Math.log10(km)-3)/21;
 return `<div class="scale33">
   <div class="ruler33" aria-hidden="true" style="--from:${position(baseline)}%;--to:${position(distance)}%"><i></i></div>
   <span>≈ ${ratio} ${units}</span>
   <button type="button" data-ruler aria-expanded="false" aria-controls="rulerNote33">×10 per tick ⓘ</button>
 </div><p hidden id="rulerNote33">Each step to the right multiplies the distance by ten, from 1,000 km to 10²⁴ km. The blue dot marks ${k?'the previous stop’s measurement':'the Moon’s diameter'}. Gold marks the measurement shown above. These compare lengths, even when one is a diameter and the other is a distance between objects.</p>`;
}
function journeyGrid() {
 return `<div class="stops32" role="group" aria-label="Journey destinations">${stages.map(([name],j)=>
   `<button type="button" data-step="${j}" ${j===i?'aria-current="step"':''}><picture><img src="journey/${destinations[j]}.webp" alt="" width="500" height="280"></picture><span>${name}</span></button>`
 ).join('')}</div>`;
}

function changeStop(next, fromGrid, pointer) {
 const reveal=matchMedia('(max-width:760px)').matches && (!fromGrid || pointer);
 if (next===i && !reveal) return;
 const grid=d.querySelector('.stops32');
 const prior=i, oldCanvas=$('fieldView'), offset=d.scrollTop;
 const oldRuler=d.querySelector('.ruler33').style.getPropertyValue('--to');
 const gridButton=grid.children[next];
 grid.children[prior].removeAttribute('aria-current');
 gridButton.setAttribute('aria-current','step');
 i=next;
 pair();
 render(false,grid);
 const heading=d.querySelector('.headline32');
 // Preserve the navigation position for quick comparisons. The footer advances directly to the scene.
 if(reveal) {
   const back=d.querySelector('.allStops33');
   back.hidden=false;
   d.scrollTop=offset;
   const top=d.scrollTop+back.getBoundingClientRect().top-d.querySelector('header').getBoundingClientRect().bottom-8;
   back.focus({preventScroll:true});
   d.scrollTo({top,behavior:journeyMotion.matches?'instant':'smooth'});
 } else if(fromGrid) {
   d.scrollTop=offset;
   gridButton.focus({preventScroll:true});
 } else {
   d.scrollTop+=heading.getBoundingClientRect().top-d.querySelector('header').getBoundingClientRect().bottom-12;
   heading.querySelector('h2').focus({preventScroll:true});
 }
 if(journeyMotion.matches || prior===next) return;
 const camera={duration:600,easing:'cubic-bezier(.2,.68,.22,1)'};
 const direction=Math.sign(next-prior);
 const canvas=$('fieldView');

 // Reuse the frozen outgoing pixels without keeping its controls or animation loop.
 const still=document.createElement('canvas');
 still.width=oldCanvas.width;still.height=oldCanvas.height;
 still.getContext('2d').drawImage(oldCanvas,0,0);
 still.className='still33';
 still.setAttribute('aria-hidden','true');
 still.style.cssText=`left:${canvas.offsetLeft}px;top:${canvas.offsetTop}px;width:${canvas.offsetWidth}px;height:${canvas.offsetHeight}px`;
 canvas.after(still);
 const sceneTiming={...camera,delay:reveal?160:0,fill:'backwards'};
 const fade=still.animate([{opacity:1},{opacity:0,transform:`scale(${1-direction*.16})`}],sceneTiming);
 fade.onfinish=fade.oncancel=()=>still.remove();
 canvas.animate([{transform:`scale(${1+direction*.14})`,opacity:.24},{transform:'scale(1)',opacity:1}],sceneTiming);
 d.querySelector('.track32 i').animate([{transform:`scaleX(${(prior+1)/(next+1)})`},{transform:'scaleX(1)'}],camera);
 d.querySelector('.ruler33 i').animate([{left:oldRuler},{left:d.querySelector('.ruler33').style.getPropertyValue('--to')}],camera);
 for(const el of [heading.querySelector('h2'),heading.querySelector('aside'),d.querySelector('.scale33 span'),d.querySelector('.intro33')]){
   el.animate([{opacity:.25,transform:`translateY(${direction*8}px)`},{opacity:1,transform:'none'}],{...camera,duration:360});
 }
}

function lesson(){
 const [headline,plain,more]=Field.topics[i],stage=stages[i];
 const obj=flight?.planet;
 const detail=obj&&!data[obj.name]&&(i===stop||i===5&&obj.name==="SN 1987A")?`<div class="box"><small>${obj.name} · ${obj.kind}</small><p>${obj.note||obj.description||"Explore this object in the scene."}</p>${obj.source?link(obj.source):""}</div>`:"";
 const source=[nasa+"earth/facts/",sources[1],sources[2],nasa+"mission/webb/star-lifecycle/",nasa+"mission/hubble/science/science-behind-the-discoveries/hubble-dark-matter/",nasa+"missions/webb/webb-reveals-new-structures-within-iconic-supernova/",sources[6],sources[7],sources[8],sources[9]][i];
 return `<div class="route32"><span>Journey</span><span>${String(i+1).padStart(2,"0")} / 10</span></div>
 <div class="track32" aria-hidden="true"><i style="width:${(i+1)*10}%"></i></div>
 ${journeyGrid()}
 <button type="button" hidden class="allStops33" data-stops>↑ All stops · ${stage[0]}</button>
 <div class="headline32" aria-live="polite" aria-atomic="true"><h2 tabindex="-1">${headline}</h2><aside><small>${stage[4]}</small><strong>${stage[3].replace('light-years','light‑years').replace('92 billion','92 billion')}</strong></aside></div>${scaleComparison(i)}<p class="intro33">${plain}</p>${Field.panel(i,range,select,btn)}
 <div class="journeyActions32"><div class="line">${btn("Visit in 3D","visit",i)}${btn(i===9?"Expansion model":i===2?"Orbit lab":i===3?"Starlight & spectra":i===4?"Galaxy rotation":i===0?"Gravity lab":"Compare objects",i===2?"lab":i===0||i===3||i===4?"experiment":"tab",i===2?"laboratory":i===9?3:i===3?1:i===4?2:i===0?0:1)}</div></div>
 ${detail}<p>${Field.notes[i]}</p>${level?`<p class="insight">${more}</p>`:""}
 ${level===2?`<div class="box"><small>Evidence & assumptions</small><p>${lessons[i][2]}</p>${worked(i)}</div>`:""}
 <small>${stage[6]} · ${link(source)} ${source!==sources[i]?link(sources[i],"Scale reference ↗"):""}</small>
 ${i===9?'<p><small>The thumbnail shows temperature variations in the microwave sky from <a href="https://lambda.gsfc.nasa.gov/product/wmap/dr5/ilc_map_get.html" target="_blank" rel="noopener">WMAP</a>. Its oval shape comes from mapping the whole sky onto a flat image.</small></p>':''}
 <div class="spread steps">${btn(i?"← Previous":"Time & gravity","step",i?i-1:-1)}${btn(i===9?"Cosmic history →":stages[i+1][0]+" →","step",i+1)}</div>`}
function worked(k){return [
"Compress the same mass into half the radius and gravity at the surface quadruples. In the Gravity lab, the calculated radius describes a sphere.",
"For a centre-to-centre echo, Δt = 2d/c. A distance change of 1,000 km changes the delay by about 6.67 ms. The tide-generating gradient scales as 1/d³.",
"At eccentricity e the extremes are a(1 − e) and a(1 + e). The orbit display solves Kepler’s equation E − e sin E = mean anomaly with Newton’s method.",
"A parallax of 0.100 ± 0.001 arcsec implies roughly 10.0 ± 0.1 parsecs by first-order propagation. A spectrum reveals which wavelengths gas absorbs.",
"For a circular orbit around a dominant mass, M ≈ rv²/G. At fixed radius a 5% speed error gives roughly 10% mass uncertainty. Real stellar orbits need inclination and eccentricity corrections.",
"Compare measured flux F with calibrated luminosity L. In a nearby, transparent region d ≈ √(L/4πF). Four times less flux implies twice the distance at equal luminosity.",
"Illustration with a point lens. For scaled source angle β and Einstein radius θE the image angles are (β ± √(β² + 4θE²))/2. The two rays are a slice through the ring at alignment.",
"At 10 Mpc with H₀ = 67.4 km/s/Mpc, uniform expansion predicts 674 km/s. A measured recession of 600 km/s gives a radial residual of −74 km/s.",
"The wireframes encode volume by scaling each edge as the cube root of volume. Fixed counts isolate the denominator in n = N/V. This is a teaching sample, not survey data.",
"Two ideal comoving tracers separated by 100 million light-years today were 50 million light-years apart at a = 0.5, corresponding to z = 1."
][k]}














const data={},mu=[22032,324859,398600,42828,126686534,37931207,5793951,6835100],moonGM=[4902.8,.00071,.000096,5959.9,3202.7,9887.8,7179.3,7.21,8978,226.9,1428.5];
function body(o,m,spin,temp){
 const r=o.diameter/2;
 data[o.name]={"Diameter · km":o.diameter,"Volume · km³":4*Math.PI*r**3/3,"Mass · kg":m/6.6743e-20,"Gravity · m/s²":1000*m/r**2,"Escape speed · km/s":Math.sqrt(2*m/r),"Density · g/cm³":m/6.6743e-20/(4*Math.PI*r**3/3)/1e12,"Spin · Earth days":spin,"Orbit · Earth days":o.days,"Orbit size · km":o.distance||(o.a?o.a*AU:undefined),"Mean temperature · °C":temp,around:o.center||"Sun",source:o.center?jpl+"sats/phys_par/sep.html":sources[0]}
}
planetCatalog.forEach((o,j)=>body(o,mu[j],[58.65,243,.9973,1.026,.414,.444,.718,.671][j],[167,464,15,-65,-110,-140,-195,-200][j]));
planetCatalog.forEach(o=>{data[o.name]["Eccentricity"]=o.e;data[o.name]["Closest to Sun · AU"]=o.a*(1-o.e);data[o.name]["Farthest from Sun · AU"]=o.a*(1+o.e)});
companions.filter(o=>o.type==="moon").forEach((o,j)=>body(o,moonGM[j],o.days));
body({name:"Sun",diameter:1391400},132712440018,25);Object.assign(data.Sun,{around:"Galactic centre",source:nasa+"sun/facts/","Star temperature · K":5772,"Luminosity · Suns":1,class:"G2 V"});
const dist="Distance · light-years",mass="Black hole mass · Suns";
deepSky.forEach((o,j)=>data[o.name]={[dist]:[4.24,8.6,445,1500,26000][j],source:o.source,class:o.kind});
Object.assign(data["Proxima Centauri"],{"Star temperature · K":3000,"Luminosity · Suns":.0016,"Mass · kg":2.43e29,class:"M dwarf"});
Object.assign(data.Sirius,{"Star temperature · K":9900,"Luminosity · Suns":25,"Mass · kg":4.1e30,class:"A1 V · primary only"});
data["Sagittarius A*"][mass]=4e6;
nearbyGalaxies.forEach(o=>data[o.name]={[dist]:o.distanceLy,class:o.kind,source:o.source});
data["M87*"]={[dist]:54e6,[mass]:6.5e9,source:"https://www.nasa.gov/missions/spitzer/the-giant-galaxy-around-the-giant-black-hole/",class:"Black hole in M87"};
data["M31*"]={[dist]:2.5e6,[mass]:1.4e8,source:nasa+"missions/hubble/hubble-finds-mysterious-disk-of-blue-stars-around-black-hole/",class:"Black hole in Andromeda"};
data.M87={[dist]:54e6,class:"Elliptical galaxy",source:sources[6]};
data.ISS={"Altitude · km":400,class:"Above Earth · illustrative",source:companions[1].source};
data.Hubble={"Altitude · km":483,class:"Above Earth · illustrative",source:companions[2].source};
const names=Object.keys(data),fmt=x=>Math.abs(x)>=1e9||Math.abs(x)>0&&Math.abs(x)<.001?x.toExponential(2).replace(/e\+?(-?\d+)/," × 10<sup>$1</sup>"):x.toLocaleString("en",{maximumSignificantDigits:4});
function category(n){
 if(planetCatalog.some(p=>p.name===n))return "Planets";
 if(companions.some(o=>o.name===n&&o.type==="moon"))return "Moons";
 if(data[n][mass])return "Black holes";
 if(data[n]["Altitude · km"])return "Spacecraft";
 if(data[n]["Star temperature · K"])return "Stars";
 return deepSky.some(o=>o.name===n)?"Star clusters & nebulae":"Galaxies"
}
function compare(){
 return `<h2>Compare worlds</h2>
 <div class="compare34">
  <div class="objects34">
   <button class="object34" data-pick="0" aria-controls="catalog34" aria-expanded="false"></button>
   <button class="swap34" data-swap aria-label="Swap objects" title="Swap objects">⇄</button>
   <button class="object34" data-pick="1" aria-controls="catalog34" aria-expanded="false"></button>
  </div>
  <section id="catalog34" hidden>
   <div class="find34"><input type="search" placeholder="Search objects" id="search34" autocomplete="off"><button data-cancel>Cancel</button></div>
   <div id="options34"></div>
  </section>
  <div id="stats"></div>
 </div><div id="more34"></div>`
}
function shared(a,b){
 return Object.keys(data[a]).filter(key=>Number.isFinite(data[a][key])&&Number.isFinite(data[b][key]))
}
function pickWorld(side){
 const panel=$("catalog34"),input=$("search34"),options=$("options34");
 const cards=d.querySelectorAll('[data-pick]');
 const close=side===null||(!panel.hidden&&panel.dataset.side===side);
 panel.hidden=close;
 $("stats").hidden=!close;
 cards.forEach(card=>card.setAttribute("aria-expanded",!close&&card.dataset.pick===side));
 if(close){
  cards[panel.dataset.side]?.focus({preventScroll:true});
  return
 }
 panel.dataset.side=side;
 input.setAttribute("aria-label",side==="0"?"Find first object":"Find second object");
 const current=side==="0"?A:B;
 const groups=new Map();
 for(const name of names){
  const key=category(name);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(name)
 }
 function search(){
  const query=input.value.trim().toLowerCase();
  options.innerHTML=Array.from(groups,([group,items])=>{
   const matches=items.filter(n=>(n+" "+group).toLowerCase().includes(query));
   return matches.length?`<section><h3>${group}</h3><div>${matches.map(n=>btn(n,"world",n,n===current)).join("")}</div></section>`:""
  }).join("")||'<p role="status">No objects found. Try a shorter name or clear the search.</p>';
  options.scrollTop=0
 }
 input.value="";input.oninput=search;search();
 input.onkeydown=e=>{
  if(e.key==="Enter"&&options.querySelectorAll("button").length===1){
   e.preventDefault();options.querySelector("button").click()
  }
 };
 input.focus({preventScroll:true});
 d.scrollTop=0
}
d.addEventListener('cancel',e=>{
 if(page===1&&$("catalog34")&&!$("catalog34").hidden){e.preventDefault();pickWorld(null)}
});
function stats(){
 const a=data[A],b=data[B],keys=shared(A,B);
 d.querySelectorAll('[data-pick]').forEach((card,side)=>{
  const label=side?"Second object":"First object",name=side?B:A;
  card.innerHTML=`<span>${label}</span><strong>${name}</strong>`;
  card.setAttribute("aria-label",label+", "+name+". Change object")
 });
 if(!keys.length||A===B){
  const options=names.filter(n=>n!==A&&shared(A,n).length).sort((x,y)=>shared(A,y).length-shared(A,x).length).slice(0,4);
  $("stats").innerHTML=`<div class="suggest34"><p role="status">${A===B?"You selected the same object twice.":A+" and "+B+" have no shared measurements in this guide."} Try comparing ${A} with</p><div class="line">${options.map(n=>btn(n,"match",n)).join("")}</div></div>`;
  return
 }
 const size=keys.includes("Diameter · km"),orb="Orbit · Earth days",same=a.around===b.around;

 const title=keys.includes(orb)&&same?`${a.around==="Sun"&&(A==="Earth"||B==="Earth")?`One year on ${A==="Earth"?B:A} lasts about ${Math.round((A==="Earth"?b:a)[orb])} Earth days${(A==="Earth"?b:a)[orb]>730?" ("+fmt((A==="Earth"?b:a)[orb]/365.25)+" Earth years)":""}.`:`While ${a[orb]>b[orb]?A:B} completes one orbit, ${a[orb]>b[orb]?B:A} completes about ${fmt(Math.max(a[orb],b[orb])/Math.min(a[orb],b[orb]))}.` }`:keys.includes(orb)?`${A} orbits ${a.around}. ${B} orbits ${b.around}. Their orbital periods refer to different paths.`:"";
const diameter="Diameter · km";
 const lead=size?diameter:keys.includes(mass)?mass:keys.includes(dist)?dist:keys[0];
 const larger=a[lead]>=b[lead]?A:B,smaller=larger===A?B:A;
 const factor=(data[larger][lead]/data[smaller][lead]).toLocaleString('en',{maximumSignificantDigits:3});
 const subject=(n,first=false)=>["Moon","Sun","Large Magellanic Cloud","Orion Nebula","Pleiades","ISS"].includes(n)?(first?"The ":"the ")+n:n;
 const meaning=size?"as wide as":lead===dist?"as far away as":lead==="Altitude · km"?"as high above Earth as":"as massive as";
 const headline=`${subject(larger,true)} is about <strong>${factor}×</strong> ${meaning} ${subject(smaller)}.`;
 const rows=keys.map(key=>{
  const x=a[key],y=b[key],max=Math.max(x,y),positive=Math.min(x,y)>0&&!key.includes("°C");
  const line=(n,value)=>`<div><span>${n}</span><b>${key===diameter?value.toLocaleString("en"):fmt(value)}</b>${positive?`<div class="track34"><i style="width:${100*value/max}%"></i></div>`:""}</div>`;
  const ratio=positive&&(level||key.startsWith("Volume"))?`<small>${x===y?"Equal values":(x>y?A:B)+" ≈ "+fmt(max/Math.min(x,y))+" × "+(x>y?B:A)}</small>`:"";
  return `<section class="metric34"><h3>${key}</h3><div>${line(A,x)}${line(B,y)}</div>${ratio}</section>`
 }).join("");
 $("stats").innerHTML=`<div class="summary34">
 ${size?`<canvas id="duo" width="1200" height="290" role="img" aria-label="Bodies shown on the same diameter scale"></canvas><div class="caption34"><span>${A}</span><span>${B}</span></div>`:""}
 <p role="status">${headline}</p>
 ${size?'<small>Diameters to scale · spacing illustrative · rings excluded</small>':""}</div>
 ${rows}
 <div class="notes34">
 ${title?`<p>${title}</p>`:""}
 <small>${[A,B].map(n=>link(data[n].source,n+" ↗")+" · "+(data[n].class||"orbits "+(data[n].around==="Sun"?"the Sun":data[n].around))).join("<br>")}</small>
 <p>Each pair of bars starts at zero and uses its own scale. Values are rounded. ${!level&&size?"Mass measures how much matter an object contains. Gravity tells you how quickly a falling object speeds up.":""}</p></div>`+
 `<p>${keys.includes("Altitude · km")?"Typical examples, not live positions. Height above the surface changes over time. Add about 6,371 km to estimate the distance from Earth’s centre.":keys.includes(dist)?"Approximate distance from Earth or the Sun on interstellar scales. Black hole masses are inferred from motion or imaging. Stellar values are rounded, and luminosity means total energy emitted per second.":"Bars start at zero. Blue shows the first body, gold the second. Orbit size is the semimajor axis around each named parent. Spin is the length of a rotation, ignoring direction."}</p>`+
 (keys.includes("Diameter · km")?`<p>Calculated for spheres of mean radius, ignoring spin and terrain. Moons assume synchronous spin. The Sun rotates faster at its equator. ${link(nasa+"resource/solar-system-temperatures/","Planet temperatures ↗")} refer to surfaces or the one-bar pressure level on giants.</p>${level===2?"<p class='box'>With gravitational parameter μ = GM and radius r, acceleration g = μ/r² and escape speed = √(2μ/r). Density = mass / (4πr³/3). Values use rounded inputs. Irregular moons can differ strongly from this approximation.</p>":""}`:"")
 duo();
}
let experiment=0;
const labTitles=["Gravity & size","Starlight & spectra","Galaxy rotation"];
function experiments(){
return `<h2>Physics studio</h2>${select("demo","Experiment",labTitles,labTitles[experiment])}<section class="panel35 studioPanel35"><div class="adjust35">
${[
`<p>Change the mass and radius independently. The surface moves as the radius changes. A falling object accelerates faster where gravity is stronger.</p>${range("massEarth","Mass · Earths",.1,5,.1,1)}${range("radiusEarth","Radius · Earths",.5,2,.1,1)}`,
`<p>A star’s temperature changes where its light is strongest. Slide from a cool red star to a hotter blue star. The rainbow marks only the narrow band our eyes can see.</p>${range("tempK","Surface temperature · K",2500,18000,100,5800)}`,
`<p>The blue line models stars orbiting a concentrated visible mass. Add an extended dark halo and compare the gold line at large distances.</p>${range("halo","Halo contribution · km/s",0,250,5,180)}`][experiment]}
${experiment===0?'<canvas id="gravityWorld" width="1080" height="390" aria-label="Radius shown by the size of the globe"></canvas>':""}
</div><div id="labResult"></div></section>
${[`<p>Doubling mass doubles the pull at a fixed radius. Doubling radius at fixed mass spreads that pull over four times the area.</p>${btn("Open orbit lab","lab","laboratory")}`,
`<p>Infrared waves are longer than visible light. They can pass through some clouds of dust that hide young stars in visible light. Ultraviolet waves are shorter and more energetic.</p><figure class="orion"><img src="nebula-orion.jpg" alt="Orion Nebula with illuminated gas and dark dust lanes"><figcaption>Orion · projected image. A single view records brightness across the sky. The depth in the 3D journey is reconstructed.</figcaption></figure>${link(nasa+"photojournal/orion-nebula-in-infrared/","View infrared observations ↗")}`,
`<p>In many spiral galaxies the outer stars move faster than the visible matter alone predicts. An extended distribution of unseen mass can account for this. These curves illustrate the reasoning with synthetic data.</p>${link(nasa+"mission/hubble/science/science-behind-the-discoveries/hubble-dark-matter/","Hubble · dark matter ↗")}`][experiment]}
${btn("← Return to "+stages[i][0],"tab",0)}`}
function demopaint(){
 let out="",deep="",extra="";
 const chart=(fn,col)=>`<polyline points="${Array.from({length:361},(_,j)=>[20+j,145-125*fn(j/360)].join(",")).join(" ")}" fill="none" stroke="${col}" stroke-width="2.6"/>`;
 const axes='<path d="M20 10V145H385" fill="none" stroke="#9bdfff88"/>';
 if(experiment===0){
 let m=+$("massEarth").value,r=+$("radiusEarth").value,acc=9.82*m/r**2;
 out=row("Surface gravity",fmt(acc)+" m/s²")+row("Relative to Earth",fmt(m/r**2)+" ×");
 extra="The graph shows gravity falling with distance outside a spherical body. The gold dot marks the selected surface.";
 out+=svg(axes+chart(x=>1/(1+3*x)**2,"#80d8ff")+'<circle cx="20" cy="20" r="4" fill="#ffc681"/>')+"<small>Acceleration relative to surface gravity · one to four radii →</small>";
 deep="g = GM/R². Here g ≈ 9.82 × "+m+" / "+r+"² m/s². No atmospheric drag, spin or change of shape.";
 }else if(experiment===1){
 const T=+$("tempK").value,p=2897772/T,flux=l=>1/l**5/Math.expm1(14387769/(l*T));
 out=svg('<defs><linearGradient id="bands">'+["#9243fa","#406fff","#25ffe9","#48e27a","#fbf450","#ff8a20","#ff3c22"].map((c,j)=>`<stop offset="${j/6}" stop-color="${c}"/>`).join("")+'</linearGradient></defs><rect x="104" y="10" width="84" height="135" fill="url(#bands)" opacity=".54"/>'+axes+chart(x=>flux(30+1500*x)/flux(p),"#ffedba"))+"<small>Relative intensity · wavelength from 30 to 1,530 nm →</small>"+row("Peak wavelength",Math.round(p)+" nm")+row("Peak band",p<380?"Ultraviolet":p>730?"Infrared":"Visible");
 extra="All these stars emit a range of wavelengths. The height is normalized so you can compare the shapes.";
 deep="Blackbody model per wavelength. Wien’s law gives λmax ≈ 2.898 × 10⁶ nm K / T. Real spectra contain absorption and emission lines.";
 }else{
 const v=+$("halo").value,f=x=>160/Math.sqrt(1+9*x);
 out=svg(axes+chart(x=>Math.hypot(f(x),v)/330,"#ffce8e")+chart(x=>f(x)/330,"#8fd9ff"))+"<small>Orbital speed · radius from 1 to 10 reference units →</small>"+row("Outer speed · visible only",fmt(f(1))+" km/s")+row("With halo",fmt(Math.hypot(f(1),v))+" km/s");
 extra="The distance increases from left to right. Removing the halo brings the curves together.";
 deep="Circular orbits in a spherical model. v² = GM(&lt;r)/r. A central mass gives v ∝ r⁻¹ᐟ². A halo whose enclosed mass grows linearly with r contributes a constant speed in quadrature.";
 }
 $("labResult").innerHTML=out+(level?"<p>"+extra+"</p>":"")+(level===2?"<p class='insight'>"+deep+"</p>":"");
 if(!experiment){let ctx=$("gravityWorld").getContext("2d");ctx.clearRect(0,0,1080,390);drawPlanetSphere(ctx,"Earth",540,195,92*+$("radiusEarth").value,.03,[-.5,-.25,.82],{resolution:300,slot:"gravity"})}
}
function duo(){
 if(!$("duo"))return;
 const canvas=$("duo");
 for(const key of [A,B])requestPlanetMap(key);
 if([A,B].some(key=>pendingMaps.has(key))){
   setTimeout(()=>{if(canvas===$("duo"))duo()},100);
   return;
 }
 const ctx=$("duo").getContext("2d"),max=Math.max(...[A,B].map(n=>data[n]["Diameter · km"]*(n==="Saturn"?1.75:1)));
 [A,B].forEach((n,k)=>{
 const r=131*data[n]["Diameter · km"]/max;
 if(r>.5)drawPlanetSphere(ctx,n,300+600*k,144,r,.04,[-.58,-.32,.76],{resolution:r>40?256:96,slot:"compare",emissive:n==="Sun",tilt:n==="Saturn"?-.22:0});
 else d.querySelectorAll('.caption34 span')[k].textContent+=" · below one pixel";
 })
}

function physics(){return `<h2>Where meets when</h2><p>To meet someone you need a place and a time. Three directions locate the place. Together with time they define an event.</p>
<section class="panel35 split35"><div id="cube"></div><div class="adjust35">${range("dims","Spatial dimensions",0,4,1,3)}${range("angle","Projection angle · degrees",0,360,1,32)}<p>A fourth spatial direction is a mathematical possibility. The fourth coordinate of ordinary spacetime is time. Extra spatial dimensions remain unconfirmed.</p></div></section>
<h3>Can a signal connect two events?</h3><p>Event A is here at time zero. Move B below. Light travels one light-second each second.</p>
<section class="panel35 split35"><div id="result"></div><div class="events35">${range("dt","B time · seconds",-8,8,.5,2)}${range("dx","X · light-seconds",-6,6,.5,3)}${range("dy","Y · light-seconds",-6,6,.5,0)}${range("dz","Z · light-seconds",-6,6,.5,0)}</div></section>
${level===2?`<div class="box"><h3>Flat spacetime metric</h3><pre>      −1   0   0   0
η =    0   1   0   0
       0   0   1   0
       0   0   0   1</pre>In coordinates (ct, x, y, z), multiplying the displacement by this matrix and taking the dot product with the displacement gives Δs² = −(cΔt)² + Δx² + Δy² + Δz². For a straight timelike path, proper time = √(−Δs²)/c. Gravity can make the metric vary across spacetime.<div id="transform"></div></div>`:""}
<section class="panel35 clocks35"><h3>Two clocks reunite</h3><p>Move the slider to compare how much time passes on the ship and at the station.</p>${range("shipSpeed","Ship speed · fraction of light speed",0,.99,.01,.8)}<div id="clocks"></div><p>Each traveller feels their own clock tick normally. Compare after two equal legs with an instant turnaround and no gravity. ${level===2?"Ship time = station time × √(1 − v²/c²). At 0.8c the factor is 0.6. Apply it separately on each leg.":""}</p>
<details><summary>Why six years at 0.8c?</summary><p>Six ship years. Each five-year leg takes three years on the moving clock because √(1 − 0.8²) = 0.6. The turnaround takes no time in this model.</p></details></section><h3>What changes with perspective?</h3><p>Two flashes simultaneous in the station frame can occur at different times in a moving frame. For flashes three light-seconds apart along the ship’s outward path, the ship assigns the forward flash an earlier time when moving. ${level===2?"Δt′ = γ(Δt − vΔx/c²), where γ = 1/√(1 − v²/c²).":""}</p>
<h3>Gravity in a lift</h3><p>In a freely falling lift you float. In a tiny cabin, this feels like drifting in empty space. Over larger distances, different pulls on your head and feet reveal tidal gravity. A passing gravitational wave alternately stretches one direction and compresses the other.</p><section class="panel35 split35"><div id="wave"></div><div>${range("phase","Wave phase · degrees",0,360,5,70)}<small>Strain exaggerated for visibility</small></div></section>
<p>A hovering clock near a black hole requires thrust. A falling clock can cross the horizon in finite personal time. For a nonspinning hole, hovering at three horizon radii gives 60 × √(1 − 1/3) ≈ 48.99 seconds per distant minute. A 1 g tidal difference across two metres is a comparison, not a universal injury threshold.</p>
${btn("Open the 3D experiments","lab","spacetime")} ${link(ein+"cosmicDance/")}`}
function calc(){
 const num=id=>+$(id).value;
 const n=num("dims"),a=num("angle")*Math.PI/180;
 const rot=(x,y,t)=>[x*Math.cos(t)-y*Math.sin(t),y*Math.cos(t)+x*Math.sin(t)];
 const points=Array.from({length:2**n},(_,j)=>{
 let [x,y,z,w]=[0,1,2,3].map(k=>k<n?((j>>k&1)*2-1):0);
 if(n===4)[x,w]=rot(x,w,a);
 if(n>=3)[x,z]=rot(x,z,a);
 [y,z]=rot(y,z,.42);
 [x,y]=rot(x,y,n<3?a:.1);
 let f=34/(1-w*.25-z*.11);
 return [200+x*f,100+y*f]});
 $("cube").innerHTML=svg(points.map(([x,y],j)=>points.map(([u,v],k)=>j<k&&Number.isInteger(Math.log2(j^k))?`<path d="M${x} ${y}L${u} ${v}" stroke="${j^k^8?"#78baff":"#ffca88"}"/>`:"").join("")+`<circle cx="${x}" cy="${y}" r="3" fill="white"/>`).join(""),200)+row(["Point","Line segment","Square","Cube","Tesseract · projected"][n],points.length+(n?" vertices":" vertex"));
 const t=num("dt"),r2=num("dx")**2+num("dy")**2+num("dz")**2,r=Math.sqrt(r2),s=r2-t*t,v=num("shipSpeed");
 $("result").innerHTML=svg(`<path d="M120 10L280 170H120L280 10Z" fill="#22496e" stroke="#81cffe"/><path d="M200 0V180M80 90H320" stroke="#8295ad"/><circle cx="200" cy="90" r="4" fill="white"/><circle cx="${200+10*r}" cy="${90-10*t}" r="5" fill="#ffc47d"/>`,180)+
 "<small>Diagram · time ↑ · separation → · A white, B gold</small>"+row("Light needs",r.toFixed(2)+" s")+row(!r&&!t?"Same event":s>0?"Spacelike":s<0?"Timelike":"Lightlike",!r&&!t?"Coincident":s>0?"No signal possible":(t>0?"A → B":"B → A")+(s===0?" at c":" below c"))+(level===2?row("Δs² · light-seconds²",r2+" − "+t*t+" = "+s):"");
 const f=Math.sqrt(1-v*v);
 if($("transform")){
 const tx=(t-v*num("dx"))/f,xx=(num("dx")-v*t)/f;
 $("transform").innerHTML="<h3>The same events from a moving frame</h3><p>The diagram uses the length of the spatial displacement. The second frame moves along X at the ship speed below. Use light-seconds and seconds, so c = 1.</p>"+row("Δt′ = γ(Δt − vΔx)",tx.toFixed(3)+" s")+row("Δx′ = γ(Δx − vΔt)",xx.toFixed(3)+" light-seconds")+row("Interval in both frames",s+" light-seconds²")+"<p>Y and Z stay fixed. Squaring and subtracting the transformed time term cancels the cross terms because γ²(1 − v²) = 1. For relative speed v, γ = 1/√(1 − v²).</p>"
 }
 $("clocks").innerHTML=row("Station · 10 years","Ship · "+(10*f).toFixed(2)+" years")+`<div class="bars"><i></i><i style="width:${100*f}%"></i></div>`+(level?row("Flash time difference · ship",(-3*v/f).toFixed(2)+" s"):"");
 const strain=.3*Math.sin(num("phase")*Math.PI/180);
 $("wave").innerHTML=svg(Array.from({length:24},(_,k)=>`<circle cx="${200+58*(1+strain)*Math.cos(k*Math.PI/12)}" cy="${82+58*(1-strain)*Math.sin(k*Math.PI/12)}" r="3" fill="#92d9ff"/>`).join(""))
}
const history=[
["First moments","Hot beginnings","In the early universe, matter and radiation were incredibly hot and dense. Expansion cools the mixture.","Rapid inflation is a hypothesis about this early stage. Its mechanism is unknown."],
["First minutes","Light nuclei","Protons and neutrons combine. The young universe makes mostly hydrogen and helium nuclei.","Light element abundances test the early expansion rate and ordinary matter density."],
["About 380,000 years","The sky clears","Electrons join nuclei. Light can now travel long distances. We receive that ancient glow as microwaves.","Microwave maps use false colours for tiny temperature differences around 2.7 K. This is the last scattering surface."],
["First few hundred million years","First starlight","Gravity gathers gas into small dense regions. Nuclear fusion lights up the first stars.","The exact start is uncertain. Early stars helped ionize surrounding hydrogen."],
["First billion years","Young galaxies","Stars gather into galaxies. Exploding stars spread elements that future planets will inherit.","Spectral lines shifted toward longer wavelengths help us estimate the epoch of emission."],
["About 9.2 billion years","A star we call home","Our Sun and planets form from a cloud containing material from older stars.","Dating meteorites puts Solar System formation about 4.6 billion years before today."],
["About 13.8 billion years","Today","Our telescopes see many ages at once. Distant galaxies appear as they were when they emitted the light.","Observations of distant supernovae helped reveal that cosmic expansion has accelerated."],
["Possible future","A quieter sky","If expansion keeps accelerating, more distant galaxies will fade beyond our reach. Bound systems can stay together.","This projection assumes dark energy stays constant. Its nature remains an open question."]];
let eraFrame=0,eraRunning=false,eraSpeed=1,eraAge=0,eraTime=0,eraPrev,eraFade=1;
function stopEra(){
 cancelAnimationFrame(eraFrame);eraFrame=0;eraRunning=false;eraPrev=null
}
function timeline(){
 return '<h2>Cosmic timeline</h2><a href="film/?watch=film" style="display:inline-block;margin:0 18px 16px 0">▶ Watch Here We Are · 5 min 10 sec</a> <a href="film/?watch=trailer" style="display:inline-block;margin-bottom:16px">Watch trailer · 36s</a><section class="movie35"><div id="eraPlayer"><canvas id="eraSky" width="960" height="400" aria-label="Illustrated cosmic history"></canvas><div id="eraCaption"></div><progress id="eraProgress" max="1" value="0" aria-label="Milestone playback"></progress></div><div class="transport35"><div class="controls30">'+btn("Play","movie")+btn("Earlier","earlier")+btn("Later","later")+btn(eraSpeed+"×","tempo")+'</div>'+range("epoch","Milestone",1,8,1,epoch+1)+'<small>Illustrated milestones · time intervals and scale vary</small></div></section><div id="era"></div><div class="actions35">'+btn("See expansion","tab",3)+link(nasa+"mission/webb/early-universe/","Webb · early universe ↗")+"</div>"
}
function movieLabel(){
 const button=d.querySelector('[data-movie]');
 button.textContent=eraRunning?'Pause':epoch===7?'Replay':eraAge?'Resume':'Play';
 d.querySelector('[data-tempo]').setAttribute('aria-label','Playback speed '+eraSpeed+'×')
}
function movieStep(t){
 const canvas=$("eraSky");
 if(!canvas||!d.open||page!==4){stopEra();return}
 const dt=Math.min(.06,Math.max(0,(t-(canvas.last||t))/1000));canvas.last=t;
 const visible=!document.hidden&&!d.classList.contains('listing25')&&!d.querySelector('header').classList.contains('listing25')&&!document.querySelector('#observatory25[open]');
 if(visible){
  if(eraRunning){
   eraAge+=dt*eraSpeed;
   if(eraAge>=6){
    $("epoch").value=epoch+2;remember();refresh()
   }
  }
  if(!canvas.drawn||eraRunning||eraFade<1){
   eraTime+=dt*(eraRunning?eraSpeed:1);
   window.drawGuideEra(canvas,epoch,eraTime);
   if(eraPrev&&eraFade<1){
    eraFade=Math.min(1,eraFade+dt/.95);
    const g=canvas.getContext('2d');g.save();g.globalAlpha=1-eraFade*eraFade*(3-2*eraFade);
    g.drawImage(eraPrev,0,0);g.restore();
    if(eraFade===1)eraPrev=null
   }
   canvas.drawn=true;
   $("eraProgress").value=epoch===7?1:eraAge/6
  }
 }
 eraFrame=eraRunning||eraFade<1||!canvas.drawn?requestAnimationFrame(movieStep):0
}
function runMovie(){
 const canvas=$("eraSky");canvas.last=0;
 if(!eraFrame)eraFrame=requestAnimationFrame(movieStep)
}

const math27=[
 ['T ∝ 1/a','Once radiation cooled freely, doubling the cosmic scale factor a halved its temperature T. This approximation assumes no extra heating.'],
 ['2 protons + 2 neutrons → 1 helium-4 nucleus','Four nucleons end up in each helium-4 nucleus. This counts particles across several reactions.'],
 ['1 + z = 1/a ≈ 1,100','With today’s scale set to 1, the universe was about 1/1,100 of its current linear scale. Light from then has stretched roughly 1,100 times.'],
 ['13.8 − 0.2 = 13.6 billion years','For example, light reaching us today from 200 million years after the Big Bang has travelled for 13.6 billion years. The first stars have no single known birth date.'],
 ['z = λ observed / λ emitted − 1','If a line emitted at 122 nm arrives at 1,220 nm, the redshift z is 10 − 1 = 9.'],
 ['13.8 − 4.6 ≈ 9.2 billion years','Subtract the age of the Solar System from the age of the universe to estimate when the Sun formed.'],
 ['v ≈ H₀ × d','For a galaxy 100 megaparsecs away, an expansion rate of 67.4 km/s per megaparsec gives about 6,740 km/s of recession, ignoring local motion.'],
 ['λ received / λ emitted = a received / a emitted','If the cosmic scale doubles during a light signal’s journey, a 500 nm wavelength stretches to 1,000 nm. This is a conditional example.']
];
function era(){
 const canvas=$("eraSky"),next=+$("epoch").value-1;
 if(next!==epoch){
  eraAge=0;
  if(canvas.drawn&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   eraPrev=canvas.cloneNode();eraPrev.getContext('2d').drawImage(canvas,0,0);eraFade=0
  }else{eraFade=1;eraPrev=null}
 }
 canvas.drawn=false;epoch=next;
 if(epoch===7)eraRunning=false;
 const [time,title,plain,more]=history[epoch];
 $("eraCaption").innerHTML='<strong>'+title+'</strong><span>'+time+(epoch<7?' after the Big Bang':' · projection')+'</span>';
 $("epochOut").value=(epoch+1)+' / 8';
 $("era").innerHTML='<p>'+plain+'</p>'+(level?'<p>'+more+'</p>':'')+(level===2?'<p class="math27"><b>'+math27[epoch][0]+'</b>'+math27[epoch][1]+'</p>':'')+(epoch===7?'':'<div class="epochTrack"><i style="width:'+ [0,0,.00275,1.5,7.25,66.67,100][epoch]+'%"></i></div><small>Approximate age on a linear scale from 0 to 13.8 billion years</small>');
 d.querySelector("[data-earlier]").disabled=!epoch;d.querySelector("[data-later]").disabled=epoch===7;
 movieLabel();runMovie()
}

function universe(){return `<h2>What fills the universe?</h2><p>Estimated shares of the universe’s total energy today, rounded to whole percentages.</p><section class="panel35 inventory35"><div class="donut35"><div class="pie"></div><strong id="share35"></strong></div><div>${select("ingredient","Explore a slice",["Ordinary matter · 5%","Dark matter · 27%","Dark energy · 68%"],"Dark matter · 27%")}</div><p id="evidence" role="status"></p></section>${link(nasa+"dark-matter/","NASA · cosmic inventory ↗")}
<h3>How far can we see?</h3><p>Follow the same two gold galaxies in an expanding region. Their separation grows even if neither moves through its local space. Gravity can hold nearby systems together.</p>
<section class="panel35 split35 expansion35"><div><div id="spacePair"></div>${level===2?range("hubbleValue","H₀ · km/s/Mpc",55,85,.1,67.4):""}${range("factor","Scale relative to today",.01,1,.01,1)}${btn("Play expansion","play")}<small>Playback starts at 1% of today’s scale. Earlier eras are in Timeline.</small></div><div id="age"></div></section>
<p>Imagine adding up every small step a light signal could take since the beginning. Earlier steps have stretched. In the reference model their lengths measured today add up to about 46 billion light-years in each direction. This limit is called the particle horizon.</p>
${level?"<p>The pair is an illustration. The diameter describes the entire observable region. The horizon is a causal limit. Light was trapped in hot plasma until about 380,000 years after the Big Bang.</p>":""}
${level===2?"<p>Flat expansion model with default H₀ = 67.4 km/s/Mpc, matter fraction 0.315, radiation 0.000092 and the remainder constant dark energy. E(a)² = Ωᵣ/a⁴ + Ωₘ/a³ + ΩΛ. Age integrates da/(aH₀E). The physical horizon radius at scale a multiplies the integral of c da/(a²H₀E) by a. H₀ is today’s expansion rate. E is the expansion rate relative to today. Ω denotes present energy fractions for radiation, matter and dark energy. The chart rounds ordinary and dark matter to about 32% combined. This model uses 31.5%. The H₀ slider holds the fractions fixed to isolate the effect of the expansion rate. Changing H₀ here is a sensitivity test, not a new observational fit.</p>":""}
${link("https://arxiv.org/abs/1807.06209","Planck · model inputs ↗")} ${btn("Explore history","tab",4)}`}
function measure(a,H=67.4){
 let time=0,horizon=0;
 for(let j=0;j<5000;j++){
 const x=(j+.5)*a/5000,delta=14.507*a/5000/Math.sqrt(.000092+.315*x+.684908*x**4);
 time+=x*delta;horizon+=delta}
 return [time*67.4/H,2*a*horizon*67.4/H]
}
function expand(){
 $("share35").textContent=["5%","27%","68%"][$("ingredient").selectedIndex];
 $("evidence").textContent=["Gold · the atoms of stars, planets, gas and people. Even invisible cold gas counts.","Blue · unseen matter inferred from gravity, including galaxy motions and the bending of light. Its particles remain unidentified.","Violet · the name for whatever drives accelerated expansion. A constant energy density of space fits many observations."][$("ingredient").selectedIndex];
 const a=+$("factor").value,H=+$("hubbleValue")?.value||67.4,[age,width]=measure(a,H);
 $("age").innerHTML=row("Gold pair · million ly",Math.round(100*a))+row("Age · billion years",age.toFixed(3))+row("Time until today · billion years",(measure(1,H)[0]-age).toFixed(3))+row("Observable diameter then · billion ly",width.toFixed(1))+row("Diameter today · billion ly",measure(1,H)[1].toFixed(1))+(level===2?row("Emission redshift z",(1/a-1).toFixed(2)):"");
 $("spacePair").innerHTML=svg(`<path d="M${200-140*a} 75h${280*a}" stroke="#ffd093" stroke-dasharray="4 4"/>`+Array.from({length:70},(_,j)=>{
 const z=Math.sin(j*78)*a,x=j<2?(j?140:-140):Math.sin(j*377)*163/(1+z*.27),y=j<2?0:Math.cos(j*129)*64/(1+z*.27);
 return `<circle cx="${200+a*x}" cy="${75+a*y}" r="${j<2?5:1.8+z}" fill="${j<2?"#ffd093":"#89bff9"}" opacity="${j<2?1:.55+z*.3}"/>`}).join(""),150)
}

const terms={"AU":"Astronomical unit. Exactly 149,597,870.7 km, roughly the Earth–Sun distance.","ly":"A light-year is how far light travels in vacuum in a Julian year, about 9.46 trillion km.","c":"Light speed in vacuum, exactly 299,792.458 km/s.","g":"Acceleration due to gravity. One standard g equals 9.80665 m/s².","R☉":"Solar radius, about 695,700 km from centre to visible surface.","Rₛ":"Schwarzschild radius. The horizon radius of a nonspinning, uncharged black hole, 2GM/c².","arcsec":"An arcsecond is 1/3,600 of a degree. It measures a tiny angle.","Altitude":"Height above a reference surface. Add Earth’s radius for distance to its centre. ISS and Hubble altitudes here are typical examples, not live tracking.","Semimajor axis":"Half the longest diameter of an ellipse. It measures orbit size.","Proper time":"Time recorded by a clock along its own path.","Metric":"A rule for calculating intervals from differences in coordinates. In relativity the time term has the opposite sign to space.","Redshift":"Fractional increase in wavelength. Expansion, motion or gravity can cause it.","Mpc":"Megaparsec, about 3.26 million light-years.","Observation":"A measurement, such as recorded brightness. A calculation derives a value using assumptions. An illustration helps picture it. A hypothesis is a proposed explanation that can be tested."};
Object.assign(terms,{"Light-second":"The distance light travels in one second in a vacuum, about 300,000 km.","Parallax":"A nearby star appears to shift against distant stars as Earth changes position.","Luminosity":"The energy a source radiates each second. Its apparent brightness also depends on distance.","Horizon":"A boundary defined by what can send signals to an observer. A cosmic particle horizon and a black hole event horizon have different meanings.","Spacelike":"Too far apart in space for a light signal to connect the events in the available time.","Timelike":"There is enough time for a slower-than-light signal to connect the events.","Tidal force":"The difference in gravity between nearby places. It stretches or compresses an extended object.","Filament":"A long concentration of galaxies and matter between less dense regions.","Scale factor":"The relative size of an expanding region. With today set to 1, 0.5 means half today’s separation between two comoving galaxies.","Eccentricity":"Orbit shape. A circle has e = 0, an ellipse has 0 < e < 1, a parabola has e = 1 and a hyperbola has e > 1.","Scientific notation":"5.97 × 10²⁴ means 5.97 multiplied by ten 24 times. The raised number counts powers of ten.","Density":"Mass in a given volume. An object can be enormous yet have low density.","Escape speed":"The minimum initial speed needed to coast away without returning in a simple gravity model."});
function hints(){
 const words={0:["Density","Scientific notation"],1:["Light-second","Tidal force"],2:["AU","Semimajor axis","Eccentricity"],3:["Parallax","Luminosity"],4:["ly","Horizon"],5:["ly","Luminosity"],6:["ly","arcsec"],7:["Mpc","Redshift"],8:["Filament","Density"],9:["Scale factor","Horizon"]};
 const ids=page===0?words[i]:page===1?["Density","Scientific notation","Escape speed","Semimajor axis"]:page===2?["c","Light-second","Timelike","Spacelike","Metric","Proper time"]:page===3?["Scale factor","Redshift","Horizon","Mpc"]:page===4?["Redshift","Scale factor"]:page===6?["g","Luminosity"]:[];
 return ids.length?'<div class="definitions">'+ids.map(k=>btn(k,"define",k)).join("")+'<div id="definition" role="status"></div></div>':""
}
function glossary(){Object.assign(terms,window.terms25);return "<h2>Field glossary</h2>"+Object.entries(terms).map(([k,v])=>`<details><summary>${k}</summary><p>${v}</p></details>`).join("")+link(ein+"essentials/dictionary/","Einstein Online ↗")}
const update=[()=>$("fieldView")?.repaint?.(),stats,calc,expand,era,()=>{},demopaint];
function refresh(){
 d.querySelectorAll('input[type=range]').forEach(el=>$(el.id+"Out").value=el.value);
 update[page]()
}
const inputs=new Map();
function remember(){
for(const el of d.querySelectorAll("input[type=range],#flow,#track,#ingredient")){
 inputs.set((page===0?"chapter"+i:"lab")+el.id,el.value)
}}
function render(keep=false,grid=null){
 stopEra();eraFade=1;
 const prior=keep?[...d.querySelectorAll("input,select")].map(el=>[el.id,el.value]):[];
 clearInterval(timer);timer=null;
 Field.stopScene();
 d.innerHTML=`<header><div class="spread"><small>COSMOS / FIELD GUIDE</small>${btn("Close ×","close")}</div><div class="levels">${["Overview","In depth","Equations"].map((s,k)=>btn(s,"level",k,k===level)).join("")}</div><div class="tabs">${tabs.map((s,k)=>btn(s,"tab",k,k===page)).join("")}</div></header><article>${[lesson,compare,physics,universe,timeline,glossary,experiments][page]()}</article>`;
 if(grid)d.querySelector(".stops32").replaceWith(grid);
 if(page<2){
  d.querySelector(page===0?".plate":".compare34").insertAdjacentHTML("afterend",hints());
 }else{
  const article=d.querySelector('article'), title=article.querySelector('h2'), termsHTML=hints();
  article.className="study35 "+tabs[page].toLowerCase()+"35";
  if(termsHTML){
   const toolbar=document.createElement("div");
   toolbar.className="title35";
   title.before(toolbar);toolbar.append(title);
   toolbar.insertAdjacentHTML("beforeend",'<button data-terms aria-expanded="false" aria-controls="terms35">Key terms</button>');
   toolbar.insertAdjacentHTML("afterend",'<div id="terms35" hidden>'+termsHTML+'</div>');
  }
 }
 for(const el of d.querySelectorAll("input[type=range],#flow,#track,#ingredient")){
 const value=inputs.get((page===0?"chapter"+i:"lab")+el.id);if(value!==undefined)el.value=value
 }
 for(const [id,value] of prior)if($(id))$(id).value=value;
 d.scrollTop=0;refresh();window.guide25?.(d,page,terms);if(page===0&&d.open)Field.mount(i)
}
function pair(){[A,B]=[["Earth","Moon"],["Earth","Moon"],["Earth","Neptune"],["Proxima Centauri","Pleiades"],["Sagittarius A*","M87*"],["Andromeda","Large Magellanic Cloud"],["M87*","Andromeda"]][i]||["Andromeda","Triangulum"]}
function open(k){
 i=Math.max(0,stop);pair();page=k;
 const o=flight?.planet;
 if(o&&!data[o.name]&&o.name==="SN 1987A")i=5;
 if(o&&data[o.name]){A=o.name;B=o.name==="ISS"?"Hubble":o.name==="Hubble"?"ISS":(data[o.center]&&!data[A][dist]?o.center:null)||({"Earth":"Moon","Sun":"Earth","Proxima Centauri":"Sirius","Sirius":"Proxima Centauri","Sagittarius A*":"M87*","M87*":"Sagittarius A*","M31*":"Sagittarius A*","Andromeda":"Triangulum"}[A])||(data[A][dist]?"Andromeda":"Earth")}
 else if(o&&k===1)page=o.type==="spacecraft"?5:0;
 render();d.showModal();if(page===0)Field.mount(i);document.documentElement.classList.add("studying")
}
d.onclose=()=>{stopEra();Field.stopScene();clearInterval(timer);document.documentElement.classList.remove("studying")};
d.oninput=e=>{
 if(e.target.id==="epoch"){eraRunning=false;eraAge=0}
 remember();
 if(e.target.type==="search")return; if(e.target.id==="demo"){experiment=e.target.selectedIndex;render();d.querySelector(".studio35 .picks25 [aria-pressed=true]")?.focus({preventScroll:true});return}
 refresh()
};
d.onclick=e=>{
 const el=e.target.closest("button");if(!el)return;
 const x=el.dataset;if(el.closest(".atlas25"))return;
 if("rotate"in x||"resetfield"in x||"pulsefield"in x)return;
 if("pick"in x){pickWorld(x.pick);return}
 if("cancel"in x){pickWorld(null);return}
 if("world"in x){
  if($("catalog34").dataset.side==="0")A=x.world;else B=x.world;
  pickWorld(null);stats();return
 }
 if("swap"in x){if(!$("catalog34").hidden)pickWorld(null);[A,B]=[B,A];stats();el.focus({preventScroll:true});return}
 if("match"in x){B=x.match;stats();d.querySelector('[data-pick="1"]').focus({preventScroll:true});return}
 if("terms"in x){
  const panel=$("terms35");panel.hidden=!panel.hidden;
  el.setAttribute("aria-expanded",String(!panel.hidden));return
 }
 if("define"in x){$("definition").textContent=terms[x.define];return}
 if("experiment"in x){experiment=+x.experiment;page=6}
 if("close"in x)return d.close();
 if("level"in x){level=+x.level;save();window.studyText()}
 if("tab"in x)page=+x.tab;
 if("ruler"in x){
  const note=$("rulerNote33");
  note.hidden=!note.hidden;
  el.setAttribute("aria-expanded",String(!note.hidden));
  return
 }
 if("stops"in x){
  d.querySelector('.stops32 [aria-current]').focus({preventScroll:true});
  d.scrollTo({top:0,behavior:journeyMotion.matches?'instant':'smooth'});
  return
 }
 if("step"in x){const k=+x.step;if(k===10)page=4;else if(k<0)page=2;else if(page===0)return changeStop(k,!!el.closest(".stops32"),e.detail>0);else{i=k;pair()}}





 if("visit"in x||"lab"in x){
 if(window.enterLab&&x.lab){d.close();window.enterLab(x.lab,i,page,level);return}
 if(window.leaveLab)window.leaveLab();
 d.close();if(flight)finishFlight();releaseTravel();
 if(x.lab){const chapterAtLaunch=i;const back=$(x.lab).querySelector(".study");back.textContent="← Return to "+stages[i][0];back.onclick=()=>{i=chapterAtLaunch;pair();page=0;render();d.showModal();Field.mount(i);document.documentElement.classList.add("studying");back.textContent=x.lab==="laboratory"?"Compare worlds":"Dimensions & maths";back.onclick=()=>open(+back.dataset.study)};$(x.lab).scrollIntoView();return}
 scrollToStop(i,true);updateJourney();drawSky(i);scene.focus({preventScroll:true});return}
 if("movie"in x){
 if(epoch===7){$("epoch").value=1;remember();refresh()}
 eraRunning=!eraRunning;movieLabel();runMovie();return
 }
 if("tempo"in x){eraSpeed=eraSpeed===1?2:eraSpeed===2?.5:1;el.textContent=eraSpeed+"×";movieLabel();return}
 if("earlier"in x||"later"in x){eraRunning=false;$("epoch").value=epoch+("earlier"in x?0:2);remember();return refresh()}
 if("play"in x){
 const end=()=>{clearInterval(timer);timer=null;el.textContent="Play expansion"};
 if(timer)return end();
 if(+$("factor").value>=1)$("factor").value=.01;
 el.textContent="Pause";refresh();timer=setInterval(()=>{$("factor").stepUp();remember();refresh();if(+$("factor").value>=1)end()},85);return}
 render("level"in x);
 d.querySelector('[aria-pressed=true][data-'+("level"in x?"level":"tab")+']')?.focus({preventScroll:true})
};
for(const [id,t,k] of [["scaleTitle","Units & glossary",5],["labTitle","Compare worlds",1],["spacetimeTitle","Dimensions & maths",2],["galaxyGuide","Learn about expansion",3]]){
 const target=$(id);if(target)(id==="galaxyGuide"?target.querySelector("h2"):target)?.insertAdjacentHTML("afterend",`<button class="study" data-study="${k}">${t}</button>`)}
document.querySelectorAll("[data-study]").forEach(el=>el.onclick=()=>open(+el.dataset.study));
window.studyText=()=>{
 if(stop<0||((stop===1||stop===2)&&scaleView))return;
 storyChapter(stop);
 if(stop===0)return;
 if(level===1)$("description").textContent=Field.notes[stop].split(". ")[0].replace(/\.$/,"")+".";
 if(level===2)$("description").textContent=lessons[stop][2].split(". ")[0].replace(/\.$/,"")+"."
};
window.openReading=(k,index,depth)=>{if(depth!==undefined){level=depth;save()}i=index;pair();page=k;render();d.showModal();if(page===0)Field.mount(i);document.documentElement.classList.add("studying")};
window.studyText()
})();

