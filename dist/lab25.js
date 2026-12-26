(()=>{
const by=id=>document.getElementById(id),Q=s=>document.querySelector(s),pi=Math.PI,T=pi*2,co=Math.cos,si=Math.sin;
const photos={},ngc=[[0.32,24.4,35.9,0,63.28],[0.64,43.3,16.3,0,73.66],[0.96,45.5,16.1,0,78.98],[1.28,58.5,15.4,0.35,82.7],[1.61,68.8,7.61,0.15,84.22],[1.93,76.9,10.3,-0.05,83.17],[2.24,82,8.09,-0.47,87.04],[2.57,86.9,7.6,-0.95,88.91],[2.89,97.6,3.03,-1.43,88.98],[3.21,100,5.31,-1.14,93.81],[3.54,107,7.51,-0.39,101.22],[3.85,113,7.32,0.36,108.53],[4.17,117,5.21,1.52,115.51],[4.5,119,5.67,3.07,120.51],[4.82,127,5.39,4.63,125.42],[5.15,132,4.34,6.02,129.4],[5.46,134,2.36,7.16,133.15],[5.78,137,0.89,8.31,136.45],[6.1,140,2.84,9.46,139.41],[6.43,142,0.88,10.61,141.85],[6.74,144,1.23,11.77,142.32],[7.06,146,1.57,12.87,140.94],[8.04,147,3,16.39,135.68],[9.04,148,3,20.03,130.79],[10.04,152,2,23.68,128.1],[11.04,155,2,27.08,126.67],[12.05,156,2,30.11,124.98],[14.05,157,2,34.48,118.12],[16.07,153,2,36.43,108.22],[18.13,153,2,37.76,101.1],[20.05,154,2,39.83,96.4],[22.12,153,2,40.92,91.56],[24.03,150,2,41.77,87.03],[26.1,149,2,43.71,82.67],[28.16,148,2,45.41,79.06],[30.08,146,2,45.29,76.07],[32.14,147,2,44.56,73.27],[34.06,148,2,44.81,70.91],[36.12,148,2,45.9,68.62],[38.19,149,2,46.75,66.59],[40.1,150,2,47.48,64.84],[42.17,150,3,48.93,63.1],[44.08,149,3,47.84,61.63]],cache26={};
let sky,waiting=false;
const lookup={
'Telescope':'https://chandra.harvard.edu/photo/2017/crab/more.html',
'Microwave sky':'https://lambda.gsfc.nasa.gov/product/wmap/dr5/ilc_map_get.html',
'Rotation curves':'https://astroweb.cwru.edu/SPARC/','Dark halo':'https://astroweb.cwru.edu/SPARC/',
'Open questions':'https://home.cern/science/physics/','Merging holes':'https://www.ligo.caltech.edu/page/what-are-gw',
'Einstein ring':'https://science.nasa.gov/image-detail/einstein-ring-lrg-3-757/',
'Star colours':'https://science.nasa.gov/universe/stars/types/','Tesseract':'https://www.einstein-online.info/en/','Doppler shift':'https://science.nasa.gov/ems/09_visiblelight/'};
function loadSky(){
 if(waiting)return;waiting=true;
 fetch('wmap9.bin').then(a=>a.arrayBuffer()).then(a=>{if(a.byteLength===524288)sky=new Uint8Array(a)}).catch(()=>{waiting=false})
}
function tempColor(K){
 // Approximate blackbody chromaticity in CIE xy, mapped to display RGB.
 let x=K<=4000?-.2661239e9/K**3-.234358e6/K**2+.8776956e3/K+.17991:-3.0258469e9/K**3+2.1070379e6/K**2+.2226347e3/K+.24039,
 y=K<=4000?-.9549476*x**3-1.37418593*x*x+2.09137015*x-.16748867:3.081758*x**3-5.8733867*x*x+3.75112997*x-.37001483,
 X=x/y,Z=(1-x-y)/y,C=[3.2406*X-1.5372-.4986*Z,-.9689*X+1.8758+.0415*Z,.0557*X-.204+1.057*Z];
 return '#'+C.map(v=>Math.round(255*Math.pow(Math.max(0,v)/Math.max(...C),1/2.2)).toString(16).padStart(2,'0')).join('')
}
const universe26=Array.from({length:4001},(_,i)=>[i/4000,0,0]);
for(let j=1;j<=4000;j++){let a=(j-.5)/4000,h=14.507/4000/Math.sqrt(.000092+.315*a+.684908*a**4);universe26[j][1]=universe26[j-1][1]+a*h;universe26[j][2]=universe26[j-1][2]+h}
const questions=[
['Dark matter','Observed effects','Stellar motions and lensing point to excess gravity. The identity of the unseen matter remains unknown.'],
['Dark energy','Inferred','Supernova distances and other measurements indicate accelerated expansion. A constant vacuum density is one possible explanation.'],
['Quantum gravity','Open question','How does gravity behave when quantum fluctuations of geometry become important? No complete theory has been verified.'],
['Black hole information','Open question','A thermal description of evaporation appears to lose information. Quantum evolution normally preserves it. How is the information encoded?'],
['Matter and antimatter','Open question','Why did a small excess of matter survive annihilation? Known symmetry violations have yet to explain the observed imbalance.'],
['Inflation','Hypothesis','A short burst of accelerated expansion could explain large-scale uniformity. Its physical mechanism is unknown.'],
['Extra dimensions','Hypothesis','Additional spatial directions may be compact. Experiments have yet to establish them.'],
['String theory','Theoretical framework','Quantized strings include a candidate for the graviton. A distinctive experimental confirmation is missing.'],
['Loop quantum gravity','Theoretical framework','Geometric quantities such as area acquire discrete spectra in this approach. Its predictions remain under investigation.'],
['Multiverse','Speculative','Some models suggest other cosmic regions. We lack direct evidence of other universes.'],
['Cosmic fate','Model dependent','Constant positive dark energy favours continued expansion and cooling. Different future dynamics could change this outlook.']];

const chapters=[
['Scale','How big is the universe?','Parallax|Distance ladder|Expanding space',0],
['Matter','What are we made of?','Inside matter|Elements|Fusion|Density|Cosmic inventory',3],
['Gravity','Why do objects attract?','Force field|Falling freely|Elevator|Curved geometry|Newton & Einstein',2],
['Motion','Why do planets orbit?','Binary stars|Flight deck|Earth & Moon|Sun & Jupiter|Three bodies|Resonance|Gravity assist|Lagrange points',1],
['Light','How do we see distant objects?','Telescope|Spectral lines|Polarization|Doppler shift|Einstein ring',6],
['Time','Can clocks disagree?','Light clock|Train flashes|Twin journey|Length contraction|GPS|Gravity redshift',2],
['Dimensions','What is spacetime?','Build dimensions|Cross-section|Worldlines|Tesseract|Hidden direction',2],
['Stars','How do stars change?','Star colours|Stellar life|Inside a star|H–R diagram',4],
['Galaxies','What holds galaxies together?','Rotation curves|Dark halo|Galaxy types|Encounter|Cluster',6],
['Black holes','What happens near the horizon?','Accretion disk|Time near a hole|Frame dragging|Merging holes|Gravitational waves',2],
['Cosmology','How did the universe evolve?','Cosmic history|Travelling photon|Microwave sky',3],
['Frontiers','What remains unknown?','Open questions|Entropy|Quantum gravity|Extra dimensions',5]
];
const sources=['https://science.nasa.gov/asset/hubble/three-steps-to-the-hubble-constant-2/','https://science.nasa.gov/universe/','https://www.einstein-online.info/en/','https://science.nasa.gov/solar-system/orbits-and-keplers-laws/','https://science.nasa.gov/ems/','https://www.einstein-online.info/en/','https://www.einstein-online.info/en/','https://science.nasa.gov/universe/stars/types/','https://science.nasa.gov/universe/dark-matter-dark-energy/','https://science.nasa.gov/universe/black-holes/','https://science.nasa.gov/universe/','https://home.cern/science/physics/extra-dimensions-gravitons-and-tiny-black-holes'];
const terms={
'Atom':'A tiny nucleus surrounded by electrons. The number of protons in the nucleus determines the element.',
'Ion':'An atom or molecule with a net electric charge because it has gained or lost electrons.',
'Plasma':'A gas containing free electrons and ions. Electric and magnetic fields shape its motion. Most of the visible Sun is plasma.',
'Nuclear fusion':'Light nuclei combine into heavier nuclei. In the Sun, converting hydrogen into helium releases energy that eventually escapes as light.',
'Recombination':'As the early universe cooled, electrons joined nuclei to form neutral atoms. Light could then travel much farther without scattering.',
'Geodesic':'The straightest possible path in curved geometry. A falling satellite follows a spacetime geodesic when drag is negligible.',
'Barycentre':'Shared centre of mass. Earth and the Moon both move around a point inside Earth.',
'Angular momentum':'A measure of rotational motion. A comet conserves it by moving faster near the Sun as its distance shrinks.',
'Reference frame':'A system of clocks and coordinates for assigning positions and times. A passenger and a platform observer assign different speeds to a seat.',
'Lorentz factor':'γ = 1/√(1 − v²/c²). At 0.8c this is 5/3, so 6 ship years correspond to 10 station years.',
'Doppler effect':'Motion changes the measured frequency. Light from a receding star shifts toward red.',
'Gravitational lensing':'Mass changes light paths. A distant galaxy can appear as arcs around a foreground galaxy.',
'Accretion disk':'Hot orbiting gas that loses angular momentum and spirals inward, as around M87*.',
'Spectral classification':'Stars are sorted by spectral features. The Sun belongs to class G, toward the middle of the O B A F G K M temperature sequence.',
'Cosmic microwave background':'Relic radiation from when the universe became transparent. Expansion cooled it to about 2.7 K today.',
'Vacuum energy':'Energy associated with empty space. A constant density could account for accelerated expansion. Its value remains an open problem.',
'Entropy':'A measure related to how many microscopic arrangements give the same large-scale state. Mixed gas has many more arrangements than separated gas.',
'Singularity':'A limit where classical spacetime is incomplete. The interior predicted by the simplest black hole solution reaches such a limit. Its physical nature remains unknown.',
'Lightlike':'Two events connected by a light ray in vacuum, such as emission and reception of a pulse.',
'Periapsis':'Nearest orbital point. Earth passes its closest point to the Sun in early January.',
'Apoapsis':'Farthest point on a bound orbit. A planet moves most slowly here.',
'Escape energy':'In the two-body model, zero specific orbital energy is the escape threshold. A faster launch has positive energy.'
};
const dialog=document.createElement('dialog');dialog.id='observatory25';dialog.className='atlas25';document.body.append(dialog);
let saved={},recent=[],quality=true,view=0,zoomStart=1,roll=0;
try{saved=JSON.parse(localStorage.getItem('cosmosStates26')||'{}');recent=JSON.parse(localStorage.getItem('cosmosRecent26')||'[]');quality=localStorage.getItem('cosmosQuality26')!=='low'}catch{}
function remember26(){
 if(!mode||!by('sky25'))return;
 saved[mode]={v:Q('#control25 input').value,t,yaw,pitch,zoom,view,playing};
 try{localStorage.setItem('cosmosStates26',JSON.stringify(saved));localStorage.setItem('cosmosRecent26',JSON.stringify(recent))}catch{}
}
let chapter=0,mode='',t=0,playing=true,yaw=0,pitch=.44,zoom=1,raf,previous,setup,paint,resetModel;
const button=(name,fn,parent)=>{let b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=e=>{e.stopPropagation();fn(b)};parent.append(b);return b};
function launch(i,sub){
 remember26();mode="";chapter=i;let [title,question,list,page]=chapters[i];
 dialog.innerHTML='<header><strong>Field Guide　/　'+String(i+1).padStart(2,'0')+' / '+title+'<span id="crumb26"></span></strong><button id="close25">Done ×</button></header><div class="layout25"><div class="stage25"><div id="status26"></div><canvas id="sky25" tabindex="0" aria-label="Interactive diagram. Drag to rotate spatial scenes or use arrow keys"></canvas><div class="tools25"></div></div><article><div id="sizes26"></div><h2>'+question+'</h2><div id="modes25"></div><div id="views26"></div><label id="control25"><span></span><output></output><input type="range" min="0" max="100"></label><strong id="read25"></strong><p id="explain25"></p><div id="facts26"></div><details><summary>Model & evidence</summary><p id="math25"></p><a target="_blank" rel="noopener" href="'+sources[i]+'">Reference ↗</a></details><footer></footer></article></div>';
 by('close25').onclick=()=>dialog.close();
 const modes=list.split('|');for(let n of modes)button(n,()=>choose(n),by('modes25'));
 let tools=dialog.querySelector('.tools25'),foot=dialog.querySelector('footer');
 button('Pause',b=>{playing=!playing;b.textContent=playing?'Pause':'Play'},tools).id='pause25';
 button('↺',()=>{t=0;resetModel()},tools).setAttribute('aria-label','Restart time');
 button('−',()=>zoom=Math.max(.55,zoom/1.2),tools);button('+',()=>zoom=Math.min(2.5,zoom*1.2),tools);
 button('All chapters',()=>{dialog.close();if(!by('academy').open)window.openReading(page,2,0);if(by("index25").hidden)index(by("academy"));by('academy').querySelector('.guideNav25 button').textContent='← Back'},foot);
 button('Next · '+chapters[(i+1)%12][0]+' →',()=>launch((i+1)%12),foot);
 button('Previous',()=>launch((i+11)%12),foot);
 let route=['#distance','#studio','#spacetime','#laboratory','#studio','#spacetime/motion','#spacetime/dimensions','#stars','#galaxyGuide','#holes','#spacetime','#spacetime/extra'][i];
 if([2,3,5,6,7,8,9,11].includes(i))button('Open related lab ↗',()=>{dialog.close();if(by('academy').open)by('academy').close();location.hash=route},foot);
 const reset=()=>{zoom=1;yaw=0;pitch=.44;roll=0};
 button('Centre',reset,tools);
 button(quality?'HD':'Eco',b=>{quality=!quality;b.textContent=quality?'HD':'Eco';try{localStorage.setItem('cosmosQuality26',quality?'high':'low')}catch{}},tools).title='Toggle detail and power use';
 const sizes=['Cinema','Balanced','Read'];function resize(k){dialog.dataset.scale=k;[...by('sizes26').children].forEach((b,j)=>b.setAttribute('aria-pressed',k===j))}
 sizes.forEach((x,j)=>button(x,()=>resize(j),by('sizes26')));resize(1);
 let focusButton=button('⛶',()=>{dialog.classList.toggle('wide26');focusButton.setAttribute('aria-pressed',dialog.classList.contains('wide26'))},tools);focusButton.setAttribute('aria-label','Expand or restore diagram');
 dialog.classList.remove('wide26');
 let c=by('sky25'),drag;
 let fingers=new Map(),dist=()=>Math.hypot(...[0,1].map(j=>[...fingers.values()][0][j]-[...fingers.values()][1][j])),lastTap=0,start;
 c.addEventListener('pointerdown',e=>{fingers.set(e.pointerId,[e.clientX,e.clientY]);if(fingers.size===2){zoomStart=zoom/dist();start=null}else start=[e.clientX,e.clientY,performance.now()]});
 c.addEventListener('pointermove',e=>{if(!fingers.has(e.pointerId))return;fingers.set(e.pointerId,[e.clientX,e.clientY]);if(fingers.size===2){zoom=Math.max(.55,Math.min(2.5,zoomStart*dist()));drag=null}});
 function up(e){fingers.delete(e.pointerId);if(!start)return;let dx=e.clientX-start[0],dy=e.clientY-start[1],age=performance.now()-start[2];start=null;
 if(age<300&&Math.hypot(dx,dy)<9){if(performance.now()-lastTap<330)zoom=zoom>1?1:1.65;else if(mode==='Lagrange points'){let rect=c.getBoundingClientRect();let hit=(cache26.targets||[]).find(([x,y])=>Math.hypot(x-e.clientX+rect.left,y-e.clientY+rect.top)<20);if(hit){by('read25').textContent=hit[2];by('explain25').textContent=hit[3];cache26.selected=hit;playing=false;by('pause25').textContent='Play'}}lastTap=performance.now()}
 if(e.pointerType==='touch'&&Math.abs(dx)>85&&Math.abs(dy)<30&&age<245){let j=modes.indexOf(mode);choose(modes[(j+(dx<0?1:-1)+modes.length)%modes.length])}}
 c.addEventListener('pointerup',up);c.addEventListener('pointercancel',e=>{fingers.delete(e.pointerId);start=null});
 dialog.setAttribute('aria-label',question);

 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
 c.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.012;pitch=Math.max(-1.5,Math.min(1.5,pitch+(e.clientY-drag[1])*.012));drag=[e.clientX,e.clientY]};
 c.onlostpointercapture=()=>drag=null;
 c.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();yaw+=.12*((e.key=='ArrowRight')-(e.key=='ArrowLeft'));pitch+=.12*((e.key=='ArrowDown')-(e.key=='ArrowUp'))};
 if(!dialog.open)dialog.showModal();dialog.querySelector('article').scrollTop=0;choose(modes.includes(sub)?sub:modes[0]);
}
function choose(n){
 remember26();cache26.selected=null;mode=n;zoom=1;t=0;yaw=n==='Build dimensions'?.59:0;pitch=.44;previous=0;playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 by('pause25').textContent=playing?'Pause':'Play';for(let b of by('modes25').children)b.setAttribute('aria-pressed',b.textContent===n);
 let ref=dialog.querySelector('details a');ref.href=lookup[n]||({'Frame dragging':'https://einstein.stanford.edu/MISSION/mission1.html','Lagrange points':'https://science.nasa.gov/solar-system/resources/faq/what-are-lagrange-points/','GPS':'https://archive.gps.gov/cgsic/meetings/2011/mclefresh.pdf','Rotation curves':'https://science.nasa.gov/universe/stories/quick-reads/dark-matter-101-looking-for-the-missing-mass/'})[n]||sources[chapter];
 let input=by('control25').querySelector('input');input.value=({'Inside matter':0,'Build dimensions':65,'Cosmic history':0,'Stellar life':0,'Open questions':0, 'Light clock':80,'Twin journey':80,'Length contraction':80,'Train flashes':80,'Einstein ring':0,'Rotation curves':0,'Dark halo':100,'Expanding space':10,'Time near a hole':20,'Gravity assist':5,'Travelling photon':30})[n]??50;
 input.oninput=()=>{if(['Three bodies','Gravity assist'].includes(mode)){t=0;resetModel()}};
 const state=saved[n];if(state?.playing===false){playing=false;by('pause25').textContent='Play'}view=0;if(state){input.value=state.v;zoom=state.zoom;yaw=state.yaw;pitch=state.pitch;t=state.t;view=state.view||0}

 recent=[[chapter,n],...recent.filter(x=>x[1]!==n)].slice(0,3);
 let selected=Q('#modes25 [aria-pressed=true]');if(selected){let row=by('modes25');row.scrollLeft=selected.offsetLeft-row.offsetLeft-(row.clientWidth-selected.clientWidth)/2}
 by('crumb26').textContent=' / '+n;
 const choices=by('views26');choices.replaceChildren();
 let list=({'Twin journey':['Station','Traveller','Diagram'],'Light clock':['Station','Moving clock'],'Accretion disk':['Outside','Falling','Side view'],'Lagrange points':['Moving','Co-rotating'],'Earth & Moon':['Orbit','Cutaway'],'Sun & Jupiter':['Orbit','Wobble'],'Flight deck':['Planet','Probe'],'Gravitational waves':['Source','Detector'],'Elevator':['Inside','Outside'],'Einstein ring':['Alignment','Ray paths','Hubble'],'Curved geometry':['Sheet','Volume','Worldlines'],'Gravity assist':['Star frame','Planet frame'],'Resonance':['Orbits','Conjunctions']})[n]||[];
 for(let [j,x] of list.entries())button(x,b=>{view=j;for(let a of choices.children)a.setAttribute('aria-pressed',a===b)},choices).setAttribute('aria-pressed',j===view);
 input.setAttribute('aria-label',n+' control');by('facts26').replaceChildren();
 dialog.dataset.chapter=chapter;
 const labels=['DISTANCE','STRUCTURE','GEOMETRY','DYNAMICS','OBSERVATION','RELATIVITY','PROJECTION','EVOLUTION','KINEMATICS','STRONG GRAVITY','DEEP TIME','RESEARCH'];
 by('sky25').setAttribute('aria-label',n+' · '+labels[chapter]+'. Use arrow keys to rotate spatial scenes.');
 dialog.querySelector('article').scrollTop=0

 resetModel();if(state&&['Three bodies','Gravity assist'].includes(n)&&t>0){cache26.initial=null;advance(t*(n==='Three bodies'?.6:.55))}
 cancelAnimationFrame(raf);frame(performance.now())
}
dialog.onclose=()=>{remember26();cancelAnimationFrame(raf)};
function index(d){
 let menu=d.querySelector('#index25');menu.hidden=!menu.hidden;
 d.querySelector('article').hidden=!menu.hidden;d.querySelector('header').classList.toggle('listing25',!menu.hidden);d.scrollTop=0
}
window.terms25=terms;window.guide25=(d,page,dict)=>{
 Object.assign(dict,terms);
 const header=d.querySelector('header'),article=d.querySelector('article');
 let nav=document.createElement('div');nav.className='atlas25 guideNav25';header.firstElementChild.prepend(nav);header.firstElementChild.querySelector('small').hidden=true;
 button('☷ Chapters',b=>{index(d);b.textContent=by('index25').hidden?'☷ Chapters':'← Back'},nav);
 let menu=document.createElement('section');menu.id='index25';menu.className='atlas25';menu.hidden=true;header.after(menu);
 for(let r of recent)button("Recent · "+r[1],()=>launch(...r),menu).className="recent26";chapters.forEach(([name,q],i)=>{let b=button('',()=>launch(i),menu);b.dataset.topic=i;b.innerHTML='<small>'+String(i+1).padStart(2,'0')+'　'+name+'</small><b>'+q+' ↗</b>'});
 let bar=document.createElement('div');bar.className='atlas25 guideNav25';article.prepend(bar);
 let topic=[0,3,5,10,7,11,8][page],experiment;
 if(page===0){
  const stage=Number(article.querySelector('.stops32 [aria-current]').dataset.step);
  [topic,experiment]=[[0],[3,'Earth & Moon'],[3,'Binary stars'],[7,'Stellar life'],[8,'Rotation curves'],[8,'Encounter'],[4,'Einstein ring'],[10,'Travelling photon'],[10,'Cosmic history'],[10,'Microwave sky']][stage];
  article.querySelector('.journeyActions32').append(bar)
 }
 button('▷ '+chapters[topic][1],()=>{
  launch(topic,experiment);
  if(page!==0||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const timing={duration:390,easing:'cubic-bezier(.2,.7,.26,1)'};
  dialog.animate([{opacity:0,transform:'translateY(12px) scale(.97)'},{opacity:1,transform:'none'}],timing);
  dialog.addEventListener('close',()=>{
   if(d.open && bar.isConnected)bar.animate([{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}],timing);
  },{once:true});
 },bar);
if(page===5){
  header.querySelector('.levels').hidden=true;bar.remove();
  const title=article.querySelector('h2');
  title.insertAdjacentHTML('afterend','<section class="atlas25 lex30"><div class="find30"><input type="search" placeholder="Search terms or symbols" aria-label="Search glossary"><button type="button">Clear</button></div><div class="topics30" role="group" aria-label="Filter by topic"></div><small role="status"></small><div class="terms30"></div></section>');
  let lex=article.querySelector('.lex30'),find=lex.querySelector('input'),clear=lex.querySelector('button'),group=lex.querySelector('.topics30'),list=lex.querySelector('.terms30'),status=lex.querySelector('small');
  const names={AU:'Astronomical unit',ly:'Light-year',Mpc:'Megaparsec',c:'Speed of light',g:'Gravitational acceleration','R☉':'Solar radius','Rₛ':'Schwarzschild radius',arcsec:'Arcsecond'};
  const aliases={'Cosmic microwave background':'cmb','Semimajor axis':'semi major axis','Barycentre':'barycenter','Accretion disk':'accretion disc','Rₛ':'rs','R☉':'r sun'};
  const normalize=s=>s.toLowerCase().normalize('NFKC').replace(/[-– ]/g,'');
  const entries=[...article.querySelectorAll('details')].map(el=>{
   const word=el.querySelector('summary').textContent,meaning=el.querySelector('p'),name=names[word]||word;
   const id=/^(Atom|Ion|Plasma|Nuclear fusion|Recombination)$/.test(word)?1:/eccentric|apsis|semimajor|bary|angular|escape/i.test(word)?3:/hole|tidal|singularity|accretion|Rₛ/i.test(word)?9:/entropy|vacuum/i.test(word)?11:/metric|spacelike|timelike|lightlike|geodesic/i.test(word)?6:/lens|doppler|spectral|^c$/i.test(word)?4:/horizon|redshift|factor$|filament|microwave/i.test(word)&&word!=='Lorentz factor'?10:/luminosity|R☉/i.test(word)?7:/time|lorentz|frame/i.test(word)?5:/density/i.test(word)?1:/gravity|^g$/i.test(word)?2:0;
   const topic=['Scale','Matter','Gravity','Gravity','Light','Spacetime','Spacetime','Light','Universe','Gravity','Universe','Universe'][id];
   const card=document.createElement('section'),head=document.createElement('h3');
   head.textContent=name;
   if(names[word]){let badge=document.createElement('span');badge.textContent=word;head.append(badge)}
   card.append(head,meaning);
    let diagram=document.createElementNS('http://www.w3.org/2000/svg','svg');diagram.setAttribute('viewBox','0 0 300 78');diagram.style.width='100%';diagram.setAttribute('aria-hidden','true');
 const ink=['#8bdcff','#ffc380','#c2a6ff','#ff99ae'];
 let forms=word==='Eccentricity'?['M 10 34 a 23 23 0 1 1 46 0 a 23 23 0 1 1 -46 0','M 76 34 a 32 16 0 1 1 64 0 a 32 16 0 1 1 -64 0','M 208 8 Q 124 34 208 60','M 292 8 Q 186 34 292 60']:null;
 let art=forms?forms.map((v,j)=>'<path d="'+v+'" stroke="'+ink[j]+'" fill="none" stroke-width="2"/><text x="'+(33+j*75)+'" text-anchor="middle" y="74" fill="'+ink[j]+'" font-size="12">'+['e = 0','0 &lt; e &lt; 1','e = 1','e &gt; 1'][j]+'</text>').join(''):'';
 if(forms){diagram.innerHTML=art;meaning.after(diagram)}
if(word==='Eccentricity')button('Compare escape paths ↗',()=>{d.close();window.enterLab('laboratory',2,5,0)},card);
   const mode={Atom:'Inside matter','Nuclear fusion':'Fusion','Gravitational lensing':'Einstein ring','Doppler effect':'Doppler shift',Density:'Density','Cosmic microwave background':'Microwave sky',Parallax:'Parallax',Barycentre:'Binary stars',Entropy:'Entropy','Accretion disk':'Accretion disk'}[word];
   button('Explore '+(mode||chapters[id][0])+' →',()=>launch(id,mode),card);
   el.remove();return {card,topic,name,word,key:normalize(name+' '+word+' '+meaning.textContent+' '+(aliases[word]||''))}
  }).sort((a,b)=>a.name.localeCompare(b.name));
  let active='All';
  function filter(){
   const query=normalize(find.value.trim());
   const exact=entries.some(e=>names[e.word]&&normalize(e.word)===query);
   const hits=entries.filter(e=>(active==='All'||active===e.topic)&&(exact?normalize(e.word)===query:e.key.includes(query)));
   const score=e=>!query?0:normalize(e.word)===query?0:normalize(e.name).startsWith(query)?1:2;
   hits.sort((a,b)=>score(a)-score(b));
   list.replaceChildren(...hits.map(e=>e.card));clear.disabled=!find.value&&active==='All';
   status.textContent=hits.length?hits.length+(hits.length===1?' term':' terms')+' · '+(active==='All'?'All topics':active):'No matches. Try a shorter search or clear the filters.';
   for(const b of group.children)b.setAttribute('aria-pressed',b.textContent===active)
  }
  for(let name of ['All','Scale','Gravity','Spacetime','Light','Universe','Matter']){
   const chip=button(name,()=>{active=name;filter()},group);
   chip.setAttribute('aria-label','Filter by '+name);
  }
  find.oninput=filter;clear.onclick=()=>{find.value='';active='All';filter();find.focus()};filter()
 }

 if([2,3,4,6].includes(page)){
  let footer=article.querySelector('.actions35');
  if(!footer){
   footer=document.createElement('div');footer.className='actions35';
   footer.append(...article.querySelectorAll(':scope > button,:scope > a:last-of-type'));
   article.append(footer)
  }
  footer.append(bar)
 }
 if(page===1)article.querySelector("#more34").append(bar);
 for(let sel of article.querySelectorAll('select')){
 let box=document.createElement('div');box.className='atlas25 picks25';sel.parentElement.after(box);sel.hidden=true;
 box.setAttribute('role','group');
 box.setAttribute('aria-label',sel.parentElement.firstChild.textContent);
 let opts=[...sel.options],buttons=opts.map((o,j)=>button(o.textContent,b=>{sel.selectedIndex=j;sel.dispatchEvent(new Event('input',{bubbles:true}));sync()},box));
 function sync(){buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===sel.selectedIndex))}
 sync();
 }
};

