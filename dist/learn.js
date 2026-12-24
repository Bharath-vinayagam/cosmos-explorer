(()=>{
"use strict";
const lessons=[
["A diameter runs through the centre from one side to the other. About four Moons would fit across Earth.","Compare Earth with the Moon. Does four times the diameter mean four times the volume?","Earth bulges at the equator. Its equatorial diameter is about 12,756 km. The mean diameter here describes a sphere of equal volume. Volume scales as diameter cubed.","Which measurement passes through the centre and reaches both sides?","Diameter","Radius","A radius only reaches from the centre to one side."],
["Even a radio message has a speed limit. A reply from the Moon takes a little over two and a half seconds, even with no thinking time.","Double the one-way time. Send the Moon pulse in real time. Then select the Sun and watch its much longer trip compressed into six seconds.","Using mean centre separation, 384,400 km ÷ 299,792.458 km/s ≈ 1.282 s. The orbit is elliptical, so the actual delay varies. Surface stations also shorten the path.","How long for a signal there and straight back?","About 2.56 seconds","About 1.28 seconds","Each leg takes about 1.28 seconds at the mean separation."],
["A planet falls toward the Sun while moving sideways fast enough to keep missing it. That continuous fall is an orbit.","Compare Earth and Neptune. Neptune travels farther and moves more slowly. Try reducing sideways speed in Orbit lab.","The semimajor axis a is half the long axis of an ellipse. For small bodies around the Sun, period in Earth years ≈ a in AU raised to 3/2. At 30.07 AU this gives about 165 years.","What does 30.07 AU describe?","Neptune’s orbital semimajor axis","Neptune’s diameter","One AU is about the Earth–Sun distance. The number describes the orbit."],
["Proxima is one star. The Pleiades are a group of young stars. Orion Nebula is gas and dust where new stars form.","Compare Proxima with the Pleiades. Rotate Orion. Which details would a single telescope image leave uncertain?","Nearby stars shift against distant ones as Earth orbits. Distance in parsecs ≈ 1 / parallax in arcseconds for well measured parallaxes. The map arrangement and cloud depth are illustrative.","What can a telescope image directly show?","Brightness across the sky","Exact depth of every gas cloud","We measure light. Turning a projected image into a volume requires assumptions."],
["Our Sun is one star inside a galaxy. We see the Milky Way as a band because we look along its crowded disk.","Compare 26,000 years of light travel from the centre with about 100,000 across the stellar disk.","The faint halo extends beyond the bright disk. Orbits of stars near Sagittarius A* reveal mass through their speeds and paths. A black hole’s dark shadow is larger than its horizon because light bends.","Is 100,000 light-years our distance to the centre?","No, it’s a disk width","Yes, it’s our distance","We are inside the disk, well away from its edge."],
["Gravity binds a family of galaxies called the Local Group. Andromeda is a neighbour, but its light still takes millions of years to reach us.","Compare Andromeda with the Large Magellanic Cloud. Then find SN 1987A there. The flash reached old gas before the expanding debris did.","Pulsating stars reveal distances through a link between period and luminosity. Dust, depth within a galaxy and measurement uncertainty affect estimates. Supernova dates mark light arriving here. Motion between observations is reconstructed.","What happened in February 1987?","The flash arrived here","The star exploded that year","The light had travelled for roughly 168,000 years."],
["M87 is a galaxy in the Virgo Cluster. Its light travelled for roughly 54 million years to reach Earth.","Trace light from a distant galaxy past a foreground cluster to Earth. Gravity bends the path so the background image may appear stretched.","Lensing constrains mass projected along the line of sight. Inferring a 3D distribution requires a model. The demonstration arcs illustrate an effect, not a photograph of Virgo.","What is 54 million light-years measuring?","Earth to M87","Virgo’s width","The endpoints are Earth and M87."],
["Galaxies drift under gravity as space expands. Mapping those drifts reveals a region called Laniakea.","Switch the arrows below. Compare expansion away from a reference point with extra motion toward a dense region.","At low redshift, radial speed ≈ H₀ × distance + peculiar velocity. Subtracting the expansion estimate reveals local flows. Inferred boundaries depend on the distances and flow model.","Do all galaxies in this region form one bound object?","No","Yes","A shared flow pattern does not guarantee a gravitationally bound future."],
["Gravity gathers matter into long strands called filaments. Less crowded spaces between them are voids.","Compare two equal volumes below. Count the dots. How would the comparison change if one box were twice as big?","Density is mass per volume. Density contrast δ = (ρ − mean density) / mean density. Galaxy counts trace matter imperfectly because galaxies differ in mass and visibility.","What does one billion light-years label here?","The example field width","The size of every void","The illustrated field contains many structures of different sizes."],
["We see light from the past. While that light travelled, space stretched. The regions that sent the earliest signals are now much farther away.","Play the expansion model. Follow the same two galaxies, then compare elapsed time with the diameter today.","Redshift z tracks stretching via 1 + z = 1/a for freely travelling light with today’s scale factor 1. Lookback time measures elapsed time. Comoving distance factors out expansion. The oldest freely travelling microwave light comes from a little inside the particle horizon.","Why is the observable radius larger than 13.8 billion light-years?","Space expanded during travel","Light locally exceeded its speed limit","The present separation grew while the light travelled at c."]]
const nasa="https://science.nasa.gov/",jpl="https://ssd.jpl.nasa.gov/",ein="https://www.einstein-online.info/en/";
const sources=[jpl+"planets/phys_par.html",jpl+"sats/elem/",nasa+"solar-system/orbits-and-keplers-laws/",nasa+"solar-system/cosmic-distances/",deepSky[4].source,andromedaSource,nasa+"mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-87/","https://doi.org/10.1038/nature13674",nasa+"dark-matter/",nasa+"exoplanets/what-is-the-universe/"];
let level=0,done=[],page=0,i=0,A="Earth",B="Moon",timer,epoch=5;
try{const state=JSON.parse(localStorage.cosmosStudy);level=state.level;done=state.done}catch{}
const save=()=>{try{localStorage.cosmosStudy=JSON.stringify({level,done})}catch{}};
const d=document.createElement("dialog");d.id="academy";d.setAttribute("aria-label","COSMOS learning guide");document.body.append(d);
const tabs=["Journey","Compare","Spacetime","Universe","Timeline","Glossary"];
const btn=(t,key,v="",on=false)=>`<button data-${key}="${v}" ${on?'aria-pressed="true"':''}>${t}</button>`;
const row=(a,b)=>`<div class="pair"><span>${a}</span><b>${b}</b></div>`;
const link=(s,t="How we know ↗")=>`<a href="${s}" target="_blank" rel="noopener">${t}</a>`;
const select=(id,label,list,v)=>`<label>${label}<select id="${id}">${list.map(x=>`<option ${x===v?"selected":""}>${x}</option>`).join("")}</select></label>`;
const range=(id,label,min,max,step,v)=>`<label for="${id}">${label} <output id="${id}Out">${v}</output><input id="${id}" aria-label="${label}" type="range" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
const svg=(s,h=165)=>`<svg aria-hidden="true" viewBox="0 0 400 ${h}">${s}</svg>`;
function lesson(){
const [plain,experiment,math,q,right,wrong,why]=lessons[i],stage=stages[i];
return `<div class="spread">${select("chapter","Guided journey",stages.map(s=>s[0]),stage[0])}<div><small>${done.length} / 10 checks passed</small><progress aria-label="Completed chapters" value="${done.length}" max="10"></progress></div></div>
<h2>${stage[0]}</h2>${flight?.planet && !data[flight.planet.name] && (i===stop||i===5&&flight.planet.name==="SN 1987A")?`<div class="box"><small>${flight.planet.name} · ${flight.planet.kind}</small><p>${flight.planet.note||flight.planet.description||"Use the 3D view to inspect this example."}</p> ${flight.planet.source?link(flight.planet.source):""}</div>`:""}<p>${plain}</p>${row(stage[4],stage[3])}<small>${stage[6]} · ${link(sources[i])}</small>
${level?`<p><b>Try it</b> · ${experiment}</p>`:""}
${level===2?`<p class="box">${math}</p>`:""}
${i===7?select("flow","Illustrative velocity arrows",["Expansion","Local drift","Combined"],"Expansion")+'<div id="arrows"></div>':""}
${i===8?svg([30,5].map((n,k)=>`<rect x="${30+k*200}" y="8" width="140" height="115" stroke="#5795ce" fill="none"/>`+Array.from({length:n},(_,j)=>`<circle cx="${40+k*200+j*47%118}" cy="${17+j*37%95}" r="3" fill="#98dbff"/>`).join("")).join(""),130)+row("Filament · 30 dots","Void · 5 dots")+'<small>Illustration · same volume, six times as many tracers</small>':""}
<div class="line">${btn("Visit in 3D","visit",i)}${btn(i===9?"Play expansion":"Compare objects","tab",i===9?3:1)}${i===2?btn("Orbit lab","lab","laboratory"):""}</div>
<section class="box"><small>${done.includes(i)?"✓ Completed":"Quick check"}</small><h3>${q}</h3><div class="line">${[0,1].map(j=>btn(j===([1,0,1,1,0,1,0,0,1,0][i])?right:wrong,"answer",j)).join("")}</div><p role="status" id="feedback"></p></section>
<div class="spread">${btn(i?"← Previous":"Time & gravity","step",i?i-1:-1)}${btn(i===9?"Cosmic history →":stages[i+1][0]+" →","step",i+1)}</div>`}
function arrows(){
const k=$("flow").selectedIndex;
$("arrows").innerHTML=svg([60,140,240,320].map(x=>{let v=(k===1?0:(x-200)*.26)+(k===0?0:Math.sign(275-x)*26);return `<g transform="translate(${x} 45) scale(${Math.sign(v)} 1)" fill="#87deff"><circle r="4"/><path stroke="#87deff" d="M0 0H${Math.abs(v)}l-5 -4m5 4l-5 4" fill="none"/></g>`}).join("")+'<circle cx="275" cy="45" r="12" fill="#ffc591" opacity=".65"/>',80)+"<small>Reference at centre · gold marks a mass concentration</small>"}
const data={},mu=[22032,324859,398600,42828,126686534,37931207,5793951,6835100],moonGM=[4902.8,.00071,.000096,5959.9,3202.7,9887.8,7179.3,7.21,8978,226.9,1428.5];
function body(o,m,spin,temp){
 const r=o.diameter/2;
 data[o.name]={"Diameter · km":o.diameter,"Mass · kg":m/6.6743e-20,"Gravity · m/s²":1000*m/r**2,"Escape speed · km/s":Math.sqrt(2*m/r),"Density · g/cm³":m/6.6743e-20/(4*Math.PI*r**3/3)/1e12,"Spin · Earth days":spin,"Orbit · Earth days":o.days,"Orbit size · km":o.distance||(o.a?o.a*AU:undefined),"Mean temperature · °C":temp,around:o.center||"Sun",source:o.center?jpl+"sats/phys_par/sep.html":sources[0]}
}
planetCatalog.forEach((o,j)=>body(o,mu[j],[58.65,243,.9973,1.026,.414,.444,.718,.671][j],[167,464,15,-65,-110,-140,-195,-200][j]));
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
const names=Object.keys(data),fmt=x=>Math.abs(x)>=1e9||Math.abs(x)<.001?x.toExponential(2):x.toLocaleString("en",{maximumSignificantDigits:4});
function compare(){return `<h2>Compare worlds</h2><p>${level?"Change either object. Only shared measurements are plotted. Each bar pair has its own scale.":"Choose two objects. The longer bar shows the larger value for that measurement."}</p><div class="spread">${select("worldA","First object",names,A)}${select("worldB","Second object",names,B)}</div><div id="stats"></div>`}
function stats(){
 A=$("worldA").value;B=$("worldB").value;
 const a=data[A],b=data[B],keys=Object.keys(a).filter(k=>Number.isFinite(a[k])&&Number.isFinite(b[k]));
 $("stats").innerHTML=`<small>${[A,B].map(n=>link(data[n].source,n+" ↗")+" · "+(data[n].class||"orbits "+data[n].around)).join("<br>")}</small>`+
 (keys.length?keys.map(k=>{
 const x=a[k],y=b[k],m=Math.max(x,y),positive=Math.min(x,y)>0&&!k.includes("°C");
 return `<div class="metric"><small>${k}${positive&&level?" · first ÷ second ≈ "+fmt(x/y):""}</small>${row(fmt(x),fmt(y))}${positive?`<div class="bars"><i style="width:${100*x/m}%"></i><i style="width:${100*y/m}%"></i></div>`:""}</div>`}).join(""):"<p>No shared measurements. Pair two planets, two black holes or two distant objects.</p>")+
 `<p>${keys.includes("Altitude · km")?"Typical examples, not live positions. Height above the surface changes over time. Add about 6,371 km to estimate the distance from Earth’s centre.":keys.includes(dist)?"Approximate distance from Earth or the Sun on interstellar scales. Black hole masses are inferred from motion or imaging. Stellar values are rounded, and luminosity means total energy emitted per second.":"Bars start at zero. Blue shows the first body, gold the second. Orbit size is the semimajor axis around each named parent. Spin is the length of a rotation, ignoring direction."}</p>`+
 (keys.includes("Diameter · km")?`<p>Calculated for spheres of mean radius, ignoring spin and terrain. Moons assume synchronous spin. The Sun rotates faster at its equator. ${link(nasa+"resource/solar-system-temperatures/","Planet temperatures ↗")} refer to surfaces or the one-bar pressure level on giants.</p>${level===2?"<p class='box'>With gravitational parameter μ = GM and radius r, acceleration g = μ/r² and escape speed = √(2μ/r). Density = mass / (4πr³/3). Values use rounded inputs. Irregular moons can differ strongly from this approximation.</p>":""}`:"")
}

function physics(){return `<h2>Where meets when</h2><p>To meet someone you need a place and a time. Three directions locate the place. Together with time they define an event.</p>
<div class="box">${range("dims","Spatial dimensions",0,4,1,3)}<div id="cube"></div>${range("angle","Projection angle in degrees",0,360,1,32)}<p>A fourth spatial direction is a mathematical possibility. The fourth coordinate of ordinary spacetime is time. Extra spatial dimensions remain unconfirmed.</p></div>
<h3>Can a signal connect two events?</h3><p>Event A is here at time zero. Move B below. Light travels one light-second each second.</p>
<div class="spread">${range("dt","B time · seconds",-8,8,.5,2)}${range("dx","X · light-seconds",-6,6,.5,3)}${range("dy","Y · light-seconds",-6,6,.5,0)}${range("dz","Z · light-seconds",-6,6,.5,0)}</div><div id="result"></div>
${level===2?`<div class="box"><h3>Flat spacetime metric</h3><pre>      −1   0   0   0
η =    0   1   0   0
       0   0   1   0
       0   0   0   1</pre>In coordinates (ct, x, y, z), multiplying the displacement by this matrix and taking the dot product with the displacement gives Δs² = −(cΔt)² + Δx² + Δy² + Δz². For a straight timelike path, proper time = √(−Δs²)/c. Gravity can make the metric vary across spacetime.</div>`:""}
<h3>Two clocks reunite</h3><p>Predict how many years the ship records at 80% of light speed, then move the slider to check.</p>${range("shipSpeed","Ship speed · fraction of light speed",0,.99,.01,.8)}<div id="clocks"></div><p>Each traveller feels their own clock tick normally. Compare after two equal legs with an instant turnaround and no gravity. ${level===2?"Ship time = station time × √(1 − v²/c²). At 0.8c the factor is 0.6. Apply it separately on each leg.":""}</p>
<details><summary>Check your prediction · 0.8c</summary><p>Six ship years. Each five-year leg takes three years on the moving clock because √(1 − 0.8²) = 0.6. The turnaround takes no time in this model.</p></details><h3>What changes with perspective?</h3><p>Two flashes simultaneous in the station frame can occur at different times in a moving frame. For flashes three light-seconds apart along the ship’s outward path, the ship assigns the forward flash an earlier time when moving. ${level===2?"Δt′ = γ(Δt − vΔx/c²), where γ = 1/√(1 − v²/c²).":""}</p>
<h3>Gravity in a lift</h3><p>In a freely falling lift you float. In a tiny cabin, this feels like drifting in empty space. Over larger distances, different pulls on your head and feet reveal tidal gravity. A passing gravitational wave alternately stretches one direction and compresses the other.</p><div id="wave"></div>${range("phase","Wave phase · exaggerated strain",0,360,5,70)}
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
 $("cube").innerHTML=svg(points.map(([x,y],j)=>points.map(([u,v],k)=>j<k&&Number.isInteger(Math.log2(j^k))?`<path d="M${x} ${y}L${u} ${v}" stroke="${j^k^8?"#78baff":"#ffca88"}"/>`:"").join("")+`<circle cx="${x}" cy="${y}" r="3" fill="white"/>`).join(""),200)+row(["Point","Line segment","Square","Cube","Tesseract · projected"][n],points.length+" vertices");
 const t=num("dt"),r2=num("dx")**2+num("dy")**2+num("dz")**2,r=Math.sqrt(r2),s=r2-t*t,v=num("shipSpeed");
 $("result").innerHTML=svg(`<path d="M120 10L280 170H120L280 10Z" fill="#22496e" stroke="#81cffe"/><path d="M200 0V180M80 90H320" stroke="#8295ad"/><circle cx="200" cy="90" r="4" fill="white"/><circle cx="${200+10*r}" cy="${90-10*t}" r="5" fill="#ffc47d"/>`,180)+
 "<small>Diagram · time ↑ · separation → · A white, B gold</small>"+row("Light needs",r.toFixed(2)+" s")+row(!r&&!t?"Same event":s>0?"Spacelike":s<0?"Timelike":"Lightlike",!r&&!t?"Coincident":s>0?"No signal possible":(t>0?"A → B":"B → A")+(s===0?" at c":" below c"))+(level===2?row("Δs² · light-seconds²",r2+" − "+t*t+" = "+s):"");
 const f=Math.sqrt(1-v*v);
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
function timeline(){return `<h2>A history of the universe</h2><small>Reconstruction · steps mark milestones · unequal time intervals</small>${range("epoch","Milestone",1,8,1,epoch+1)}<div id="era"></div><div class="line">${btn("Earlier","earlier")}${btn("Later","later")}${btn("See expansion","tab",3)}</div>${link(nasa+"mission/webb/early-universe/","Webb · early universe ↗")}`}
function era(){epoch=+$("epoch").value-1;const [time,title,plain,more]=history[epoch];$("era").innerHTML=`<div class="box"><small>${time}${epoch<7?" after the Big Bang":" · projection"}</small><h3>${title}</h3><p>${plain}</p>${level||epoch===0||epoch===7?"<p>"+more+"</p>":""}</div>`;d.querySelector("[data-earlier]").disabled=!epoch;d.querySelector("[data-later]").disabled=epoch===7}
function universe(){return `<h2>What fills the universe?</h2><small>Model · estimated share of total energy today · rounded</small><div class="spread"><div class="pie"></div><div>${select("ingredient","Explore a slice",["Ordinary matter · 5%","Dark matter · 27%","Dark energy · 68%"],"Dark matter · 27%")}<p id="evidence"></p></div></div>${link(nasa+"dark-matter/","NASA · cosmic inventory ↗")}
<h3>How far can we see?</h3><p>Follow the same two gold galaxies in an expanding region. Their separation grows even if neither moves through its local space. Gravity can hold nearby systems together.</p>
<div class="box"><div id="spacePair"></div>${range("factor","Scale relative to today",.01,1,.01,1)}${btn("Play expansion","play")}<div id="age"></div></div>
<p>Imagine adding up every small step a light signal could take since the beginning. Earlier steps have stretched. Their lengths measured today add up to about 46 billion light-years in each direction. This limit is called the particle horizon.</p>
${level?"<p>The pair is an illustration. The numbers below it describe the whole model universe. The horizon is a causal limit. Light was trapped in hot plasma until about 380,000 years after the Big Bang.</p>":""}
${level===2?"<p>Flat expansion model with H₀ = 67.4 km/s/Mpc, matter fraction 0.315, radiation 0.000092 and the remainder constant dark energy. E(a)² = Ωᵣ/a⁴ + Ωₘ/a³ + ΩΛ. Age integrates da/(aH₀E). The physical horizon radius at scale a multiplies the integral of c da/(a²H₀E) by a. Rounded chart shares above use a simplified split.</p>":""}
${link("https://arxiv.org/abs/1807.06209","Planck · model inputs ↗")} ${btn("Explore history","tab",4)}`}
function measure(a){
 let time=0,horizon=0;
 for(let j=0;j<5000;j++){
 const x=(j+.5)*a/5000,delta=14.507*a/5000/Math.sqrt(.000092+.315*x+.684908*x**4);
 time+=x*delta;horizon+=delta}
 return [time,2*a*horizon]
}
function expand(){
 $("evidence").textContent=["Gold · the atoms of stars, planets, gas and people. Even invisible cold gas counts.","Blue · unseen matter inferred from gravity, including galaxy motions and the bending of light. Its particles remain unidentified.","Violet · the name for whatever drives accelerated expansion. A constant energy density of space fits many observations."][$("ingredient").selectedIndex];
 const a=+$("factor").value,[age,width]=measure(a);
 $("age").innerHTML=row("Age · billion years",age.toFixed(3))+row("Time until today · billion years",(measure(1)[0]-age).toFixed(3))+row("Observable diameter then · billion ly",width.toFixed(1))+row("Diameter today · billion ly",measure(1)[1].toFixed(1))+(level===2?row("Emission redshift z",(1/a-1).toFixed(2)):"");
 $("spacePair").innerHTML=svg(`<path d="M${200-140*a} 75h${280*a}" stroke="#ffd093" stroke-dasharray="4 4"/>`+Array.from({length:70},(_,j)=>{
 const z=Math.sin(j*78)*a,x=j<2?(j?140:-140):Math.sin(j*377)*163/(1+z*.27),y=j<2?0:Math.cos(j*129)*64/(1+z*.27);
 return `<circle cx="${200+a*x}" cy="${75+a*y}" r="${j<2?5:1.8+z}" fill="${j<2?"#ffd093":"#89bff9"}" opacity="${j<2?1:.55+z*.3}"/>`}).join(""),150)
}

const terms={"AU":"Astronomical unit. Exactly 149,597,870.7 km, roughly the Earth–Sun distance.","ly":"A light-year is how far light travels in vacuum in a Julian year, about 9.46 trillion km.","c":"Light speed in vacuum, exactly 299,792.458 km/s.","g":"Acceleration due to gravity. One standard g equals 9.80665 m/s².","R☉":"Solar radius, about 695,700 km from centre to visible surface.","Rₛ":"Schwarzschild radius. The horizon radius of a nonspinning, uncharged black hole, 2GM/c².","arcsec":"An arcsecond is 1/3,600 of a degree. It measures a tiny angle.","Altitude":"Height above a reference surface. Add Earth’s radius for distance to its centre. ISS and Hubble altitudes here are typical examples, not live tracking.","Semimajor axis":"Half the longest diameter of an ellipse. It measures orbit size.","Proper time":"Time recorded by a clock along its own path.","Metric":"A rule for calculating intervals from differences in coordinates. In relativity the time term has the opposite sign to space.","Redshift":"Fractional increase in wavelength. Expansion, motion or gravity can cause it.","Mpc":"Megaparsec, about 3.26 million light-years.","Observation":"A measurement, such as recorded brightness. A calculation derives a value using assumptions. An illustration helps picture it. A hypothesis is a proposed explanation that can be tested."};
function glossary(){return "<h2>Field glossary</h2>"+Object.entries(terms).map(([k,v])=>`<details><summary>${k}</summary><p>${v}</p></details>`).join("")+link(ein+"essentials/dictionary/","Einstein Online ↗")}
const update=[()=>{if(i===7)arrows()},stats,calc,expand,era,()=>{}];
function refresh(){
 d.querySelectorAll('input[type=range]').forEach(el=>$(el.id+"Out").value=el.value);
 update[page]()
}
function render(keep=false){
 const prior=keep?[...d.querySelectorAll("input,select")].map(el=>[el.id,el.value]):[];
 clearInterval(timer);timer=null;
 d.innerHTML=`<header><div class="spread"><small>COSMOS / FIELD GUIDE</small>${btn("Close ×","close")}</div><div class="levels">${["Beginner","Explorer","Advanced"].map((s,k)=>btn(s,"level",k,k===level)).join("")}</div><div class="tabs">${tabs.map((s,k)=>btn(s,"tab",k,k===page)).join("")}</div></header><article>${[lesson,compare,physics,universe,timeline,glossary][page]()}</article>`;
 for(const [id,value] of prior)if($(id))$(id).value=value;
 d.scrollTop=0;refresh()
}
function pair(){[A,B]=[["Earth","Moon"],["Earth","Moon"],["Earth","Neptune"],["Proxima Centauri","Pleiades"],["Sagittarius A*","M87*"],["Andromeda","Large Magellanic Cloud"],["M87*","Andromeda"]][i]||["Andromeda","Triangulum"]}
function open(k){
 i=Math.max(0,stop);pair();page=k;
 const o=flight?.planet;
 if(o&&!data[o.name]&&o.name==="SN 1987A")i=5;
 if(o&&data[o.name]){A=o.name;B=o.name==="ISS"?"Hubble":o.name==="Hubble"?"ISS":(data[o.center]&&!data[A][dist]?o.center:null)||({"Earth":"Moon","Sun":"Earth","Proxima Centauri":"Sirius","Sirius":"Proxima Centauri","Sagittarius A*":"M87*","M87*":"Sagittarius A*","M31*":"Sagittarius A*","Andromeda":"Triangulum"}[A])||(data[A][dist]?"Andromeda":"Earth")}
 else if(o&&k===1)page=o.type==="spacecraft"?5:0;
 render();d.showModal();document.documentElement.classList.add("studying")
}
d.onclose=()=>{clearInterval(timer);document.documentElement.classList.remove("studying")};
d.oninput=e=>{
 if(e.target.id==="chapter"){i=e.target.selectedIndex;pair();render();$("chapter").focus();return}
 refresh()
};
d.onclick=e=>{
 const el=e.target.closest("button");if(!el)return;
 const x=el.dataset;
 if("close"in x)return d.close();
 if("level"in x){level=+x.level;save();window.studyText()}
 if("tab"in x)page=+x.tab;
 if("step"in x){const k=+x.step;if(k===10)page=4;else if(k<0)page=2;else{i=k;pair()}}
 if("answer"in x){
 const ok=el.textContent===lessons[i][4];
 $("feedback").textContent=(ok?"Correct. ":"Try again. ")+lessons[i][6];
 if(ok&&!done.includes(i)){done.push(i);save();const p=d.querySelector("progress");p.value=done.length;p.previousElementSibling.textContent=done.length+" / 10 checks passed"}
 return}
 if("visit"in x||"lab"in x){
 d.close();if(flight)finishFlight();releaseTravel();
 if(x.lab){$(x.lab).scrollIntoView();return}
 scrollToStop(i,true);updateJourney();drawSky(i);scene.focus({preventScroll:true});return}
 if("earlier"in x||"later"in x){$("epoch").value=epoch+("earlier"in x?0:2);return refresh()}
 if("play"in x){
 const end=()=>{clearInterval(timer);timer=null;el.textContent="Play expansion"};
 if(timer)return end();
 if(+$("factor").value>=1)$("factor").value=.01;
 el.textContent="Pause";refresh();timer=setInterval(()=>{$("factor").stepUp();refresh();if(+$("factor").value>=1)end()},85);return}
 render("level"in x);
 d.querySelector('[aria-pressed=true][data-'+("level"in x?"level":"tab")+']')?.focus({preventScroll:true})
};
for(const [id,t,k] of [["scaleTitle","Units & glossary",5],["labTitle","Compare worlds",1],["spacetimeTitle","Dimensions & maths",2],["galaxyGuide","Learn about expansion",3]]){
 const target=$(id);if(target)(id==="galaxyGuide"?target.querySelector("h2"):target)?.insertAdjacentHTML("afterend",`<button class="study" data-study="${k}">${t}</button>`)}
document.querySelectorAll("[data-study]").forEach(el=>el.onclick=()=>open(+el.dataset.study));
window.studyText=()=>{
 if(stop<0||((stop===1||stop===2)&&scaleView))return;
 storyChapter(stop);
 if(level===1)$("description").textContent=lessons[stop][1];
 if(level===2)$("description").textContent=lessons[stop][2].split(". ")[0].replace(/\.$/,"")+"."
};
window.studyText()
})();

