(()=>{
const by=id=>document.getElementById(id),Q=s=>document.querySelector(s),pi=Math.PI,T=pi*2,co=Math.cos,si=Math.sin;
const chapters=[
['Scale','How big is the universe?','Parallax|Distance ladder|Expanding space',0],
['Matter','What are we made of?','Elements|Density|Cosmic inventory',3],
['Gravity','Why do objects attract?','Falling freely|Curved geometry|Newton & Einstein',2],
['Motion','Why do planets orbit?','Binary stars|Earth & Moon|Sun & Jupiter|Three bodies|Resonance|Gravity assist|Lagrange points',1],
['Light','How do we see distant objects?','Spectral lines|Doppler shift|Einstein ring',6],
['Time','Can clocks disagree?','Light clock|Train flashes|Twin journey|Length contraction|GPS|Gravity redshift',2],
['Dimensions','What is spacetime?','Worldlines|Tesseract|Hidden direction',2],
['Stars','How do stars change?','Star colours|Stellar life',4],
['Galaxies','What holds galaxies together?','Rotation curves|Dark halo',6],
['Black holes','What happens near the horizon?','Time near a hole|Frame dragging|Merging holes',2],
['Cosmology','How did the universe evolve?','Cosmic history|Travelling photon|Microwave sky',3],
['Frontiers','What remains unknown?','Entropy|Quantum gravity|Extra dimensions',5]
];
const sources=['https://science.nasa.gov/asset/hubble/three-steps-to-the-hubble-constant-2/','https://science.nasa.gov/universe/','https://www.einstein-online.info/en/','https://science.nasa.gov/solar-system/orbits-and-keplers-laws/','https://science.nasa.gov/ems/','https://www.einstein-online.info/en/','https://www.einstein-online.info/en/','https://science.nasa.gov/universe/stars/types/','https://science.nasa.gov/universe/dark-matter-dark-energy/','https://science.nasa.gov/universe/black-holes/','https://science.nasa.gov/universe/','https://home.cern/science/physics/extra-dimensions-gravitons-and-tiny-black-holes'];
const terms={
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
let chapter=0,mode='',t=0,playing=true,yaw=0,pitch=.44,zoom=1,raf,previous,setup,paint,resetModel;
const button=(name,fn,parent)=>{let b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=e=>{e.stopPropagation();fn(b)};parent.append(b);return b};
function launch(i,sub){
 chapter=i;let [title,question,list,page]=chapters[i];
 dialog.innerHTML='<header><strong>'+String(i+1).padStart(2,'0')+' / '+title+'</strong><button id="close25">Done ×</button></header><div class="layout25"><div class="stage25"><canvas id="sky25" tabindex="0" aria-label="Interactive diagram. Drag to rotate spatial scenes or use arrow keys"></canvas><div class="tools25"></div></div><article><h2>'+question+'</h2><div id="modes25"></div><label id="control25"><span></span><output></output><input type="range" min="0" max="100"></label><strong id="read25"></strong><p id="explain25"></p><details><summary>Model & evidence</summary><p id="math25"></p><a target="_blank" rel="noopener" href="'+sources[i]+'">Reference ↗</a></details><footer></footer></article></div>';
 by('close25').onclick=()=>dialog.close();
 const modes=list.split('|');for(let n of modes)button(n,()=>choose(n),by('modes25'));
 let tools=dialog.querySelector('.tools25'),foot=dialog.querySelector('footer');
 button('Pause',b=>{playing=!playing;b.textContent=playing?'Pause':'Play'},tools).id='pause25';
 button('↺ Restart',()=>choose(mode),tools);
 button('−',()=>zoom=Math.max(.55,zoom/1.2),tools);button('+',()=>zoom=Math.min(2.5,zoom*1.2),tools);
 button('All chapters',()=>{dialog.close();if(!by('academy').open)window.openReading(page,2,0);if(by("index25").hidden)index(by("academy"));by('academy').querySelector('.guideNav25 button').textContent='← Back'},foot);
 button('Next · '+chapters[(i+1)%12][0]+' →',()=>launch((i+1)%12),foot);
 let c=by('sky25'),drag;
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
 c.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.012;pitch=Math.max(-1.5,Math.min(1.5,pitch+(e.clientY-drag[1])*.012));drag=[e.clientX,e.clientY]};
 c.onlostpointercapture=()=>drag=null;
 c.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();yaw+=.12*((e.key=='ArrowRight')-(e.key=='ArrowLeft'));pitch+=.12*((e.key=='ArrowDown')-(e.key=='ArrowUp'))};
 if(!dialog.open)dialog.showModal();dialog.querySelector('article').scrollTop=0;choose(modes.includes(sub)?sub:modes[0]);
}
function choose(n){
 mode=n;zoom=1;t=yaw=0;pitch=.44;previous=0;playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 by('pause25').textContent=playing?'Pause':'Play';for(let b of by('modes25').children)b.setAttribute('aria-pressed',b.textContent===n);
 let ref=dialog.querySelector('details a');ref.href=({'Frame dragging':'https://einstein.stanford.edu/MISSION/mission1.html','Lagrange points':'https://science.nasa.gov/solar-system/resources/faq/what-are-lagrange-points/','GPS':'https://archive.gps.gov/cgsic/meetings/2011/mclefresh.pdf','Rotation curves':'https://science.nasa.gov/universe/stories/quick-reads/dark-matter-101-looking-for-the-missing-mass/'})[n]||sources[chapter];
 let input=by('control25').querySelector('input');input.value=({ 'Light clock':80,'Twin journey':80,'Length contraction':80,'Train flashes':80,'Einstein ring':0,'Rotation curves':0,'Dark halo':100,'Expanding space':10,'Time near a hole':20,'Gravity assist':5,'Cosmic history':67,'Travelling photon':30})[n]??50;
 input.oninput=()=>{if(['Three bodies','Gravity assist'].includes(mode)){t=0;resetModel()}};
 resetModel();cancelAnimationFrame(raf);frame(performance.now())
}
dialog.onclose=()=>cancelAnimationFrame(raf);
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
 chapters.forEach(([name,q],i)=>{let b=button('',()=>launch(i),menu);b.innerHTML='<small>'+String(i+1).padStart(2,'0')+'　'+name+'</small><b>'+q+' ↗</b>'});
 let bar=document.createElement('div');bar.className='atlas25 guideNav25';article.prepend(bar);
 let topic=[0,3,5,10,7,11,8][page];button('▷ '+chapters[topic][1],()=>launch(topic),bar);
 if(page===5){bar.querySelector('button').remove();header.querySelector('.levels').hidden=true;
 let search=document.createElement('input');search.type='search';search.placeholder='Find a term or example';search.setAttribute('aria-label',search.placeholder);bar.append(search);
 let entries=[...article.querySelectorAll('details')];search.oninput=()=>entries.forEach(el=>el.hidden=!el.textContent.toLowerCase().includes(search.value.toLowerCase()));
 for(let el of entries){let word=el.querySelector('summary').textContent;
 let id=/eccentric|apsis|semimajor|bary|angular|escape/i.test(word)?3:/hole|horizon|tidal|singularity|accretion|Rₛ/.test(word)?9:/entropy|vacuum/i.test(word)?11:/metric|space|timelike|lightlike/i.test(word)?6:/redshift|lens|doppler|spectral/i.test(word)?4:/factor|filament|microwave|Mpc/.test(word)?10:/luminosity|R☉/i.test(word)?7:/time|lorentz|frame|^c$/i.test(word)?5:/density/i.test(word)?1:/gravity|^g$/.test(word)?2:0;
 let box=document.createElement('div');box.className='atlas25';el.append(box);
 button('▷ Explore '+chapters[id][0],()=>launch(id,word==='Gravitational lensing'?'Einstein ring':word==='Doppler effect'?'Doppler shift':word==='Density'?'Density':undefined),box);
 let diagram=document.createElementNS('http://www.w3.org/2000/svg','svg');diagram.setAttribute('viewBox','0 0 300 78');diagram.style.width='100%';diagram.setAttribute('aria-hidden','true');
 const ink=['#8bdcff','#ffc380','#c2a6ff','#ff99ae'];
 let forms=word==='Eccentricity'?['M 10 34 a 23 23 0 1 1 46 0 a 23 23 0 1 1 -46 0','M 76 34 a 32 16 0 1 1 64 0 a 32 16 0 1 1 -64 0','M 208 8 Q 124 34 208 60','M 292 8 Q 186 34 292 60']:null;
 let art=forms?forms.map((v,j)=>'<path d="'+v+'" stroke="'+ink[j]+'" fill="none" stroke-width="2"/><text x="'+(33+j*75)+'" text-anchor="middle" y="74" fill="'+ink[j]+'" font-size="12">'+['e = 0','0 &lt; e &lt; 1','e = 1','e &gt; 1'][j]+'</text>').join(''):'';
 if(forms){diagram.innerHTML=art;el.querySelector('p').after(diagram)}
 if(word==='Eccentricity')button('Compare escape paths',()=>{d.close();window.enterLab('laboratory',2,5,0)},box)
 }
 }
 for(let sel of article.querySelectorAll('select')){
 let box=document.createElement('div');box.className='atlas25 picks25';sel.parentElement.after(box);sel.hidden=true;
 let opts=[...sel.options],buttons=opts.map((o,j)=>button(o.textContent,b=>{sel.selectedIndex=j;sel.dispatchEvent(new Event('input',{bubbles:true}));sync()},box));
 function sync(){buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===sel.selectedIndex))}
 sync();if(opts.length>12){let f=document.createElement('input');f.placeholder='Find '+(sel.id==='worldA'?'first':'second')+' object';f.type='search';f.setAttribute('aria-label',f.placeholder);box.prepend(f);f.oninput=()=>buttons.forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(f.value.toLowerCase()))}
 }
};