const addon=(el,n,sub,label)=>{
 let a=document.createElement('div');a.className='atlas25 guideNav25';el.after(a);button('▷ '+label,()=>launch(n,sub),a);return a
};
let laws=addon(by('whyOrbit'),3,null,'Multiple bodies'),law=0;
for(let [i,name] of ['Free orbit','1 · Orbit shape','2 · Equal areas','3 · Periods'].entries())button(name,b=>{
 law=i;for(let a of laws.children)a.setAttribute('aria-pressed',a===b);
 example.hidden=!i;
 example.textContent=i===3?'Load circular example':'Load elliptical example'
},laws);
laws.classList.add('laws26');laws.children[1].setAttribute('aria-pressed','true');
let caption=document.createElement('small');laws.after(caption);
let sandbox=document.createElement('div');sandbox.className='atlas25 guideNav25';caption.after(sandbox);
const keys=['speed','labMass','labDistance','labTilt'],past=[];
function snap(){return [keys.map(k=>by(k).value),labState.days,labState.paused,by('lockSpeed').checked]}
let last;
function save(){past.push(last||snap());if(past.length>25)past.shift();undo.disabled=false}
function restore(v){v[0].forEach((x,i)=>by(keys[i]).value=x);by('lockSpeed').checked=v[3];setLabModel();labState.days=v[1];labState.paused=v[2];labPauseState();updateLabReadouts(labState.model.sample(v[1]));last=snap()}
const example=button('Load example',()=>Q('[data-speed="'+(law===3?100:78)+'"]').click(),sandbox);example.hidden=true;
let undo=button('Undo',()=>{if(past.length)restore(past.pop());undo.disabled=!past.length},sandbox);undo.disabled=true;
button('Reset launch',()=>{last=snap();save();restore([['100','1','1','24'],0,labState.paused,false])},sandbox);
for(let el of document.querySelectorAll('[data-speed]'))el.addEventListener('click',()=>{last=snap();save()},true);
for(let id of keys){let el=by(id);el.addEventListener('pointerdown',()=>last=snap());el.addEventListener('keydown',()=>last=snap());el.addEventListener('change',()=>{save();last=snap()})}
let film=false;button('Hide grid',b=>{film=!film;b.textContent=film?'Show grid':'Hide grid';window.film26=film},sandbox);
button('Ride along',()=>launch(3,'Flight deck'),sandbox);
const gauge=document.createElement('section');gauge.id='energy26';gauge.innerHTML='<strong>Energy per kilogram · km²/s²</strong>'+['Motion','Potential','Total'].map(x=>'<div>'+x+'<span><i></i></span><output></output></div>').join('')+'<small></small>';sandbox.after(gauge);
let lastEnergy=0;
function energy(m,s){
 if(performance.now()-lastEnergy<100)return;lastEnergy=performance.now();
 let K=s.speed**2/2,U=-(m.circular**2)*m.launch/s.distance,M=m.circular**2*m.launch/(m.launch*m.ratio**2/(1+m.eccentricity));
 [K,U,m.parabolic?0:K+U].forEach((v,i)=>{let el=gauge.children[i+1],bar=el.querySelector('i');bar.style.width=Math.min(50,50*Math.abs(v)/M)+'%';bar.style.left=v<0?'auto':'50%';bar.style.right=v<0?'50%':'auto';el.querySelector('output').textContent=v.toFixed(1)});
 gauge.lastChild.textContent='Specific angular momentum · '+(m.launch*m.circular*m.ratio).toFixed(2)+' AU·km/s. The central pull has zero torque.'
}

window.drawLaws=(g,m,project,s)=>{
 energy(m,s);let p=project([0,0,0]),a=m.launch/(2-m.ratio**2),d=labState.days;
 let txt=law===0?'':m.escape?'Choose a bound orbit to compare Kepler’s laws.':[
 '',m.eccentricity<1e-8?'Both foci coincide at the star. Load the ellipse to separate them.':'The star sits at one focus. The second focus is empty. A circle has coincident foci.',
 'Gold and blue cover equal physical areas in '+(m.duration/10).toFixed(1)+' days each. Tilt changes their apparent area.',
 'The inner orbit has half the radius and takes '+(m.duration/Math.sqrt(8)).toFixed(1)+' days versus '+m.duration.toFixed(1)+' days. T² ∝ a³.'
 ][law];
 if(!m.escape&&law===3&&m.eccentricity>1e-9)txt='The inner orbit has half the semimajor axis and takes '+(m.duration/Math.sqrt(8)).toFixed(1)+' days. T² ∝ a³.';
 if(caption.textContent!==txt)caption.textContent=txt;
 if(!law||m.escape)return;
 g.save();g.lineWidth=1.5;
 const trace=(points,col,fill=false)=>{g.beginPath();points.forEach(v=>g.lineTo(v[0],v[1]));g.strokeStyle=col;g.stroke();if(fill){g.fillStyle=col;g.fill()}};
 if(law===1){
 if(m.eccentricity<1e-8){g.restore();return}let f=project([2*(m.launch-a),0,0]);trace([p,project(s.point),f],'#ffdfa7');g.fillStyle='#ffe1aa';g.beginPath();g.arc(...f.slice(0,2),5,0,T);g.fill();g.fillText('F₂',f[0]+9,f[1]-7)
 }else if(law===2){
 for(let i=0;i<2;i++)trace([p,...Array.from({length:49},(_,j)=>project(m.sample((d+(i*.5+j/480)*m.duration)%m.duration).point)),p],i?'#72dfff70':'#ffba686b',true);
 }else{
 const inner=v=>project(v.map(x=>x/2));trace(m.path.map(inner),'#72deff99');
 let v=inner(m.sample(d*Math.sqrt(8)%m.duration).point);drawPlanetSphere(g,'Mars',v[0],v[1],10,d*.02,[.7,.5,.5],{slot:'inner25',resolution:48})
 }g.restore()
};
addon(by('spacetimeExperiment'),5,null,'Time experiments');
addon(by('spacetimeExperiment'),2,null,'Explore geometry');
let cmp=by('solarComparison'),clock=document.createElement('div');clock.className='atlas25 clocks25';cmp.prepend(clock);
let clockMode=0;for(let [i,name] of ['Measured lag','Magnify','Over time'].entries())button(name,b=>{clockMode=i;for(let a of clock.querySelectorAll('button'))a.setAttribute('aria-pressed',a===b);renderClock()},clock);
let report=document.createElement('div');clock.append(report);
function renderClock(){
 let lag=parseFloat(by('solarDailyLag').textContent)||0,x=parseFloat(by('solarClockGap').textContent)||0;
 let html=clockMode===0?'The faces round to whole seconds. The near clock loses '+lag+' ms per far-clock day.':clockMode===1?'<small>One full bar = 100 ms of accumulated lag · wraps every 100 ms</small><progress max="100" value="'+x%100+'"></progress>'+x+' ms behind':[['Day',1],['Year',365.25],['Decade',3652.5],['Century',36525]].map(([s,v])=>{let ms=lag*v,sec=Math.round(ms/1000);return '<div>'+s+'　'+(ms<1000?ms.toFixed(2)+' ms':sec>=60?Math.floor(sec/60)+' min '+sec%60+' s':(ms/1000).toFixed(2)+' s')+'</div>'}).join('');
 if(report.innerHTML!==html)report.innerHTML=html
}
for(let id of ['solarDailyLag','solarClockGap'])new MutationObserver(renderClock).observe(by(id),{childList:true,subtree:true,characterData:true});renderClock();
const st=by('spacetimeExperiment'),switcher=addon(st,4,'Einstein ring','See lensing');
function linkScene(){let [id,name]=[[6,'Build dimensions'],[2,'Curved geometry'],[2,'Force field'],[4,'Einstein ring'],[5,'GPS'],[5,'Twin journey'],[6,'Worldlines'],[9,'Gravitational waves'],[6,'Cross-section'],[9,'Accretion disk']][by('stScene').selectedIndex]||[2,'Curved geometry'];switcher.firstChild.textContent='▷ '+name;switcher.firstChild.onclick=e=>{e.stopPropagation();launch(id,name)}}
new MutationObserver(linkScene).observe(by('spacetime'),{attributes:true,attributeFilter:['data-mode']});linkScene();
let special=addon(by('specialTitle'),6,'Build dimensions','Build dimensions');button('Source & detector',()=>launch(9,'Gravitational waves'),special);