const addon=(el,n,sub,label)=>{
 let a=document.createElement('div');a.className='atlas25 guideNav25';el.after(a);button('▷ '+label,()=>launch(n,sub),a);return a
};
let laws=addon(by('whyOrbit'),3,null,'Multiple bodies'),law=0;
for(let [i,name] of ['Path','Foci','Equal areas','Periods'].entries())button(name,b=>{
 law=i;for(let a of laws.children)a.setAttribute('aria-pressed',a===b);
 if(i===1||i===2)Q('[data-speed="78"]').click();
 if(i===3)Q('[data-speed="100"]').click()
},laws);
let caption=document.createElement('small');laws.after(caption);
window.drawLaws=(g,m,project,s)=>{
 let p=project([0,0,0]),a=m.launch/(2-m.ratio**2),d=labState.days;
 let txt=law===0?'':m.escape?'Choose a bound orbit to compare Kepler’s laws.':[
 '','The star sits at one focus. The second focus is empty. A circle has coincident foci.',
 'Gold and blue cover equal physical areas in '+(m.duration/10).toFixed(1)+' days each. Tilt changes their apparent area.',
 'The inner orbit has half the radius and takes '+(m.duration/Math.sqrt(8)).toFixed(1)+' days versus '+m.duration.toFixed(1)+' days. T² ∝ a³.'
 ][law];
 if(!m.escape&&law===3&&m.eccentricity>1e-9)txt='The inner orbit has half the semimajor axis and takes '+(m.duration/Math.sqrt(8)).toFixed(1)+' days. T² ∝ a³.';
 if(caption.textContent!==txt)caption.textContent=txt;
 if(!law||m.escape)return;
 g.save();g.lineWidth=1.5;
 const trace=(points,col,fill=false)=>{g.beginPath();points.forEach(v=>g.lineTo(v[0],v[1]));g.strokeStyle=col;g.stroke();if(fill){g.fillStyle=col;g.fill()}};
 if(law===1){
 let f=project([2*(m.launch-a),0,0]);trace([p,project(s.point),f],'#ffdfa7');g.fillStyle='#ffe1aa';g.beginPath();g.arc(...f.slice(0,2),5,0,T);g.fill();g.fillText('F₂',f[0]+9,f[1]-7)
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
 let html=clockMode===0?'The faces round to whole seconds. The near clock loses '+lag+' ms per far-clock day.':clockMode===1?'<small>One full bar = 100 ms of accumulated lag · wraps every 100 ms</small><progress max="100" value="'+x%100+'"></progress>'+x+' ms behind':[['Day',1],['Year',365.25],['Decade',3652.5],['Century',36525]].map(([s,v])=>'<div>'+s+'　'+(lag*v/1000).toFixed(4)+' s</div>').join('');
 if(report.innerHTML!==html)report.innerHTML=html
}
new MutationObserver(renderClock).observe(by('solarClockGap'),{childList:true,subtree:true,characterData:true});renderClock();
let bodies,history;
resetModel=()=>{
 const u=+Q('#control25 input').value/100;
 // Planar Newtonian motion in normalized units. Figure-eight initial conditions.
 bodies=mode==='Three bodies'?[[.97000436,-.24308753,.466203685,.43236573,1],[-.97000436,.24308753,.466203685,.43236573,1],[0,0,-.93240737,-.86473146*(.96+.08*u),1]]:[[0,0,0,-.003,1],[1,0,0,1,.003],[1.115+u*.095,-.88,-.18,1.8,0]];
 history=[]
};
function advance(dt){
 const force=h=>{for(let a of bodies)for(let b of bodies)if(a!==b){let x=b[0]-a[0],y=b[1]-a[1],f=h*b[4]/(x*x+y*y+1e-9)**1.5;a[2]+=x*f;a[3]+=y*f}};
 let steps=Math.ceil(dt/.0015);
 for(let j=0;j<steps;j++){let h=dt/steps;force(h/2);for(let a of bodies){a[0]+=h*a[2];a[1]+=h*a[3]}force(h/2)}
 if(steps){history.push(bodies.map(a=>a.slice(0,2)));if(history.length>260)history.shift()}
}
let rand=1234,random=()=>((rand=Math.imul(rand,1664525)+1013904223>>>0)/4294967296);
const cloud=Array.from({length:1500},()=>[random(),random(),random()]);
function frame(now){
 if(!dialog.open)return;
 let dt=previous&&playing?Math.min(.05,(now-previous)/1000):0;previous=now;t+=dt;
 let c=by('sky25'),g=c.getContext('2d'),W=c.clientWidth,H=c.clientHeight,D=Math.min(2,devicePixelRatio);
 if(W<1||H<1){raf=requestAnimationFrame(frame);return}
 if(c.width!==Math.round(W*D)||c.height!==Math.round(H*D)){c.width=Math.round(W*D);c.height=Math.round(H*D)}
 let S=Math.min(W,H-48)*.39*zoom,X=W/2,Y=H/2-20;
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
 let nodes=[Q('#control25 span'),Q('#control25 output'),by('read25'),by('explain25'),by('math25')];
 [title,value,result,text,math].forEach((s,i)=>{if(nodes[i].textContent!==s)nodes[i].textContent=s})
 }
 let n=mode;
 if(chapter===3){
 if(n==='Three bodies'||n==='Gravity assist'){
 let tri=n==='Three bodies',k=tri?.85:.49;
 if(t>(tri?13:4)){resetModel();t=0}advance(dt*(tri?.6:.55));
 let pos=([x,y])=>P(x*k,y*k);
 bodies.forEach((a,j)=>{path(history.map(v=>pos(v[j])),[gold,blue,pink][j]);ball(pos(a),tri?.09:[.1,.025,.011][j],tri?'Sun':['Sun','Jupiter','Earth'][j],j)});
 teach(tri?'Third body speed':'Launch offset',tri?((.96+.08*u)*100).toFixed(1)+'%':(.115+.095*u).toFixed(2),'Speed relative to primary · '+Math.hypot(bodies[2][2]-bodies[0][2],bodies[2][3]-bodies[0][3]).toFixed(3)+' units',tri?'Three equal masses share a figure eight at 100%. Change one initial velocity to break the symmetry.':'The small probe can gain or lose energy relative to the star as the planet moves. Adjust its approach and watch the trail.','Numerical Newtonian integration with G = 1, arbitrary units, enlarged bodies and a tiny softening length. The flyby uses a massless probe. Short runs repeat.'); 
 }else if(n==='Resonance'||n==='Lagrange points'){
 let a=t*.45+u*T;
 if(n==='Resonance'){let ratio=[1.5,2,3][Math.round(u*2)],r=.94/ratio**(2/3);ball([0,0],.11);ring(r);ring(.94);ball(orbit(r,t*.45*ratio),.05,'Io');ball(orbit(.94,t*.45),.07,'Europa');teach('Period ratio',ratio+' ×','Inner revolutions per outer orbit · '+ratio,'Watch how the planets repeatedly line up. Io and Europa have periods close to 1:2.','Kepler’s third law sets the radius ratio. This illustration omits the mutual forces that can maintain resonance.')}
 else{let q=.001;ball(orbit(-q,a),.13);ring(.8);ball(orbit(.8,a),.065,'Jupiter');[[.932,0],[1.069,0],[-1.0004,0],[1,pi/3],[1,-pi/3]].forEach(([r,j],i)=>{let p=orbit(.8*r,a+j);dot(p,.02,blue);label([p[0],p[1]+(i===0?-.14:.16)],'L'+(i+1))});teach('Starting phase',Math.round(u*360)+'°','Five co-rotating positions','At these points, a small object can keep its place relative to the two larger bodies. L₄ and L₅ form triangles.','Approximate circular Sun–Jupiter restricted model. L₁ to L₃ are unstable. L₄ and L₅ are stable to small disturbances at this mass ratio.')}
 }else{
 let earth=n==='Earth & Moon',binary=n==='Binary stars',q=binary?.1+.9*u:earth?.0123:.000955,r=q/(1+q),a=t*.6+u*T;
 ring(1-r);ring(r,gold);let pair=[[orbit(-r,a),earth?.21:.16,earth?'Earth':'Sun'],[orbit(1-r,a),binary?.12:.07,binary?'Sun':earth?'Moon':'Jupiter']];
 pair.sort((a,b)=>a[0][2]-b[0][2]).forEach(([p,r,name],j)=>ball(p,r,name,j));dot([0,0],.014,blue);label([0,-.31],'Barycentre',blue);path([[0,-.28],[0,0]],blue);
 teach(binary?'Mass ratio':'Starting phase',binary?q.toFixed(2):Math.round(u*360)+'°','Primary offset · '+(100*r).toFixed(3)+'% of separation','Both bodies move around the cyan point. The more massive one travels the smaller circle.','Circular two-body solution. r₁ / separation = m₂ / (m₁ + m₂). Time and diameters are illustrative. The marker shows the centre through the surface.')
 }

 }else if(n==='Stellar life'){
  const s=Math.min(3,Math.floor(u*4)),r=[.32,.27,.56,.055][s];
  if(s===0||s===3)for(let [a,b,h] of cloud){let R=(s===0?.92-.5*u:.46+(u-.75)*1.7)*(.65+b*.5);glow(orbit(R,a*T+t*.08,(h-.5)*R),.08,s===0?'#d889b41f':'#67eaff26')}
  ball([0,0],r);glow([0,0],r*1.45,['#ff702288','#ffdf8e44','#ff3000aa','#e2faffff'][s]);
  teach('Life stage',(s+1)+' / 4',['Protostar','Main sequence','Red giant','White dwarf'][s],['Gas falls inward. Compression heats the core.','Core hydrogen fusion supplies the energy radiated into space.','Core hydrogen runs out. A burning shell surrounds the contracting core and the envelope expands.','After helium burning the outer layers drift away. A dense remnant cools.'][s],'Simplified Sun-like sequence. Stage lengths and sizes are compressed. The Life of Stars experience compares this path with a massive star.')
 }else if(n==='Cosmic history'){
  let s=Math.min(4,Math.floor(u*5));
  for(let [a,b,h] of cloud.slice(0,750)){let R=Math.sqrt(b)*(.5+.12*s),A=T*a+t*.08;let p=orbit(R,A,(h-.5)*(s<3?1:.3));glow(p,s<2?.14:.03,s===0?'#ffb14744':s===1?'#b0d2ff33':s===2?'#b5e6ff88':'#fff4ddad')}
  if(s>1)ball([0,0],s===2?.13:.22);if(s===4)ball(orbit(.8,t*.4),.08,'Earth');
  teach('Milestone',(s+1)+' / 5',['Hot plasma','About 380,000 years','First few hundred million years','Galaxies grow','About 9.2 billion years'][s],['Scattering by free electrons makes the early plasma opaque.','Atoms form and light begins travelling freely through space.','Gravity draws gas into the first stars. Their exact ignition dates are uncertain.','Mergers and gas accretion build larger galaxies.','The Solar System forms from chemically enriched gas and dust.'][s],'Illustrated milestones after the Big Bang. Steps have unequal duration and changing scale. Use Timeline for a linear age reference.')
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
 teach('Ship speed',b.toFixed(3)+' c','10 station years → '+(10/G).toFixed(2)+' ship years',n==='Twin journey'?'The blue traveller turns around midway and reunites with the white station clock. Both always feel time passing normally.':'The gold edges trace light. The blue line connects events on the ship. Increasing speed moves that line closer to light.','One spatial dimension. Both legs use τ = t √(1 − v²/c²). Turnaround is instantaneous in this idealization. The station frame defines the 10 years.')
 }else if(n==='Light clock'){
 let h=1.45/G,start=-.725*b;
 for(let y of [-h/2,h/2])path([[-.17+start+1.45*f*b,y],[.17+start+1.45*f*b,y]],white,4);
 path([[start,h/2],[-start,-h/2]],dim,2);dot([start+1.45*b*f,h*(.5-f)],.04,gold);
 teach('Mirror speed',b.toFixed(3)+' c','One ship second → '+G.toFixed(3)+' station seconds','The moving mirror travels sideways during the light pulse. The station sees a longer diagonal path at the same light speed.','γ = 1/√(1 − v²/c²). Each pass is fitted to the view. A fixed mirror separation corresponds to a longer crossing time as speed rises.')
 }else{
 let train=n==='Train flashes',L=train?1.6:1.6/G;
 path([[-.8,-.45],[.8,-.45]],dim,6);label([0,-.59],train?'Station · simultaneous':'At rest · 100 m');
 path([[-L/2,.23],[L/2,.23]],blue,8);for(let s of [-1,1]){dot([s*.8,-.45],.09*(1-f),gold);dot([s*L/2,.23],.075*(1-((f+s*b*.22+1)%1)),white)}
 label([0,.56],train?'Moving frame · front first →':'Measured in motion');
 teach('Relative speed',b.toFixed(3)+' c',train?'Front flash earlier by '+(3*b*G).toFixed(2)+' s':'Moving length · '+(100/G).toFixed(2)+' m',train?'Two flashes three light-seconds apart are simultaneous in the station frame. A train moving right assigns the right flash an earlier time.':'Measure both endpoints at the same time in the station frame. The passengers still measure their own car as 100 metres.',train?'Δt′ = −γvΔx/c². Flash animation illustrates ordering, not reception time.':'L = L₀/γ along the motion. This compares coordinate measurements, not photographs.')
 }
 }else if(chapter===2){
 let m=u*2,flat=n==='Falling freely',dip=(x,y)=>flat?0:-.41*m/Math.sqrt(1+18*(x*x+y*y));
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
 teach('Mass in Suns',m.toFixed(2),'Grazing ray · '+(1.751*m).toFixed(3)+'″',n==='Newton & Einstein'?'Gold shows the relativistic bend. A historical Newtonian particle estimate in blue gives half the angle.':'Mass and energy change how clocks and rulers relate nearby events. Light follows locally straight paths through this geometry.','General relativity relates spacetime curvature to stress and energy. Weak-field bend ≈ 4GM/(bc²), with b one solar radius here. The vertical dip and ray bend are exaggerated.')
 }
 }else if(n==='Einstein ring'){
 glow([0,0],.4,'#d6ad91aa');dot([0,0],.09,'#161628');
 for(let j of [-1,1])for(let k=0;k<7;k++)curve(h=>{let A=(h-.5)*pi/(1+8*u)+(j===1?0:pi);return [( .67+j*u*.23+k*.007)*co(A),(.67+j*u*.23+k*.007)*si(A)]},k===3?white:'#82ceff88',2);
 dot([u*.46,0],.023,gold);
 teach('Misalignment',Math.round(u*100)+'%','Source · gold     Images · blue','Align the source behind the lens to form a ring. Move it off axis to separate the images into arcs.','Schematic extended source. A symmetric lens and perfect alignment can produce an Einstein ring. Arc lengths are illustrative.')
 }else if(n==='Spectral lines'||n==='Elements'||n==='Doppler shift'||n==='Star colours'){
 let temp=3000+7000*u,v=n==='Doppler shift'?(u-.5)*.32:0,shift=Math.sqrt((1+v)/(1-v));
 ball([0,-.35],.3);glow([0,-.35],.52,temp>6500?'#8ccaffcc':'#ff741c99');
 for(let j=0;j<320;j++)path([[-1+j/160,.25],[-1+j/160,.52]],'hsl('+(270-j*.84)+' 89% 58%)',S/150+1);
 let hydrogen=n!=='Elements'||u<.5,lines=hydrogen?[410.2,434,486.1,656.3]:[447.1,501.6,587.6,667.8];
 for(let l of lines){let x=(l*shift-380)/160-1;if(Math.abs(x)<1)path([[x,.25],[x,.52]],'#040715',n==='Spectral lines'?1+5*u:3)}
 label([-.7,.67],'380 nm');label([.7,.67],'700 nm');
 teach(n==='Doppler shift'?'Radial velocity':n==='Elements'?'Element':n==='Spectral lines'?'Line width':'Temperature',n==='Doppler shift'?v.toFixed(3)+' c':n==='Elements'?hydrogen?'Hydrogen':'Helium':n==='Spectral lines'?Math.round(u*100)+'%':temp.toFixed(0)+' K',n==='Star colours'?'Peak wavelength · '+Math.round(2898000/temp)+' nm':(hydrogen?'Hα':'He I')+' · '+(lines[hydrogen?3:2]*shift).toFixed(1)+' nm','Cooler gas absorbs specific wavelengths. Astronomers match the pattern of dark lines to laboratory spectra. A receding source shifts the pattern toward red.','Illustrative colour strip with selected visible lines. λobs / λrest = √((1 + β)/(1 − β)). Wien peak ≈ 2,898,000/T nm. Temperature tint and line strengths are schematic.')

 }else if(n==='Merging holes'||chapter===8){
 if(n==='Merging holes'){
 let h=t*(.3+u),f=h/6%1,R=Math.sqrt(Math.max(0,1-f*1.25))*.58;
 for(let j=0;j<11;j++){let r=(j/11+f)%1;curve(z=>orbit(r,T*z,.085*si(2*T*z+10*r-20*f)*si(pi*f)),dim)}
 for(let j of [0,pi]){let p=orbit(R,5*f+12*f*f+j);glow(p,.33,'#ff9239cc');dot(p,.13,'#03010b')}
 teach('Playback',(.3+u).toFixed(2)+' ×',R?'Inspiral · rising frequency':'Merger and ringdown','Orbiting black holes radiate energy as gravitational waves. Their orbits shrink and their frequency rises.','Illustrated strain and time. Detectors measure changing separations along perpendicular arms. This loop does not solve the Einstein field equations.')
 }else{
 let v=u*180;
 if(n==='Dark halo')glow([0,0],1.12,'#5a95ff66');
 for(let [r,j,k] of cloud){let R=.06+.88*r,angle=R*5+pi*(j>.5?1:0)+k*.65+t*Math.hypot(160/Math.sqrt(1+9*r),v)/(650*R);dot(orbit(R,angle,.09*(k-.5)),.004+j*.004,r<.3?gold:'#bddaffaa')}
 glow([0,0],.32,'#ffd493cc');
 for(let [V,C] of [[0,gold],[180,white],[v,blue]])curve(z=>[-.82+z*1.64,.99-Math.hypot(160/Math.sqrt(1+9*z),V)*.00155],C,2);
 label([0,-.86],'Gold · visible    White · target    Cyan · model');
 teach('Halo contribution',v.toFixed(0)+' km/s','Outer speed · '+Math.hypot(160/Math.sqrt(10),v).toFixed(1)+' km/s','Increase the halo contribution until cyan matches white. Astronomers use Doppler shifts to measure speeds. Many galaxies rotate faster at large radii than visible matter predicts.','Synthetic target and disk. Radius increases to the right and speed upward. v² = GM(<r)/r in a spherical model. A flat halo contribution gives v² = vvisible² + vhalo². The nature of dark matter is unresolved.')
 }
 }else if(n==='Distance ladder'){
 let i=Math.min(2,Math.floor(3*u));
 for(let j=0;j<3;j++){let p=P((j-1)*.75,0,(j-1)*.4);if(j>0)path([P((j-2)*.75,0,(j-2)*.4),p],j<=i?blue:dim,2);let r=j===1?.12+.035*si(t*3):j===2?.07+.14*Math.exp(-5*f):.10;ball(p,r,'Sun',j);if(i===j)glow(p,.4,'#aabbff88');label([p[0],p[1]+.36],['Parallax','Cepheid','Type Ia'][j],j===i?gold:white)}
 teach('Calibration step',(i+1)+' / 3',['Measure an angle','Time a pulsation','Compare explosions'][i],['Nearby stars shift against distant stars as Earth orbits. Their parallax fixes distance geometrically.','Cepheids with known distances link pulsation period to intrinsic luminosity. Compare that luminosity to apparent brightness in another galaxy.','A galaxy with both Cepheids and a Type Ia supernova calibrates the standardized supernova luminosity for much larger distances.'][i],'Each step inherits uncertainty from earlier steps. The inverse-square relation is F = L/(4πd²) with luminosity distance d. Sizes and spacing are illustrative.')
 }else if(n==='Parallax'){
 let d=1+99*u,p=orbit(.8,t),star=P(0,0,.52+.42*u);
 ring(.8);ball([0,0],.115);ball(p,.068,'Earth');glow(star,.12,'#bbddff');dot(star,.025,white);path([p,star,p.map(v=>-v)],blue);
 teach('Star distance',d.toFixed(1)+' pc','Parallax · '+(1/d).toFixed(4)+' arcsec',n==='Parallax'?'Compare Earth’s view six months apart. A more distant star shifts less against the background.':'Nearby parallax calibrates pulsating Cepheid stars. Cepheids calibrate Type Ia supernovae in shared galaxies, extending our reach.','Distance in parsecs = 1 / parallax in arcseconds. The angle is half the full apparent shift for this geometry. Distances compressed.')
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