let bodies,history;
resetModel=()=>{
 const u=+Q('#control25 input').value/100;
 // Planar Newtonian motion in normalized units. Figure-eight initial conditions.
 bodies=mode==='Three bodies'?[[.97000436,-.24308753,.466203685,.43236573,1],[-.97000436,.24308753,.466203685,.43236573,1],[0,0,-.93240737,-.86473146*(.96+.08*u),1]]:[[0,0,0,-.003,1],[1,0,0,1,.003],[1.115+u*.095,-.88,-.18,1.8,0]];
 history=[];cache26.initial=mode==='Gravity assist'?[0,29.7847*Math.hypot(.18,1.803),887.13*((.18**2+1.803**2)/2-1/Math.hypot(1.115+u*.095,.88))]:null
};
function advance(dt){
 const force=h=>{for(let a of bodies)for(let b of bodies)if(a!==b){let x=b[0]-a[0],y=b[1]-a[1],f=h*b[4]/(x*x+y*y+1e-9)**1.5;a[2]+=x*f;a[3]+=y*f}};
 let steps=Math.ceil(dt/.0015);
 for(let j=0;j<steps;j++){let h=dt/steps;force(h/2);for(let a of bodies){a[0]+=h*a[2];a[1]+=h*a[3]}force(h/2)}
 if(steps){history.push(bodies.map(a=>a.slice(0,2)));if(history.length>260)history.shift()}
}
let rand=1234,random=()=>((rand=Math.imul(rand,1664525)+1013904223>>>0)/4294967296);
const cloud=Array.from({length:1500},()=>[random(),random(),random()]);
// An illustrative plasma volume, with no central object or edge. Coherent
// density layers share the same camera but have different optical depths.
let densityLayers;
function densityPlate(seed){
 const W=768,H=512,c=document.createElement('canvas');c.width=W;c.height=H;
 const g=c.getContext('2d'),pixels=g.createImageData(W,H),values=new Float32Array(W*H);
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const ease=x=>x*x*(3-2*x);
 for(let step=128;step>=1;step/=2){
   const stride=W/step+1,amp=Math.pow(step/128,.44);
   const field=Float32Array.from({length:stride*(H/step+1)},rand);
   for(let y=0;y<H;y++){
     const row=Math.floor(y/step)*stride,b=ease((y%step)/step);
     for(let x=0;x<W;x++){
       const k=row+Math.floor(x/step),a=ease((x%step)/step);
       const top=field[k]+a*(field[k+1]-field[k]),bottom=field[k+stride]+a*(field[k+stride+1]-field[k+stride]);
       values[y*W+x]+=(top+b*(bottom-top)-.5)*amp;
     }
   }
 }
 for(let i=0;i<values.length;i++){
   const v=values[i],hot=Math.max(0,.41+v*.78),ridge=Math.exp(-Math.abs(v-.19)*8);
   const f=hot*hot*1.22+.16*ridge;
   pixels.data[4*i]=13+337*f;
   pixels.data[4*i+1]=19+151*f+35*f*f;
   pixels.data[4*i+2]=44+67*hot+70*f*f;
   pixels.data[4*i+3]=255;
 }
 g.putImageData(pixels,0,0);return c
}
function earlySky(g,W,H,epoch,u,t,yaw,pitch,zoom){
 if(!densityLayers)densityLayers=[densityPlate(3409),densityPlate(7183)];
 const scale=1+.8*u;
 g.save();g.fillStyle='#060917';g.fillRect(0,0,W,H);
 for(let i=0;i<3;i++){
   const size=Math.max(W/1.5,H)*(1.4+i*.34)*scale*Math.max(.86,zoom);
   const x=Math.sin(t*.045+yaw+i)*size*.13,y=Math.cos(t*.055+pitch+i*1.2)*size*.12;
   g.globalAlpha=[.96,.45,.22][i]*[1,.8,.88,.63,.11,.17][epoch];
   g.globalCompositeOperation='screen';
   g.drawImage(densityLayers[i%2],W/2+x-size*.75,H/2+y-size/2,size*1.5,size);
 }
 g.globalCompositeOperation='source-over';g.globalAlpha=1;
 const glaze=g.createLinearGradient(0,0,W,H);
 glaze.addColorStop(0,['#fe631356','#312b7977','#ef54153a','#e69b2877','#0715349c','#1c25627f'][epoch]);
 glaze.addColorStop(1,'#00052144');g.fillStyle=glaze;g.fillRect(0,0,W,H);
 const shade=g.createLinearGradient(0,0,0,H);
 shade.addColorStop(0,'#020611ac');shade.addColorStop(.24,'#02061100');shade.addColorStop(.68,'#02061100');shade.addColorStop(1,'#020611ce');
 g.fillStyle=shade;g.fillRect(0,0,W,H);g.restore()
}

function frame(now){
 if(!dialog.open)return;if(previous&&now-previous<(playing?(quality?24:47):90)){raf=requestAnimationFrame(frame);return}
 let dt=previous&&playing?Math.min(.1,(now-previous)/1000):0;previous=now;t+=dt;
 let c=by('sky25'),g=c.getContext('2d'),W=c.clientWidth,H=c.clientHeight,D=quality?Math.min(2,devicePixelRatio):1;
 if(W<1||H<1){raf=requestAnimationFrame(frame);return}
 if(c.width!==Math.round(W*D)||c.height!==Math.round(H*D)){c.width=Math.round(W*D);c.height=Math.round(H*D)}
 let S=Math.max(15,Math.min(W,H-92)*.405)*zoom,X=W/2,Y=H/2-9;
 g.setTransform(D,0,0,D,0,0);g.fillStyle='#020611';g.fillRect(0,0,W,H);
 for(let [x,y,z] of cloud){g.fillStyle='rgba(183,213,255,'+z*.63+')';g.fillRect(x*W,y*H,z*1.5,z*1.5)}
 const blue='#77e6ff',gold='#ffc281',white='#e4eeff',dim='#76b3eb55',pink='#efa2ec';
 function P(x,y=0,z=0){let a=x*co(yaw)-y*si(yaw),b=x*si(yaw)+y*co(yaw);return [a,b*si(pitch)-z*co(pitch),b*co(pitch)+z*si(pitch)]}
 function path(points,color=dim,width=1){g.beginPath();for(let [x,y] of points)g.lineTo(X+x*S,Y+y*S);g.strokeStyle=color;g.lineWidth=width;g.stroke()}
 function curve(fn,col,width=1,N=120){path(Array.from({length:N+1},(_,i)=>fn(i/N)),col,width)}
 function dot([x,y],r,col){g.beginPath();g.arc(X+x*S,Y+y*S,Math.max(.65,r*S),0,T);g.fillStyle=col;g.fill()}
 function glow([x,y],r,col){let h=g.createRadialGradient(X+x*S,Y+y*S,0,X+x*S,Y+y*S,r*S);h.addColorStop(0,col);h.addColorStop(1,col.slice(0,7)+'00');dot([x,y],r,h)}
 function label([x,y],str,color=white){g.font='600 12px system-ui';g.textAlign='center';g.fillStyle=color;let l=g.measureText(str).width/2+4;g.fillText(str,Math.max(l,Math.min(W-l,X+x*S)),Y+y*S)}
 function ball(pos,r,name='Sun',slot=name){
 let [x,y]=pos;if(name==='Sun')glow(pos,r*2.6,'#ff872b99');else glow(pos,r*1.25,'#75caff55');
 drawPlanetSphere(g,name,X+x*S,Y+y*S,r*S,t*.07,[-.7,.25,.67],{slot:'atlas'+slot,resolution:Math.min(220,Math.ceil(r*S)*2+20)})
 }
 function orbit(r,a,h=0){return P(r*co(a),r*si(a),h)}
 function ring(r,col=dim,h=0){curve(f=>orbit(r,T*f,h),col)}
 let input=Q('#control25 input'),u=input.value/100,b=.98*u,G=1/Math.sqrt(1-b*b),f=t/6%1;
 function teach(title,value,result,text,math){
 if(input.getAttribute('aria-label')!==title)input.setAttribute('aria-label',title);
 let nodes=[Q('#control25 span'),Q('#control25 output'),by('read25'),by('explain25'),by('math25')];
 [title,value,result,text,math].forEach((s,i)=>{if(nodes[i].textContent!==s)nodes[i].textContent=s})
 }
 let n=mode;
 let status=by('status26'),kind=({'Telescope':'Observation · NASA','Microwave sky':'Observation · WMAP','Rotation curves':'SPARC · NGC 3198','Dark halo':'SPARC · NGC 3198','Quantum gravity':'Open question','Extra dimensions':'Hypothesis','Open questions':'Research frontier','Stellar life':'Illustration · compressed time','Three bodies':'Numerical model','Gravity assist':'Numerical model','Frame dragging':'Illustration · exaggerated','Cosmic history':'Reconstruction','Accretion disk':'Illustrative lensing'})[n]||'Teaching model';
 if(status.textContent!==kind)status.textContent=kind;

 function fact(str){if(by('facts26').textContent!==str)by('facts26').textContent=str}
 function star(pos,r,K=5800){
 let col=tempColor(K),x=X+pos[0]*S,y=Y+pos[1]*S;
 glow(pos,2.3*r,col+'66');g.save();g.beginPath();g.arc(x,y,r*S,0,T);g.clip();
 g.filter='grayscale(1) brightness(1.32)';ball(pos,r,'Sun','thermal');g.filter='none';g.globalCompositeOperation='multiply';dot(pos,r,col);g.globalCompositeOperation='screen';dot(pos,r,col+'44');g.restore();
 for(let j=0;j<11;j++){let a=j*29+t*.025;curve(h=>{let R=r*(1+.08*si(h*pi)*(.6+.4*si(t+j)));return [pos[0]+R*co(a+h*.16),pos[1]+R*si(a+h*.16)]},col+'77',1,13)}
 }
 function disk26(cx,cy,R,angle,tilt,type=0){
 let pts=[];
 for(let [x,y,z] of cloud.slice(0,quality?1500:750)){
 let r=R*x**.72,a=angle+4.6*x+Math.floor(3*y)*T/3+1.6*(z-.5)+(type===1?y*25:0),v=P(r*co(a),r*si(a),r*(y%(.333)-.166)*(type===1?3:.3));
 pts.push([cx+v[0],cy+v[1]+v[2]*tilt,v[2],x,z])
 }
 for(let [x,y,z,r,j] of pts.sort((a,b)=>a[2]-b[2])){let p=[x,y],col=r<.32||type===1?'#ffe3b7':j>.96?'#fea1bf':'#afd3ff';if(j>.83)glow(p,.044*R,col+'4f');dot(p,R*(.002+.004*j),col+'c4')}
 glow([cx,cy],R*.43,'#ffce9299');glow([cx,cy],R*.12,'#ffedd8ff')
 }
 function ship(x,y,s){
 g.save();g.translate(X+x*S,Y+y*S);g.scale(s*S,s*S);let m=g.createLinearGradient(0,-.4,0,.4);m.addColorStop(0,'#7189a5');m.addColorStop(.4,'#f7fafb');m.addColorStop(1,'#182238');
 g.fillStyle=m;g.beginPath();g.moveTo(-.9,-.3);g.lineTo(.42,-.28);g.lineTo(.98,0);g.lineTo(.42,.28);g.lineTo(-.9,.3);g.fill();g.fillStyle='#172d4d';g.fillRect(.18,-.17,.34,.22);g.fillStyle=blue;g.fillRect(-1,-.2,.14,.4);g.restore()
 }
 function bh(x,y,R,spin){
 let p=[x,y];glow(p,R*1.4,'#ff772c88');
 for(let back of [true,false]){
 for(let [a,j,h] of cloud){let A=T*a+t*(.3+spin)/(1+j),r=R*(.52+.65*j),z=si(A);if((z<0)!==back)continue;let Xr=co(A)*r,yr=z*r*(view===2?.08:.28)+R*(h-.5)*.045;
 if(back)yr-=R*.55*Math.exp(-4*(Xr/R)**2)*(1-j*.65);
 dot([x+Xr,y+yr],.009*R,co(A)<0?'#ffedc7ac':'#ff893a80')}
 if(back){glow(p,R*.56,'#ffac61');dot(p,.355*R,'#ffe1b2');dot(p,.34*R,'#01030b')}
 }
 }
 if(n==='Telescope'){
 let j=Math.min(4,Math.floor(u*5)),id=['radio','ir','optical','uv','xray'][j],im=photos[id];if(!im){im=new Image();im.src='crab_'+id+'.jpg';photos[id]=im}
 if(!im.naturalWidth)label([0,0],im.complete?'Image unavailable':'Loading observation…');
 if(im.naturalWidth){let k=Math.min((W-16)/im.width,(H-90)/im.height)*zoom;g.drawImage(im,X-im.width*k/2,Y-im.height*k/2,im.width*k,im.height*k)}
 teach('Observing band',['Radio','Infrared','Visible','Ultraviolet','X-ray'][j],'Crab Nebula · M1',['Relativistic electrons spiral in magnetic fields across the nebula.','Warm dust and energetic particles reveal the interior.','Glowing filaments trace material thrown out by the explosion.','Hot gas and energetic electrons stand out at shorter wavelengths.','The central pulsar powers a compact wind with jets and rings.'][j],'Observed images with assigned colours. The wavelength changes what we detect. Select Reference for the original images and full credits.');
 fact(['VLA · NRAO/AUI/NSF','Spitzer · NASA/JPL-Caltech','Hubble · NASA/STScI','XMM-Newton · ESA','Chandra · NASA/CXC/SAO'][j]+' · Image via Chandra')
 }else if(n==='Microwave sky'){
 loadSky();let limit=60+u*340;
 if(sky){
 let key=Math.round(u*100)+'/'+Math.round(yaw*200);
 if(key!==cache26.key){let c=cache26.canvas||(cache26.canvas=document.createElement('canvas'));c.width=900;c.height=450;let ctx=c.getContext('2d'),img=ctx.createImageData(900,450);
 for(let j=0;j<450;j++){let y=(j+.5)/225-1,h=Math.sqrt(1-y*y),lat=Math.asin((2*Math.asin(y)+2*y*h)/pi),row=Math.floor((.5+lat/pi)*512)*1024;
 for(let i=0;i<900;i++){let x=((i+.5)/450-1)/h;if(Math.abs(x)>1)continue;let k=(sky[row+((Math.floor((x+1)*512+yaw*1024/T))&1023)]-128)*2/limit;
 let id=(j*900+i)*4;img.data[id]=220+240*Math.min(k,0);img.data[id+1]=232-192*Math.abs(k);img.data[id+2]=238-280*Math.max(k,0);img.data[id+3]=255}}
 ctx.putImageData(img,0,0);cache26.key=key}
 let w=Math.min(W*.94,(H-135)*2)*zoom;g.drawImage(cache26.canvas,X-w/2,Y-w/4,w,w/2)}
 label([0,.78],'Cooler      ΔT in µK      Warmer');
 teach('Colour limit','±'+Math.round(limit)+' µK','WMAP · nine-year sky','The bright and dark patches show tiny temperature differences in relic light. Drag horizontally to move around the sky.','NASA / WMAP Science Team, nine-year foreground-reduced ILC map. Galactic coordinates, Mollweide projection. Resampled to 2 µK steps, clipped near ±256 µK for display. Residual foregrounds remain.');fact('False colour · cooler blue, warmer red')
 }else if(n==='Inside matter'||n==='Fusion'){
 let fusion=n==='Fusion',j=fusion?Math.min(3,Math.floor(u*4)):Math.min(6,Math.floor(u*7));
 let names=fusion?['Hydrogen plasma','Helium nucleus','Carbon and oxygen','Stellar debris']:['Galaxy','Star','A drop of water','Water molecule','Oxygen atom','Oxygen-16 nucleus','Proton'];
 if(!fusion&&j===0)disk26(0,0,.96,t*.05,.12);
 else if(!fusion&&j===1)star([0,0],.54);
 else if(!fusion&&j===2){glow([0,0],.9,'#80dfff');for(let [a,b,c] of cloud){let p=orbit(Math.sqrt(a)*.62,b*T+t*.15,c-.5);dot(p,.009,'#9ddcff99')}}
 else if(!fusion&&j===3){for(let a of [-.91,.91]){let p=orbit(.68,a+pi/2);path([[0,0],p],white,5);glow(p,.28,white);dot(p,.115,white)}glow([0,0],.48,'#ff7666');dot([0,0],.19,'#dc5d52')}
 else if(!fusion&&j===4){for(let [a,b,c] of cloud)dot(orbit(a**.6*.83,b*T+t*.03,(c-.5)*1.2),.009,'#91cdff55');dot([0,0],.04,gold)}
 else if(fusion&&j===3){for(let [a,b,c] of cloud)glow(orbit((.4+f)*a,b*T,c-.5),.047,'#ff88742f')}
 else{let N=fusion?[4,4,12][j]:j===5?16:3;
 Array.from({length:N},(_,i)=>orbit(fusion&&!j?.78-.32*f:.44,2.4*i+t*.24,si(i*1.87)*.34)).sort((a,b)=>a[2]-b[2]).forEach((p,i)=>{let color=fusion&&!j||i%2?gold:blue;dot(p,.17,color);glow([p[0]-.06,p[1]-.06],.17,white)})}
 teach(fusion?'Burning stage':'Look closer',j+1+' / '+names.length,names[j],(fusion?['In stellar cores electrons and nuclei move separately. Hot protons sometimes fuse.','Four protons ultimately yield helium-4, two positrons, two neutrinos and energy in the proton chain.','Three helium nuclei can build carbon. Capturing another helium nucleus makes oxygen.','Winds and explosions return material to space. Neutron capture in stars and mergers builds many elements heavier than iron.']:['Stars recycle material across galaxies.','Stars make much of the oxygen in water.','Zoom from an everyday drop to a single molecule.','Two hydrogen atoms bind to one oxygen atom at about 104.5°.','Electron clouds show probability, rather than tiny planets orbiting a nucleus.','Eight protons and eight neutrons form the nucleus.','Two up and one down valence quarks interact through gluons.'])[j],'Illustrated structures at separate magnifications. The colours are symbolic. Antimatter partners have opposite charges for charged particles. Dark matter has yet to be identified.')
 }else if(n==='Force field'||n==='Elevator'){
 let lift=n==='Elevator',r=.5+u*2.5;
 if(!lift){star([0,0],.18);for(let j=0;j<12;j++)for(let i=1;i<=4;i++){let a=T*j/12,R=i*.24;path([orbit(R,a),orbit(R-.2/i**2,a)],blue,2);dot(orbit(R-.2/i**2,a),.012,gold)}ball(orbit(.3*r+.07,t*.22),.064,'Earth')}
 else{let z=view?.65-1.3*f*f:0;for(let i of [-1,1])for(let j of [-1,1]){let v=P(i*.36,j*.35,z-.39);path([v,P(.36*i,.35*j,z+.39)],blue);for(let k of [-1,1])path([P(i*.36,j*.35,z+k*.39),P(-i*.36,j*.35,z+k*.39),P(-i*.36,-j*.35,z+k*.39)],dim)}
 dot(P(0,0,z+.22-u*f*f*.55),.07,gold)}
 teach(lift?'Floor acceleration':'Distance',lift?(u*9.81).toFixed(2)+' m/s²':r.toFixed(2)+' AU',lift?u?'Object falls relative to the floor':'Free fall · floating':(.00593/r**2).toFixed(6)+' m/s²',lift?'At zero, cabin and object fall together. Increase the upward thrust and the floor catches the drifting object.':'The inward ticks shorten with distance. Move the planet twice as far away and the acceleration drops to one quarter.',lift?'Uniform local field, illustrative travel distances. A small accelerating cabin can reproduce the local effects of standing on a planet.':'One solar mass. g = GM/r². The moving marker samples the field, independent of orbital speed.')
 }else if(n==='Build dimensions'||n==='Cross-section'){
 let slice=n==='Cross-section',z=2*u-1,k=Math.min(4,Math.floor(5*u));
 if(slice){for(let j=-9;j<=9;j++){let h=j/10;ring(.75*Math.sqrt(1-h*h),dim,h*.75);path([P(h,-1,z*.75),P(h,1,z*.75)],dim);path([P(-1,h,z*.75),P(1,h,z*.75)],dim)}ring(.75*Math.sqrt(1-z*z),gold,z*.75)}
 else{let pts=Array.from({length:2**k},(_,i)=>{let [x,y,z,w]=[0,1,2,3].map(j=>k>j?(i>>j&1?1:-1):0),s=.43/(1+w*.28);return P(x*s,y*s,z*s)});
 if(k===3){
   const faces=[[0,1,3,2],[4,5,7,6],[0,2,6,4],[1,3,7,5],[0,1,5,4],[2,3,7,6]];
   for(const [j,face] of faces.entries()){
     g.beginPath();
     for(const id of face)g.lineTo(X+pts[id][0]*S,Y+pts[id][1]*S);
     g.fillStyle=['#5aaeff29','#88f2ff30','#aa83ff20'][j>>1];g.fill();
   }
 }
 pts.forEach((p,i)=>{dot(p,.035,white);for(let j=0;j<k;j++)if(!(i>>j&1))path([p,pts[i+2**j]],j===3?gold:blue,2)})}
 teach(slice?'Plane height':'Spatial axes',slice?z.toFixed(2):k,slice?'Slice radius · '+Math.sqrt(1-z*z).toFixed(2):['Point','Line','Square','Cube','Tesseract projection'][k],slice?'A flat observer sees a circle grow and shrink as a sphere passes through the plane.':'Each added direction duplicates the previous shape and joins corresponding corners. Time has a different role in spacetime.','Unit sphere slice radius = √(1 − height²). A hypercube has 2ⁿ vertices. Additional spatial axes are mathematical possibilities.')
 }else if(n==='Polarization'){
 for(let j=0;j<2;j++)curve(a=>P(2*a-1,.36*si(6*pi*a-t*3)*si(j*pi*u),.36*si(6*pi*a-t*3)*co(j*pi*u)),j?gold:blue,2);
 teach('Filter angle',Math.round(u*180)+'°','Transmitted intensity · '+(co(pi*u)**2*100).toFixed(1)+'%','Blue marks the incident electric field. Gold marks the filter direction. A perpendicular filter blocks the polarized wave.','Malus’s law, I/I₀ = cos² θ. Ideal linear polarizer and linearly polarized input.')
 }else if(n==='Open questions'||n==='Quantum gravity'){
 let q=n==='Quantum gravity',i=q?2:Math.min(10,Math.floor(u*11)),[topic,state,body]=questions[i];status.textContent=state;
 for(let j=-10;j<=10;j++)for(let k of [0,1])curve(f=>{let x=f*2-1,y=j/10,z=(q?u:.15)*.15*si(x*26+t)*co(y*27-t)-.35*Math.exp(-5*(x*x+y*y));return k?P(x,y,z):P(y,x,z)},dim,1,45);
 glow([0,0],.53,'#aa88ff99');label([0,-.86],state,pink);
 teach(q?'Illustrated fluctuations':'Research topic',q?Math.round(u*100)+'%':(i+1)+' / 11',topic,body,'The mesh is conceptual. Smooth classical geometry and quantum uncertainty are difficult to reconcile at extreme curvature. String theory and loop quantum gravity propose different descriptions. Neither is experimentally established as the solution.')
 }else
 if(n==='Flight deck'){
 let m=labState.model,s=m.sample((labState.days+t*12)%m.duration),size=.16/Math.sqrt(s.distance);
 star([.62*si(t*.16),-.29],Math.min(.38,size));ball([0,1.55],(view?1.15:1.45)-u*.22,'Earth');ship(0,.23,.22);
 teach('Camera altitude',Math.round(u*100)+'%','Orbit speed · '+s.speed.toFixed(2)+' km/s','Watch the star brighten on the inward leg. This camera uses the orbit lab’s launch and loops the plotted track.','Illustrative chase view. Body sizes, apparent direction and altitude are exaggerated. Speed and distance follow the two-body calculation.');fact('Radius · '+s.distance.toFixed(3)+' AU')
 }else if(n==='Accretion disk'){
 let R=view===1?.65+f*1.65:.94;bh(0,0,R,u);
 label([0,-.84],view===1?'Approach · illustrative':'Approaching side brighter',gold);
 teach('Rotation cue',Math.round(u*100)+'%','Horizon · 1 Rₛ   /   Photon sphere · 1.5 Rₛ','The far side of the disk can appear above the shadow as light curves toward us. Approaching gas looks brighter. A distant observer sees falling signals fade and redshift.','Radii for a nonrotating black hole. Disk motion is independent of hole spin. This is a schematic projection, not a ray-traced prediction. A freely falling observer crosses the horizon in finite proper time.')
 }else if(n==='Galaxy types'||n==='Encounter'||n==='Cluster'){
 let i=Math.min(2,Math.floor(u*3));
 if(n==='Encounter'){disk26(-1+1.4*u,-.18,.55,t*.1,.26);disk26(1-1.4*u,.14,.5,-t*.1,-.35);for(let [x,y] of cloud.slice(0,330))dot(P((x-.5)*2*u,si(5*x)*u*.4,y*.12),.005,gold)}
 else if(n==='Cluster'){for(let [a,h,j] of cloud.slice(0,110))glow(orbit(Math.sqrt(h)*u,a*T+t*.06,j-.5),j*.09+.023,gold)}
 else if(i===2){for(let [x,y,z] of cloud)dot(P(x-.5+si(y*9)*.24,y-.5,z-.5),.007,blue)}
 else disk26(0,0,.9,t*.09,.14,i);
 teach(n==='Galaxy types'?'Morphology':'Spread',Math.round(u*100)+'%',n==='Galaxy types'?['Spiral','Elliptical','Irregular'][i]:n,'Galaxies come in ordered disks, smooth spheroids and irregular shapes. Encounters can pull stars into long tails. Clusters also contain hot gas and dark matter.','Illustrative particle distributions and encounter sequence. A gravitational merger requires a many-body calculation.')
 }else if(n==='Inside a star'||n==='H–R diagram'){
 let hr=n==='H–R diagram',M=.5+14.5*u,temp=5772*M**.475,L=M**3.5;
 if(hr){let point=m=>[.61-Math.log10(m)*1.14,.38-Math.log10(m)*1.02];path([[-.93,-.9],[-.93,.75],[.93,.75]],white);curve(f=>point(.5+14.5*f),blue,2);let p=point(M);star(p,.067,temp);label([0,.93],'Hotter     ← Temperature     Cooler');label([-.52,-.93],'Luminosity ↑');label([.46,-.56],'Giants',gold);label([-.38,.58],'White dwarfs',blue)}
 else{star([0,0],.65);for(let [r,c] of [[.57,'#c1441e'],[.43,'#ec8d30'],[.19,'#fff0ad']]){g.beginPath();g.moveTo(X,Y);g.arc(X,Y,S*r,-1.57,.66);g.fillStyle=c;g.fill()}label([.36,-.67],'Envelope');label([.03,.1],'Core','#67340c')}
 teach('Initial mass',M.toFixed(1)+' Suns',hr?'Approx. luminosity · '+L.toFixed(1)+' Suns':M>8?'Possible core collapse':'Likely white dwarf',hr?'Hot, luminous stars sit near the upper left. They consume fuel rapidly despite their larger supply.':'Fusion heats the core. An outward pressure gradient balances gravity. In a massive star, successive burning shells can precede collapse into a neutron star or black hole.','Schematic main sequence. L ≈ M³·⁵ and R ≈ M⁰·⁸ in solar units are rough teaching approximations. Interior boundaries, mass loss and final fate vary.')
 }else if(n==='Twin journey'&&view!==2){
 let B=Math.min(.99,u),factor=Math.sqrt(1-B*B),dist=10*B*Math.min(f,1-f),x=-.74+dist*.29;
 ball([view?-.74-(x+.74)*.22:-.74,0],.18,'Earth');ship(view?.26:x,0,.14);label([0,-.67],'Station · '+(10*f).toFixed(2)+' years',gold);label([0,.65],'Ship · '+(10*f*factor).toFixed(2)+' years',blue);
 teach('Ship speed',B.toFixed(2)+' c','10 station years → '+(10*factor).toFixed(2)+' ship years',!B?'At rest together both clocks agree.':view?'The camera follows the ship. Switching direction changes which distant Earth events the traveller calls simultaneous.':'The ship reverses at five station years. Compare the accumulated readings when the clocks meet again.','Clock labels use station-frame simultaneity throughout. These are camera views, not received light signals. Two constant-speed legs and an instantaneous turnaround.')
 }else if(n==='Gravitational waves'||n==='Merging holes'){
 let phase=(t*(.3+u)/7)%1,R=.51*Math.sqrt(Math.max(0,1-phase/.8)),A=12*phase+18*phase**4,wave=x=>Math.sin(24*x+36*x**4)*(x<.8?.13+x*x:Math.exp(-19*(x-.8))*.77);
 if(!view){for(let j=0;j<8;j++)ring((j/8+phase*2)%1,dim,-.19);for(let j=0;j<(R?2:1);j++){let p=orbit(R,A+pi*j);bh(p[0],p[1]-.21,R?.28:.44,u)}}
 else{let z=wave(phase)*.25;path([[-.53,-.75-z],[-.53,.24],[.48-z,.24]],blue,4);label([.15,-.33],'Perpendicular arms')}
 curve(x=>[x*1.86-.93,.69-wave(x)*.26],blue,1.6,320);dot([phase*1.86-.93,.69-wave(phase)*.26],.023,gold);
 teach('Playback',(.3+u).toFixed(2)+' ×',R?'Inspiral · rising frequency':phase<.83?'Merger':'Ringdown','The shrinking orbit produces a rising chirp. A passing wave stretches one detector arm as it compresses the other.','Timing and strain are exaggerated. The waveform illustrates the sequence, not recorded detector data or a numerical relativity solution.')
 }else if(n==='Cosmic history'){
 let j=[1,0,2,3,4,5,6,7,8,9][Math.min(9,Math.floor(u*10))],epoch=['Hot early plasma','Inflation hypothesis','First minutes','380,000 years','Dark ages','First stars','Galaxy assembly','Solar System forms','Today','Possible future'][j];
 if(j<6)earlySky(g,W,H,j,u,t,yaw,pitch,zoom);
 if(j===0||j===2||j===3){
   // Illustrative photon paths. Repeated scattering gives way to free travel.
   g.save();g.globalCompositeOperation='lighter';
   for(let i=0;i<180;i++){
     const [a,b,c]=cloud[i],d=1/(1+.36*si(yaw+c*T));
     const travel=t*(j===3?.23:.045),bend=j===3?0:.021*si(11*t+a*85);
     const x=((a+travel*d)%1)*W,y=(b+bend+.06*si(c*T+pitch))*H;
     g.strokeStyle='rgba(255,211,154,'+(.12+c*.26)+')';
     g.beginPath();g.moveTo(x,y);
     g.lineTo(x-d*(j===3?26:3),y+(j===3?0:4*co(11*t+a*85)));g.stroke()
   }
   g.restore()
 }
 if(j===5)for(let [a,b,c] of cloud)if(c>.91)glow(orbit(Math.sqrt(b)*.96,a*T+t*.035,c-.5),.024,'#a3cfff88');
 if(j===5)star([0,0],.22,18000);
 if(j>5){disk26(0,0,.8,t*.05,.15);if(j===7)ball([.47,-.22],.23,'Earth')}
 teach('Epoch',(Math.min(9,Math.floor(u*10))+1)+' / 10',epoch,['Light constantly scattered off free electrons in the hot plasma. The colours exaggerate small density differences.','Space itself may have expanded extremely quickly. The colours illustrate density variations in a patch of space. The mechanism remains uncertain.','Light nuclei form as the universe cools.','Neutral atoms form and light travels freely.','Neutral gas fills space before widespread starlight.','Early stars ignite in dense gas. Their dates are uncertain.','Galaxies grow by merging and accreting gas.','Our system forms about 9.2 billion years after the Big Bang.','Expansion accelerates in the standard model.','Continued cooling is possible if dark energy remains constant.'][j],'Separate milestones use changing scale and unequal time steps. Inflation and the far future are model dependent.')
 }else if(n==='Travelling photon'||n==='Expanding space'){
 let j=40+Math.round(3959*u),a=universe26[j],end=universe26[4000],h=universe26[Math.round(j+(4000-j)*f)],full=end[2]-a[2],r=h[0]*.93,ph=(h[2]-a[2])/full;
 for(let [x,y,z] of cloud.slice(0,500))glow(P((x-.5)*2*r,(y-.5)*2*r,(z-.5)*2*r),.043,gold);
 path([P(-r),P(r)],blue);disk26(-r,0,.17,t*.08,.15);ball(P(r),.07,'Earth');dot(P(r*(2*ph-1)),.025,white);label([0,.8],'Separation · '+(h[0]*full).toFixed(2)+' billion ly');
 teach('Emission scale',a[0].toFixed(4),'Redshift today · '+(1/a[0]-1).toFixed(2),'Follow the white photon as the endpoints separate. At reception the source is '+full.toFixed(2)+' billion light-years away. Its light travelled for '+(end[1]-a[1]).toFixed(2)+' billion years.','Same flat expansion model as Universe. H₀ = 67.4 km/s/Mpc, matter 0.315 and radiation 0.000092. The animation steps through scale factor, integrating c dt/a. Separation is normalized per trip.')
 }else
 if(chapter===3){
 if(n==='Three bodies'||n==='Gravity assist'){
 let tri=n==='Three bodies',k=tri?.85:.49;
 if(t>(tri?13:4)){resetModel();t=0}
 function diagnostic(){
 let K=0,U=0;
 for(let [i,a] of bodies.entries()){K+=a[4]*(a[2]**2+a[3]**2)/2;for(let b of bodies.slice(i+1))U-=a[4]*b[4]/Math.sqrt((a[0]-b[0])**2+(a[1]-b[1])**2+1e-9)}
 let [x,y,v,w]=bodies[2],s=bodies[0],speed=Math.hypot(v-s[2],w-s[3]);
 return [K+U,speed*29.7847,(speed**2/2-1/Math.hypot(x-s[0],y-s[1]))*887.13]}
 let init=cache26.initial??=diagnostic();advance(dt*(tri?.6:.55));let nowD=diagnostic();
 fact(tri?'Energy drift · '+Math.abs((nowD[0]-init[0])/init[0]).toExponential(1):'Star frame · '+init[1].toFixed(1)+' → '+nowD[1].toFixed(1)+' km/s   Δ energy · '+(nowD[2]-init[2]).toFixed(2)+' km²/s²');
 let ref=(!tri&&view)?1:0,pos=([x,y],o=bodies[ref])=>P((x-o[0])*k,(y-o[1])*k);
 bodies.forEach((a,j)=>{path(history.map(v=>pos(v[j],v[ref])),[gold,blue,pink][j]);ball(pos(a),tri?.09:[.1,.025,.011][j],tri?'Sun':['Sun','Jupiter','Earth'][j],j)});
 teach(tri?'Third body speed':'Launch offset',tri?((.96+.08*u)*100).toFixed(1)+'%':(.115+.095*u).toFixed(2),'Speed relative to '+(ref?'planet':'primary')+' · '+(29.7847*Math.hypot(bodies[2][2]-bodies[ref][2],bodies[2][3]-bodies[ref][3])).toFixed(2)+' km/s',tri?'Three equal masses share a figure eight at 100%. Change one initial velocity to break the symmetry.':'The small probe can gain or lose energy relative to the star as the planet moves. Adjust its approach and watch the trail.','Numerical Newtonian integration with one AU and one solar mass as units, enlarged bodies and a tiny softening length. The flyby uses a massless probe. Short runs repeat.');
 }else if(n==='Resonance'||n==='Lagrange points'){
 let a=(n==='Lagrange points'&&view?0:t*.45)+u*T;
 if(n==='Resonance'){let ratio=[1.5,2,3][Math.round(u*2)],r=.94/ratio**(2/3);ball([0,0],.11);ring(r);ring(.94);ball(orbit(r,t*.45*ratio),.05,'Io');ball(orbit(.94,t*.45),.07,'Europa');if(view){let k=t*.45*(ratio-1);path([[0,0],orbit(.94,t*.45)],blue);path([[0,0],orbit(.94,t*.45*ratio)],gold);label([0,-.74],co(k)>.98?'Conjunction':'Angle · '+Math.round(Math.acos(co(k))*180/pi)+'°')}teach('Period ratio',ratio+' ×','Inner revolutions per outer orbit · '+ratio,'Watch how the planets repeatedly line up. Io and Europa have periods close to 1:2.','Kepler’s third law sets the radius ratio. This illustration omits the mutual forces that can maintain resonance.')}
 else{if(view){
 // Marching contours of the circular restricted effective potential.
 const mu=.001,phi=(x,y)=>.5*(x*x+y*y)+(1-mu)/Math.hypot(x+mu,y)+mu/Math.hypot(x-1+mu,y);
 let grid=cache26.contours;if(!grid){grid=cache26.contours=[];let d=.022;
 for(let x=-1.3;x<1.3;x+=d)for(let y=-1.3;y<1.3;y+=d){
 let V=[[x,y],[x+d,y],[x+d,y+d],[x,y+d]],h=V.map(([x,y])=>phi(x,y));
 for(let L of [1.5,1.506,1.52,1.57,1.7,1.94,2.5]){let pts=[];for(let k=0;k<4;k++){let m=(k+1)%4;if((h[k]>L)!==(h[m]>L)){let l=(L-h[k])/(h[m]-h[k]);pts.push(V[k].map((c,i)=>c+l*(V[m][i]-c)))}}if(pts.length===2)grid.push(pts)} }}
 for(let segment of grid)path(segment.map(([x,y])=>P(.8*(x*co(a)-y*si(a)),.8*(x*si(a)+y*co(a)))),dim);
 fact('Blue curves · equal effective potential in the rotating frame')
 }else fact('');cache26.targets=[];let q=.001;ball(orbit(-q,a),.13);ring(.8);ball(orbit(.8,a),.065,'Jupiter');[[.932,0],[1.069,0],[-1.0004,0],[1,pi/3],[1,-pi/3]].forEach(([r,j],i)=>{let p=orbit(.8*r,a+j),l=[p[0]+(i===0?-.11:i===1?.12:0),p[1]+(i===0?-.18:.2)];path([p,l],dim);cache26.targets.push([X+l[0]*S,Y+l[1]*S,'L'+(i+1),['Between the two masses. An observer here can monitor the Sun.','Beyond the smaller body. A spacecraft can keep the star and planet in similar directions.','Across the star, opposite the planet. This equilibrium is unstable.','Sixty degrees ahead of the planet. Trojan asteroids librate nearby.','Sixty degrees behind the planet. Trojan asteroids also gather here.'][i]]);dot(p,.02,blue);label(l,'L'+(i+1))});teach('Starting phase',Math.round(u*360)+'°',cache26.selected?.[2]||'Tap a label to inspect a point',cache26.selected?.[3]||'At these points, a small object can keep its place relative to the two larger bodies. L₄ and L₅ form triangles.','Approximate circular Sun–Jupiter restricted model. L₁ to L₃ are unstable. L₄ and L₅ are stable to small disturbances at this mass ratio.')}
 }else{
 let earth=n==='Earth & Moon',binary=n==='Binary stars',q=binary?.1+.9*u:earth?.0123:.000955,r=q/(1+q),a=t*.6+u*T;
 if(view&&earth){ball([0,0],.6,'Earth');dot([0,0],.47,'#9b412dcc');dot([0,0],.27,gold);dot([.44,0],.026,blue);label([0,.8],'Barycentre · ≈ 4,670 km from centre');}else if(view){ring(.31,blue);star(orbit(.31,a),.19);label([0,.76],'Stellar wobble · magnified');}else{ring(1-r);ring(r,gold);let pair=[[orbit(-r,a),earth?.21:.16,earth?'Earth':'Sun'],[orbit(1-r,a),binary?.12:.07,binary?'Sun':earth?'Moon':'Jupiter']];
 pair.sort((a,b)=>a[0][2]-b[0][2]).forEach(([p,r,name],j)=>binary?star(p,r,r===.16?6200:3300+2900*q):ball(p,r,name,j));}if(!(view&&earth)){dot([0,0],.014,blue);label([0,-.31],'Barycentre',blue);path([[0,-.28],[0,0]],blue)}
 teach(binary?'Mass ratio':'Starting phase',binary?q.toFixed(2):Math.round(u*360)+'°','Primary offset · '+(100*r).toFixed(3)+'% of separation','Both bodies move around the cyan point. The more massive one travels the smaller circle.','Circular two-body solution. r₁ / separation = m₂ / (m₁ + m₂). Time and diameters are illustrative. The marker shows the centre through the surface.')
 }

 }else if(n==='Stellar life'){
  const s=Math.min(3,Math.floor(u*4)),r=[.32,.27,.56,.055][s];
  if(s===0||s===3)for(let [a,b,h] of cloud){let R=(s===0?.92-.5*u:.46+(u-.75)*1.7)*(.65+b*.5);glow(orbit(R,a*T+t*.08,(h-.5)*R),.08,s===0?'#d889b41f':'#67eaff26')}
  ball([0,0],r);glow([0,0],r*1.45,['#ff702288','#ffdf8e44','#ff3000aa','#e2faffff'][s]);
  teach('Life stage',(s+1)+' / 4',['Protostar','Main sequence','Red giant','White dwarf'][s],['Gas falls inward. Compression heats the core.','Core hydrogen fusion supplies the energy radiated into space.','Core hydrogen runs out. A burning shell surrounds the contracting core and the envelope expands.','After helium burning the outer layers drift away. A dense remnant cools.'][s],'Simplified Sun-like sequence. Stage lengths and sizes are compressed. The Life of Stars experience compares this path with a massive star.')
 }else if(n==='Tesseract'){
 let pts=Array.from({length:16},(_,i)=>{let [x,y,z,w]=[1,2,4,8].map(k=>i&k?1:-1),a=u*T+t*.2,s=.39/(1.6-.5*(x*si(a)+w*co(a)));return P((x*co(a)-w*si(a))*s,y*s,z*s)});
 pts.forEach((v,i)=>{dot(v,.02,white);for(let k of [1,2,4,8])if(!(i&k))path([v,pts[i+k]],k===8?gold:blue,1.5)});
 teach('Rotation offset',Math.round(u*360)+'°','16 corners · 32 edges','The gold edges connect two cubes along a fourth spatial direction. Drag to rotate the 3D projection.','The X–W rotation is projected into three dimensions and then onto the screen. Time plays a different role in physical spacetime.')
 }else if(n==='Hidden direction'||n==='Extra dimensions'){
 let r=.025+u*.36;
 for(let i=0;i<=24;i++)curve(h=>P(i/12-1,r*si(h*T),r*co(h*T)),dim);
 for(let i=0;i<12;i++)path([-1,1].map(x=>P(x,r*si(i*pi/6),r*co(i*pi/6))),dim);
 curve(h=>P(2*h-1,r*si(h*6*pi),r*co(h*6*pi)),gold,2);dot(P(2*f-1,r*si(f*6*pi),r*co(f*6*pi)),.04,white);
 teach('Cable thickness',Math.round(u*100)+'%','One long direction · one circular','Shrink the circumference. From far away the surface looks like a line. Close up, you can travel around it too.','Analogy for compactification. Additional spatial dimensions are hypothetical. No observation establishes that space has this structure.')
 }else if(n==='GPS'){
 let days=1+Math.round(u*29);ball([0,0],.32,'Earth');ring(.92);let p=orbit(.92,t);dot(p,.035,gold);path([p,[0,0]],gold);label([0,-.77],'Gravity +45.7 µs/day',gold);label([0,.82],'Motion −7.2 µs/day',blue);
 teach('Days without correction',days,'Satellite gains ≈ '+(days*38.5).toFixed(1)+' µs','A satellite is higher in Earth’s gravity field and moves rapidly. The two effects oppose each other. Gravity wins here.','Typical GPS orbit. Approximate daily contributions relative to Earth clocks. Real positioning also accounts for orbit shape, rotation and propagation.')
 }else if(n==='Gravity redshift'||n==='Time near a hole'||n==='Frame dragging'||n==='Quantum gravity'){
 let spin=n==='Frame dragging',r=1.05+9.75*u,k=Math.sqrt(1-1/r);
 for(let j=0;j<8;j++)curve(a=>{let R=.19+.81*a,A=j*pi/4+(spin?u*2/R:0);return orbit(R,A)},dim);
 for(let j=1;j<7;j++){let R=.19+j*.12;ring(R);if(spin)dot(orbit(R,t*u*.12/R**3),.025,blue)}
 glow([0,0],.48,'#ff7925bb');dot([0,0],.172,'#ffda98');dot([0,0],.16,'#000003');
 if(!spin){let pos=orbit(.17*r**.7,.2);dot(pos,.028,blue);label([pos[0],pos[1]-.12],'Emitter');for(let j=0;j<6;j++)dot(orbit(.17*r**.7+((f+j/6)%1)*.9,.2),.015,gold)}
 teach(spin?'Relative spin':'Radius',spin?u.toFixed(2):r.toFixed(2)+' Rₛ',spin?'Local frames twist with rotation':n==='Gravity redshift'?'500 nm arrives at '+(500/k).toFixed(1)+' nm':'60 distant seconds → '+(60*k).toFixed(2)+' s',spin?'A spinning mass drags nearby inertial frames. Watch the inner markers advance faster.':n==='Quantum gravity'?'Exterior clocks follow relativity. What happens at the classical singularity remains unresolved. A tested quantum theory of gravity is still missing.':'Photons climbing outward arrive less frequently. A clock held near the horizon ticks slowly relative to a distant clock.',''+(spin?'Illustrative weak-field trend proportional to spin / radius³. Gravity Probe B measured the effect around Earth. This is not a Kerr trajectory calculation.':'Stationary emitter, nonrotating hole. Clock ratio = √(1 − Rₛ/r). Wavelength scales inversely. The geometry is compressed. Hovering requires thrust.'))
 }else if(chapter===5||n==='Worldlines'){
 b=Math.min(.99,u);G=1/Math.sqrt(1-b*b);
 if(n==='Worldlines'||n==='Twin journey'){
 let x=n==='Worldlines'?b:b*.5;
 path([[0,-.9],[0,.9]],white);path([[-1,.8],[1,.8]],dim);
 for(let s of [-1,1])path([[0,.8],[s*1.6,-.8]],gold);
 let at=h=>[1.6*x*(n==='Worldlines'?h:1-Math.abs(2*h-1)),.8-1.6*h];
 path([at(0),at(.5),at(1)],blue,3);dot(at(f),.04,blue);dot([0,.8-1.6*f],.03,white);label([-.36,-.89],'Time ↑');label([.6,.94],'Space →');
 teach('Ship speed',b.toFixed(3)+' c','10 station years → '+(10/G).toFixed(2)+' ship years',!b?'The clocks stay together. With no relative motion, they record the same time.':n==='Twin journey'?'The blue traveller turns around midway and reunites with the white station clock. Both always feel time passing normally.':'The gold edges trace light. The blue line connects events on the ship. Increasing speed moves that line closer to light.','One spatial dimension. Both legs use τ = t √(1 − v²/c²). Turnaround is instantaneous in this idealization. The station frame defines the 10 years.')
 }else if(n==='Light clock'){
 if(view){b=0}let h=view?1.45:1.45/G,start=-.725*b;
 const mx=start+1.45*f*b;
 g.save();
 g.fillStyle='#32659024';g.fillRect(X+S*(mx-.19),Y-S*h/2,S*.38,S*h);
 for(const y of [-h/2,h/2]){
   glow([mx,y],.27,'#60c8ff62');
   path([[mx-.18,y],[mx+.18,y]],blue,8);
 }
 g.restore();
 label([mx,-h/2-.095],'Upper mirror',blue);
 label([mx,h/2+.14],'Lower mirror',blue);
 const pulse=[mx,h*(.5-f)];
 path([[start,h/2],pulse],gold,2);
 glow(pulse,.15,'#ffb542e0');
 label([mx+(mx<0?.4:-.4),pulse[1]],'Light pulse',gold);
 for(let y of [-h/2,h/2])path([[-.17+start+1.45*f*b,y],[.17+start+1.45*f*b,y]],white,4);
 path([[start,h/2],[-start,-h/2]],dim,2);dot([start+1.45*b*f,h*(.5-f)],.04,gold);
 teach('Mirror speed',Math.min(.99,u).toFixed(3)+' c','One ship second → '+G.toFixed(3)+' station seconds','The moving mirror travels sideways during the light pulse. The station sees a longer diagonal path at the same light speed.','γ = 1/√(1 − v²/c²). Each pass is fitted to the view. A fixed mirror separation corresponds to a longer crossing time as speed rises.')
 }else{
 let train=n==='Train flashes',L=train?1.6:1.6/G;g.fillStyle='#476382';g.fillRect(X-S*L/2,Y+S*.08,S*L,S*.22);for(let j=-3;j<=3;j++){g.fillStyle='#afecff';g.fillRect(X+j*S*L/8-S*.033*L,Y+S*.11,.066*L*S,S*.08)}
 path([[-.8,-.45],[.8,-.45]],dim,6);label([0,-.59],train?'Station · simultaneous':'At rest · 100 m');
 path([[-L/2,.23],[L/2,.23]],blue,8);for(let s of [-1,1]){dot([s*.8,-.45],.09*(1-f),gold);dot([s*L/2,.23],.075*(1-((f+s*b*.22+1)%1)),white)}
 label([0,.56],train?'Moving frame · front first →':'Measured in motion');
 teach('Relative speed',b.toFixed(3)+' c',train&&!b?'Simultaneous in both frames':train?'Front flash earlier by '+(3*b*G).toFixed(2)+' s':'Moving length · '+(100/G).toFixed(2)+' m',!b?'The two frames coincide. Both observers agree on lengths and simultaneous flashes.':train?'Two flashes three light-seconds apart are simultaneous in the station frame. A train moving right assigns the right flash an earlier time.':'Measure both endpoints at the same time in the station frame. The passengers still measure their own car as 100 metres.',train?'Δt′ = −γvΔx/c². Flash animation illustrates ordering, not reception time.':'L = L₀/γ along the motion. This compares coordinate measurements, not photographs.')
 }
 }else if(chapter===2){
 let m=u*2,flat=n==='Falling freely',dip=(x,y)=>flat?0:-.41*m/Math.sqrt(1+18*(x*x+y*y));
 if(view&&n==='Curved geometry'){
 function warped(x,y,z){let k=1-.29*m*Math.exp(-2*(x*x+y*y+z*z));return P(x*k,y*k,z*k)}
 if(view===1){
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)for(let k=0;k<3;k++)curve(f=>{let a=[i/5,j/5];a.splice(k,0,f*1.7-.85);return warped(...a)},'#7ddfff38',1,22);
 if(m)star([0,0],.14*m**.5)
 }else{
 for(let i=-5;i<=5;i++)curve(f=>P(i*.16,0,f*1.6-.8),dim);
 for(let j of [0,1]){let a=j?.76:.48;let point=h=>orbit(a,h*T*(1+j)*Math.sqrt(m),h*1.6-.8);curve(point,j?blue:gold,2);dot(point(f),.026,white)}label([0,-.98],'Time ↑')
 }
 teach('Mass in Suns',m.toFixed(2),view===1?'Three spatial directions':'Two paths through time',view===1?'Drag to look through the lattice. The distortion suggests changes in geometry in several directions. Space has no physical fabric.':'Each helix stacks successive orbital positions along a time axis. Its height records time rather than altitude.','Illustrative coordinate geometry. The distortion and the winding rates are schematic, not solutions of the field equations.')
 }else{
 for(let j=-12;j<=12;j++)for(let flip of [0,1])curve(k=>{let x=2*k-1,y=j/12;return flip?P(y,x,dip(x,y)):P(x,y,dip(x,y))},dim,1,35);
 if(flat){
 let z=.7-1.3*f*f;
 for(let y of [-1,1])for(let x of [-1,1])path([P(.3*x,.3*y,z-.28),P(.3*x,.3*y,z+.28)],blue);
 for(let x of [-1,1])ball(P(x*(.15-.055*u*f*f),0,z),.066,'Earth',x);
 teach('Tidal gradient',u.toFixed(2),'Weightless in free fall','The cabin and the objects fall together. A small difference in the direction of gravity makes the objects approach each other.','Local equivalence principle. Relative motion is exaggerated. A finite cabin can detect curvature through tidal effects.')
 }else{
 ball(P(0,0,dip(0,0)+.13),.115+.07*u);
 for(let j of n==='Newton & Einstein'?[1,2]:[2])curve(k=>{let x=k*2-1,y=.32-j*m*.065*(Math.sqrt(x*x+.04)+x);return P(x,y,dip(x,y)+.08)},j===1?blue:gold,2);
 let rx=2*f-1,ry=.32-m*.13*(Math.sqrt(rx*rx+.04)+rx);dot(P(rx,ry,dip(rx,ry)+.08),.02,gold);
 teach('Mass in Suns',m.toFixed(2),'Grazing ray · '+(1.751*m).toFixed(3)+'″',n==='Newton & Einstein'?'Gold shows the relativistic bend. A historical Newtonian particle estimate in blue gives half the angle.':'Mass and energy change how clocks and rulers relate nearby events. Light follows locally straight paths through this geometry.','General relativity relates spacetime curvature to stress and energy. Weak-field bend ≈ 4GM/(bc²), with b one solar radius here. The vertical dip and ray bend are exaggerated.')}
 }
 }else if(n==='Einstein ring'){
 if(view===2){let im=photos.lens;if(!im){im=photos.lens=new Image();im.src='lens26.jpg'}if(im.naturalWidth){let k=Math.min(W/im.width,(H-110)/im.height)*zoom*(1+2*u);g.drawImage(im,X-im.width*k/2,Y-im.height*k/2,im.width*k,im.height*k)}
 status.textContent='Observation · Hubble';fact('LRG 3-757 · ESA/Hubble & NASA');
 teach('Inspection zoom',(1+2*u).toFixed(2)+' ×','The Cosmic Horseshoe','The blue arc is a distant galaxy. A massive foreground galaxy bends its light around the red centre. Compare the image with the alignment diagram.','Hubble observation of LRG 3-757. The separate schematic illustrates the principle, without fitting this specific lens.');}
 else{if(view){let h=u*.6;disk26(0,0,.23,t*.1,.25);ball([.9,0],.08,'Earth');disk26(-.9,h,.12,t*.15,.1);for(let s of [-1,1])curve(z=>[-.9+1.8*z,h*(1-z)+s*.36*(1-Math.abs(2*z-1))],gold,2);label([0,-.7],'Source → lens → Earth')}else{
 glow([0,0],.4,'#d6ad91aa');dot([0,0],.09,'#161628');
 for(let j of [-1,1])for(let k=0;k<7;k++)curve(h=>{let A=(h-.5)*pi/(1+8*u)+(j===1?0:pi);return [( .67+j*u*.23+k*.007)*co(A),(.67+j*u*.23+k*.007)*si(A)]},k===3?white:'#82ceff88',2);
 dot([u*.46,0],.023,gold);
 }teach('Misalignment',Math.round(u*100)+'%','Source · gold     Images · blue','Align the source behind the lens to form a ring. Move it off axis to separate the images into arcs.','Schematic extended source. A symmetric lens and perfect alignment can produce an Einstein ring. Arc lengths are illustrative.')}
 }else if(n==='Spectral lines'||n==='Elements'||n==='Doppler shift'||n==='Star colours'){
 let temp=3000+7000*u,v=n==='Doppler shift'?(u-.5)*.32:0,shift=Math.sqrt((1+v)/(1-v));
 let stellar=n==='Star colours',lambda=2898000/temp;
 star([0,-.44],.31,stellar?temp:5800);
 const xx=l=>(l-650)/425;
 for(let j=0;j<425;j++){let l=225+2*j;path([[xx(l),.26],[xx(l),.46]],l<380?'#403966':l>700?'#6b2d31':'hsl('+(270-(l-380)*.84)+' 88% 55%)',S/190+1)}
 let hydrogen=n!=='Elements'||u<.5,lines=hydrogen?[410.2,434,486.1,656.3]:[447.1,501.6,587.6,667.8];
 if(stellar){let flux=l=>(lambda/l)**5*Math.expm1(4.965)/Math.expm1(4.965*lambda/l);curve(x=>[2*x-1,.25-.26*flux(225+x*850)],white,2);path([[xx(lambda),0],[xx(lambda),.5]],gold,2)}
 else for(let l of lines){path([[xx(l),.16],[xx(l),.23]],white,2);path([[xx(l*shift),.26],[xx(l*shift),.46]],'#02040c',n==='Spectral lines'?1+4*u:2)}
 label([-.82,.64],'UV');label([-.22,.64],'Visible');label([.57,.64],'Infrared');
 if(stellar)teach('Temperature',temp.toFixed(0)+' K','Peak · '+Math.round(lambda)+' nm · '+(lambda<380?'Ultraviolet':lambda>700?'Infrared':'Visible'),'Hotter stars emit more at shorter wavelengths. The curve peaks at the gold line. The combined visible wavelengths determine the star’s colour.','Normalized Planck spectrum per wavelength. Wien peak ≈ 2,898,000/T nm. Approximate blackbody colour on solar texture. Display range 225–1,075 nm.');
 else teach(n==='Doppler shift'?'Radial velocity':n==='Elements'?'Element':'Line width',n==='Doppler shift'?v.toFixed(3)+' c':n==='Elements'?hydrogen?'Hydrogen':'Helium':Math.round(u*100)+'%',(hydrogen?'Hα':'He I')+' · '+(lines[hydrogen?3:2]*shift).toFixed(1)+' nm', (hydrogen&&656.3*shift>700?'Hydrogen alpha has shifted into the infrared. ':v<0?'The source approaches, shifting lines toward blue. ':v>0?'Recession shifts lines toward red. ':'Gas absorbs specific wavelengths. ')+'White ticks mark laboratory wavelengths. Dark lines mark the observed pattern.','Selected hydrogen or helium lines, 225–1,075 nm. λobs / λrest = √((1 + β)/(1 − β)). Invisible bands are assigned colours.')
 }else if(chapter===8){
 let v=u*180;
 if(n==='Dark halo')glow([0,-.29],1.05,'#478bf177');
 disk26(0,-.3,.74,t*.08,.08);
 let pos=(r,y)=>[-.8+r/44.08*1.6,.86-y*.003],vis=a=>a[3]*Math.abs(a[3])+.5*a[4]**2,model=a=>Math.sqrt(Math.max(0,vis(a)+v*v*(1-Math.atan(a[0]/2)*2/a[0])));
 g.fillStyle='#020914bf';g.fillRect(X-S,Y+S*.16,2*S,S*.83);
 for(let y of [0,100,200]){path([pos(0,y),pos(44,y)],dim);label([-.93,.89-y*.003],y+'')}
 for(let a of ngc){path([pos(a[0],a[1]-a[2]),pos(a[0],a[1]+a[2])],white);dot(pos(...a),.009,white)}
 path(ngc.map(a=>pos(a[0],Math.sqrt(vis(a)))),gold,2);path(ngc.map(a=>pos(a[0],model(a))),blue,2);
 label([0,1.02],'Radius · 0 → 44 kpc');label([0,.15],'Speed · km/s');
 teach('Halo speed',v.toFixed(1)+' km/s','Outer model · '+model(ngc.at(-1)).toFixed(1)+' km/s','White points are measured speeds with uncertainties. Gold shows gas and stars. Adjust the cyan halo model to follow the outer points.','SPARC NGC 3198, Lelli, McGaugh & Schombert (2016). Disk mass-to-light ratio 0.5, pseudo-isothermal halo core 2 kpc. Illustrative disk above the chart. No formal fit.');fact('NGC 3198 · 44.08 kpc · observed 149 ± 3 km/s')
 }else if(n==='Distance ladder'){
 let i=Math.min(2,Math.floor(3*u));
 for(let j=0;j<3;j++){let p=P((j-1)*.75,0,(j-1)*.4);if(j>0)path([P((j-2)*.75,0,(j-2)*.4),p],j<=i?blue:dim,2);let r=j===1?.12+.035*si(T*f):j===2?.07+.14*Math.exp(-Math.abs(f-.26)*(f<.26?20:4)):.10;ball(p,r,'Sun',j);if(i===j)glow(p,.4,'#aabbff88');label([p[0],p[1]+.36],['Parallax','Cepheid','Type Ia'][j],j===i?gold:white)}
 if(i){let fn=h=>i===1?.5+.46*si(T*h):Math.exp(-Math.abs(h-.26)*(h<.26?20:4));curve(h=>[1.5*h-.75,-.55-.32*fn(h)],blue,2);dot([1.5*f-.75,-.55-.32*fn(f)],.02,gold);label([0,.88],'Brightness over time')}teach('Calibration step',(i+1)+' / 3',['Measure an angle','Time a pulsation','Compare explosions'][i],['Nearby stars shift against distant stars as Earth orbits. Their parallax fixes distance geometrically.','Cepheids with known distances link pulsation period to intrinsic luminosity. Compare that luminosity to apparent brightness in another galaxy.','A galaxy with both Cepheids and a Type Ia supernova calibrates the standardized supernova luminosity for much larger distances.'][i],'Each step inherits uncertainty from earlier steps. The inverse-square relation is F = L/(4πd²) with luminosity distance d. Sizes and spacing are illustrative.')
 }else if(n==='Parallax'){
 let d=1+99*u,p=orbit(.8,t),star=P(0,0,.52+.42*u);
 ring(.8);ball([0,0],.115);ball(p,.068,'Earth');glow(star,.12,'#bbddff');dot(star,.025,white);path([p,star,p.map(v=>-v)],blue);
 fact((d*3.26156).toFixed(2)+' ly · '+Math.round(d*206265).toLocaleString()+' AU · '+(d*3.08568e13).toExponential(2)+' km');teach('Star distance',d.toFixed(1)+' pc','Parallax · '+(1/d).toFixed(4)+' arcsec',n==='Parallax'?'Compare Earth’s view six months apart. A more distant star shifts less against the background.':'Nearby parallax calibrates pulsating Cepheid stars. Cepheids calibrate Type Ia supernovae in shared galaxies, extending our reach.','Distance in parsecs = 1 / parallax in arcseconds. The angle is half the full apparent shift for this geometry. Distances compressed.')
 }else if(n==='Density'){
 let r=.5+1.5*u;ball([0,0],.37*r,'Earth');ring(.37);
 teach('Radius',r.toFixed(2)+' Earths','Mean density · '+(5.51/r**3).toFixed(2)+' g/cm³','Keep Earth’s mass fixed while spreading it through a larger sphere. Double the radius to reduce density eightfold.','Mean density = 3M/(4πR³). The surface map is illustrative. A real planet would adjust internally.')
 }else if(n==='Entropy'){
 for(let [x,y,z] of cloud.slice(0,450)){let k=x>.5?1:-1;dot(P(k*(Math.abs(x-.5)*2*(1-u)+si(t*z+y*T)*u),y-.5,z-.5),.013,k===1?blue:gold)}
 teach('Mixing',Math.round(u*100)+'%','Two populations · one volume','A mixed gas can be arranged in many more ways than separated gas. This helps explain the statistical direction of time.','S = k ln Ω for equally likely microstates. This slider illustrates mixing. It does not calculate entropy or simulate collisions.')
 }else if(n==='Cosmic inventory'||n==='Microwave sky'){
 for(let [x,y,z] of cloud){let m=n==='Microwave sky',a=(x+y)*T+t*.04,R=m?Math.sqrt(1-(2*y-1)**2):Math.sqrt(y);dot(orbit(R,a,m?2*y-1:z-.5),m?.026:(Math.min(2,Math.floor(u*3))===(x<.05?0:x<.32?1:2)?.022:.007),m?si(x*32+y*18)+z>u?gold:blue:x<.05?white:x<.32?blue:pink)}
 teach(n==='Microwave sky'?'Contrast threshold':'Highlight',Math.round(u*100)+'%',n==='Microwave sky'?'Today · about 2.7 K':u<.33?'Ordinary matter ≈ 5%':u<.66?'Dark matter ≈ 27%':'Dark energy ≈ 68%',n==='Microwave sky'?'The oldest freely travelling light comes from about 380,000 years after the Big Bang. Tiny temperature variations trace early density fluctuations.':'White represents ordinary matter, blue dark matter and pink dark energy. These are approximate shares of the present energy budget.','Conceptual samples, not an observational sky map or physical distribution. The percentages depend on the cosmological model.')
 }else{
 let scale=.1+.9*u,a=scale+(1-scale)*f,ph=n==='Travelling photon'||n==='Expanding space';
 for(let [x,y,z] of cloud.slice(0,340))glow(P((x-.5)*2*a,(y-.5)*2*a,(z-.5)*2*a),.05,gold);
 let start=P(-a,0,0),end=P(a,0,0);path([start,end],blue);ball(start,.055);ball(end,.048,'Earth');dot(P(-a+2*a*(scale===1?f:Math.log(a/scale)/Math.log(1/scale))),.026,white);
 teach('Emission scale',scale.toFixed(2),'Redshift today · '+(1/scale-1).toFixed(2),'Watch the two endpoints separate during the light journey. Earlier emission gives light more time to stretch. Nearby bound systems can stay together.','Illustrative linear expansion a ∝ time with rescaled endpoints. Light crosses comoving space as ∫ c dt/a. 1 + z = 1/a at reception today. See Universe for the matter and dark energy model.')
 }
 raf=requestAnimationFrame(frame)
}
})();
