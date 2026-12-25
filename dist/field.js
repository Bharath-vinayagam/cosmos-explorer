"use strict";
const Field=(()=>{
const topics=[
["Inside Earth","Slice through the globe to reveal the rocky mantle, liquid outer core and solid inner core. The crust is a thin skin at this scale.","The moving, electrically conducting outer core helps generate Earth’s magnetic field. The layers are inferred from how earthquake waves travel through Earth.","Cutaway · degrees",0,155,5,95],
["A message to the Moon","Send a radio signal to the Moon and back. Even an instant reply has to cross the gap twice.","Move the Moon in this model. Doubling the distance doubles the delay, while the tidal effect falls to about one eighth. The Moon’s pull varies across Earth and helps drive tides.","Distance · thousands of km",300,800,.1,384.4],
["The shape of an orbit","The gold line marks half the long axis of the ellipse. This length sets the orbit’s size. One astronomical unit (AU) is roughly the Earth–Sun distance.","Stretch the ellipse while keeping its size fixed. The planet speeds up near the Sun and slows down farther away. A sideways launch keeps a planet in continuous free fall.","Eccentricity · orbit stretch",0,.75,.01,.3],
["How stars change","Gravity gathers gas. A star begins shining steadily when hydrogen nuclei fuse into helium in its core, releasing energy.","Slide through the life of a star. More massive stars burn their fuel faster. The final remnant depends on mass loss, chemical composition and companions.","Stage",1,4,1,2],
["Our place in the disk","The gold point marks the Sun. The bright core is about 26,000 light-years away. The long line crosses the whole stellar disk.","Look along the disk to see why the Milky Way forms a band in the sky. In outer regions, fast stellar orbits point to matter beyond the visible stars.","View above disk · degrees",0,90,1,32],
["Our galactic neighbours","The Large Magellanic Cloud is much closer than Andromeda. In 1987, light from a star that exploded there reached Earth.","The galaxy is often quoted at roughly 160,000 light-years and SN 1987A at roughly 168,000. These are separate rounded estimates. Subtracting them cannot give a precise depth.","Viewing angle · degrees",-40,40,1,15],
["When light bends","Light from a distant source passes a foreground mass before reaching us. Gravity changes the light path, shifting the apparent image.","Move the source across the lens. Near alignment, several paths can bring light to the observer. The dashed line shows the direct path without the lens.","Source offset",-60,60,1,22],
["Where galaxies drift","Blue arrows show expansion relative to the centre. Gold arrows show extra motion toward a concentration of matter.","Combine the motions. Some galaxies still recede while drifting toward the same region. A shared flow does not guarantee that every galaxy stays gravitationally bound.","Local drift strength · %",0,160,5,80],
["The space between strands","The cosmic web has crowded threads called filaments and emptier regions called voids. Compare two samples of space.","Change the volume of the second sample. Keeping its count fixed shows why comparing counts alone can be misleading. Real galaxies also vary in mass.","Void sample · relative volume",.5,2,.1,1],
["A growing horizon","As light travels, space expands. Light from the earliest visible glow has travelled for nearly the age of the universe. The regions that emitted it are farther away today.","The gold pair follows expansion. The edge of this illustrated region is arbitrary. Open Universe for a separate calculation of the observable horizon.","Scale relative to today",.1,1,.01,.65]
];
const notes=[
"Earth is tilted about 23.4°. Different hemispheres receive more direct sunlight at different times of year. That drives the seasons.",
"The Moon spins once per orbit, so nearly the same face points toward us. Its orbit tilts relative to Earth’s path around the Sun, so alignments that cause eclipses are rare.",
"Gravity builds worlds from particles in a young star’s disk. Repeated tugs can lock orbits into simple timing ratios called resonances.",
"Colour gives clues to temperature. Hotter stars appear bluer. Brightness also depends on size and distance. A cluster contains many stars, while a nebula is a cloud of gas and dust.",
"Spiral arms are regions where gas and young stars stand out. A faint, much larger halo extends beyond the disk. Motions reveal more mass than we can see.",
"The Milky Way and Andromeda approach each other today. Their future paths depend on their sideways motion and the pull of other galaxies.",
"M87 is one galaxy in Virgo. Its distance from Earth is a different quantity from the cluster’s diameter. This lens illustrates the principle without fitting Virgo’s mass.",
"After estimating how fast expansion should carry each galaxy away, astronomers use the remaining velocities to trace flows. The boundary depends on the model.",
"Small differences in the early density grew under gravity. Matter gathered along filaments, while some regions became relatively empty.",
"The particle horizon marks how far signals could have reached us since the beginning. The microwave sky records a later moment, when the universe became transparent."
];
const planetNotes={
Mercury:"Its heavily cratered surface records impacts. A very thin exosphere does little to redistribute heat between day and night.",
Venus:"Thick clouds conceal a rocky surface. Its dense carbon dioxide atmosphere traps heat, making Venus hotter than Mercury.",
Earth:"A thin atmosphere surrounds a rocky planet. Water, clouds and land reflect sunlight differently. Look for city lights on the night side.",
Mars:"Iron oxides give the dust its rusty colour. Polar ice and ancient river channels tell different parts of its water history.",
Jupiter:"Alternating cloud bands trace winds blowing in different directions. The Great Red Spot is a long-lived storm.",
Saturn:"The rings consist largely of orbiting ice particles. Tilt the globe to see how thin they appear edge-on. Repeated pulls from the moon Mimas help clear the Cassini Division between the A and B rings.",
Uranus:"Its rotation axis lies nearly in its orbital plane. This extreme tilt produces long seasons. Methane absorbs red light in the atmosphere.",
Neptune:"Methane absorbs red light, and haze affects the blue tint. High winds sweep clouds across this distant ice giant.",
Moon:"Dark plains are ancient lava flows. The Moon turns once per orbit, so we usually see the same hemisphere.",
Enceladus:"Icy jets escape through fractures near the south pole. Cassini sampled the plume, providing evidence for a salty ocean under the ice.",
Titan:"An orange haze hides lakes and seas of liquid hydrocarbons. At Titan’s low temperatures, water ice behaves like rock.",
Titania:"Long faults suggest that the surface stretched. The map contains reconstructed areas where spacecraft imagery is incomplete.",
Triton:"Its orbit runs opposite Neptune’s rotation. That unusual motion suggests capture. Unobserved terrain is reconstructed."
};
let request,signalStart=-1,turn=0,tilt=0,last=0,playing=false,drag=null;
const worlds=[["Sun","Red giant","White dwarf"],["Hot blue star","Red supergiant","Supernova → compact remnant"]];
function panel(k,range,select,btn){
 const [name,,,title,lo,hi,step,v]=topics[k];
 return `<section class="plate"><div class="sight"><canvas id="fieldView" width="1240" height="520" tabindex="0" aria-label="${name}. Drag or use arrow keys to rotate the illustration."></canvas><span>${k===0?"EARTH · INTERIOR":k===1?"SIGNAL · REAL TIME":"ILLUSTRATION · 3D"}</span><div>${btn("Rotate","rotate")}${btn("Reset","resetfield")}</div></div><div class="console">${k===3?select("track","Initial mass",["Sun-like","Massive · about 15 Suns"],"Sun-like"):k===7?select("flow","Motion layer",["Expansion","Local drift","Combined"],"Combined"):""}${range("fieldValue",title,lo,hi,step,v)}${k===1?btn("Send round trip","pulsefield"):""}<div id="finding"></div></div></section>`
}
function stopScene(){cancelAnimationFrame(request);playing=false;drag=null;signalStart=-1}
// Orthographic rays through a sphere with a longitudinal wedge removed.
// A ray can hit the textured surface, a cut face, the solid inner core,
// or empty space. All four use the same camera and limb.
let sectionCache;
function sectionGeometry(){
 const N=480,canvas=document.createElement('canvas');canvas.width=canvas.height=N;
 const g=canvas.getContext('2d'),img=g.createImageData(N,N);
 const rays=new Float32Array(N*N*6);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  let x=(2*i+1)/N-1,y=(2*j+1)/N-1,d=1-x*x-y*y;
  if(d<=0)continue;
  const k=(j*N+i)*6,z=Math.sqrt(d);
  rays[k]=z;rays[k+1]=Math.atan2(x,z)/(2*Math.PI)+.54;
  rays[k+2]=.5+Math.asin(y)/Math.PI;
  rays[k+3]=.13+.87*Math.pow(Math.max(0,-.52*x-.34*y+.78*z),.72);
  rays[k+4]=Math.pow(1-z,3);rays[k+5]=Math.min(255,d*17000)
 }
 // Fine mineral texture in the cut plane, fixed in planet coordinates.
 const tex=new Uint8Array(512*512),seed=random(710);
 for(let i=0;i<tex.length;i++){
  const x=(i%512-256)/256,y=(Math.floor(i/512)-256)/256,r=Math.hypot(x,y);
  const folds=Math.sin(27*x+4*Math.sin(17*y))+Math.sin(38*y+3*Math.cos(18*x));
  tex[i]=128+folds*10+11*Math.sin(160*r+folds*3)+9*Math.sin(343*r+folds*6)+(seed()-.5)*36
 }
 return {N,canvas,g,img,rays,tex}
}
function sectionEarth(g,angle,roll,opening){
 const {N,canvas,g:out,img,rays,tex}=sectionCache??=sectionGeometry();
 const color=img.data,map=planetMaps.get('Earth'),cloud=planetMaps.get('Clouds');
 const sa=Math.sin(angle),ca=Math.cos(angle),cot=1/Math.tan(opening/2);
 const spin=(angle-.68)/(2*Math.PI),core=1221/6371,outer=3480/6371;
 color.fill(0);
 for(let j=0;j<N;j++){
  const y=(2*j+1)/N-1,wall=Math.abs(y)*cot;
  for(let i=0;i<N;i++){
   const k=j*N+i,h=k*6,p=k*4,z=rays[h];
   if(!z)continue;
   const x=(2*i+1)/N-1;
   let R,G,B;
   if(opening&&ca*x+sa*z>wall){
    const plane=sa>1e-6?(wall-ca*x)/sa:-2;
    const c2=core*core-x*x-y*y;
    if(c2>0&&Math.sqrt(c2)>plane){
     const nz=Math.sqrt(c2)/core,light=.62+.38*nz-.13*x/core-.13*y/core;
     R=310*light;G=238*light;B=134*light*light
    }else{
     if(plane< -z)continue;
     const depth=ca*plane-sa*x,r=Math.sqrt(wall*wall+y*y+depth*depth);
     const grain=tex[(Math.min(511,Math.max(0,256+depth*255))|0)+512*((256+y*255)|0)]-128;
     const shade=(y<0?.76:1)*(.76+.24*Math.min(1,Math.abs(y)*9))*(.94-.10*depth);
     if(r>.988){
      R=138+grain;G=95+grain*.7;B=62+grain*.48
     }else if(r>outer){
      const q=(r-outer)/(.988-outer),heat=Math.pow(1-q,1.5);
      R=139+86*heat+grain*.87;G=47+37*heat+grain*.5;B=22+10*heat+grain*.24;
      const shadow=.48+.52*Math.min(1,(.988-r)*22);
      R*=shadow;G*=shadow;B*=shadow
     }else{
      const heat=(outer-r)/(outer-core);
      R=284+grain*.4;G=137+87*heat+grain*.55;B=25+55*heat+grain*.26
     }
     R*=shade;G*=shade;B*=shade
    }
   }else{
    const u=rays[h+1]+spin,v=rays[h+2],light=rays[h+3],rim=rays[h+4];
    const m=map?mappedPixel(map,u,v):0,c=cloud?Math.max(0,(cloud.data[mappedPixel(cloud,u+.018,v)]-26)/270):0;
    R=((map?map.data[m]:44)*(1-c)+238*c)*light+34*rim;
    G=((map?map.data[m+1]:103)*(1-c)+238*c)*light+116*rim;
    B=((map?map.data[m+2]:164)*(1-c)+238*c)*light+210*rim
   }
   color[p]=R;color[p+1]=G;color[p+2]=B;color[p+3]=rays[h+5]
  }
 }
 out.putImageData(img,0,0);
 g.save();g.translate(265,131);g.rotate(roll);g.drawImage(canvas,-109,-109,218,218);g.restore()
}

function mount(k){
 stopScene();turn=tilt=0;last=0;
 const c=$("fieldView");if(!c)return;
 const rot=c.parentNode.querySelector("[data-rotate]");
 c.onpointerdown=e=>{drag=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{if(drag){turn+=(e.clientX-drag[0])*.013;tilt=Math.max(-1,Math.min(1,tilt+(e.clientY-drag[1])*.009));drag=[e.clientX,e.clientY];paint()}};
 c.onlostpointercapture=()=>drag=null;
 c.onkeydown=e=>{if(e.key.startsWith("Arrow")){e.preventDefault();turn+=e.key==="ArrowLeft"?-.14:e.key==="ArrowRight"?.14:0;tilt+=e.key==="ArrowUp"?.08:e.key==="ArrowDown"?-.08:0;paint()}};
 rot.onclick=()=>{playing=!playing;rot.textContent=playing?"Pause":"Rotate";paint()};
 c.parentNode.querySelector("[data-resetfield]").onclick=()=>{stopScene();turn=tilt=0;for(const s of c.closest("section").querySelectorAll("select")){s.selectedIndex=k===7?2:0}rot.textContent="Rotate";$("fieldValue").value=topics[k][7];$("fieldValue").dispatchEvent(new Event("input",{bubbles:true}))};
 if(k===1){c.closest("section").querySelector("[data-pulsefield]").onclick=()=>{signalStart=performance.now();paint()};$("fieldValue").oninput=()=>signalStart=-1}
 function paint(now=performance.now()){
 cancelAnimationFrame(request);if(!c.isConnected||!$("academy").open)return;
 if(playing)turn+=Math.min(60,now-last)*.00035;last=now;
 const v=+$("fieldValue").value,g=c.getContext("2d"),rng=random(137),T=Math.PI*2;
 g.setTransform(2,0,0,2,0,0);g.fillStyle="#020815";g.fillRect(0,0,620,260);
 function glow(x,y,r,rgb,s=.6){let grd=g.createRadialGradient(x,y,0,x,y,r);grd.addColorStop(0,"rgba("+rgb+","+s+")");grd.addColorStop(.38,"rgba("+rgb+","+s*.22+")");grd.addColorStop(1,"rgba("+rgb+",0)");g.fillStyle=grd;g.fillRect(x-r,y-r,r*2,r*2)}
 function dot(x,y,r,col){g.beginPath();g.arc(x,y,r,0,T);g.fillStyle=col;g.fill()}
 const ice="#9bdfff",gold="#ffd392",white="#eef8ff";
 function line(p,col=ice,w=1){g.strokeStyle=col;g.lineWidth=w;g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));g.stroke()}
 function text(t,x,y,col=white){g.font=c.clientWidth<510?"600 21px system-ui":"600 16px system-ui";g.textAlign="center";g.fillStyle=col;g.shadowColor="#000";g.shadowBlur=6;g.fillText(t,Math.max(56,Math.min(564,x)),Math.max(24,Math.min(246,y)));g.shadowBlur=0}
 function ball(n,x,y,r,spin=turn/T){glow(x,y,r*1.42,n==="Sun"?"255,130,35":"63,158,255",.65);drawPlanetSphere(g,n,x,y,r,spin,[-.52,-.34,.78],{resolution:r>50?320:112,latitude:tilt,slot:"lesson",emissive:n==="Sun"})}
 function proj(x,y,z,inc=.32,angle=turn){
 let a=x*Math.cos(angle)-z*Math.sin(angle),b=x*Math.sin(angle)+z*Math.cos(angle),h=inc+tilt;
 let scale=850/(850+b*Math.cos(h)-y*Math.sin(h));
 return [310+scale*a,130+scale*(y*Math.cos(h)+b*Math.sin(h)),scale]}
 glow(205,108,360,"31,86,153",.35);glow(480,130,240,"77,44,125",.2);
 for(let j=0;j<660;j++){let x=(rng()*620+Math.sin(turn)*17+620)%620,y=rng()*260;dot(x,y,rng()**4*1.15+.18,"rgba(203,225,255,"+(.15+rng()*.75)+")")}
 let info="",anim=playing;
 if(k===0){
 const angle=.53+turn,roll=.32*Math.max(-1,Math.min(1,tilt)),half=v*T/720;
 glow(265,131,152,"52,134,240",.23);
 sectionEarth(g,angle,roll,half*2);
 const side=Math.cos(angle)>=0?1:-1;
 function anchor(X,Y){
  return [265+109*(X*Math.cos(roll)-Y*Math.sin(roll)),131+109*(Y*Math.cos(roll)+X*Math.sin(roll))]
 }
 let surf=anchor(-side*.88,.06);
 if(v&&Math.sin(angle)>0){
  for(let [a,b] of [[.88,.06],[.78,.52],[.58,.78],[.32,.94],[.14,.987]]){
   if(-Math.abs(Math.cos(angle))*a+Math.sin(angle)*Math.sqrt(1-a*a-b*b)<b/Math.tan(half)){
    surf=anchor(-side*a,b);break
   }
  }
 }
 text("Surface",side>0?85:482,146);line([[side>0?135:425,140],surf]);dot(...surf,2,ice);
 if(v>=30&&Math.sin(angle)>.18){
  const face=(rad,sign)=>{
   const reach=.74*rad;
   return anchor(Math.cos(angle)*reach*Math.cos(half)+side*Math.sin(angle)*Math.sqrt(rad*rad-reach*reach),sign*reach*Math.sin(half))
  };
  const left=side<0;
  const layers=[["Mantle",face(.79,-1),63],["Outer core",face(.39,-1),130],["Inner core",anchor(0,0),202]];
  for(const [title,point,H] of layers){
   line([point,[left?141:407,H],[left?134:451,H]],"#ffdfbd",1);
   dot(...point,2.7,white);text(title,left?66:520,H+5)
  }
 }
 info="Mean radius · 6,371 km   /   Crust enlarged · solid inner core left intact"
 }else if(k===1){
 let half=135+(v-300)*.17,a=proj(-half,0,0,.24,turn+.15),b=proj(half,0,0,.24,turn+.15);
 line([a,b],"#a3dcff88",2);ball("Earth",a[0],a[1],52*a[2]);ball("Moon",b[0],b[1],14.2*b[2]);
 text("Earth",a[0],a[1]+74);text("Moon",b[0],b[1]+44);
 let time=v*1000/299792.458,t=signalStart<0?0:Math.min(2,(now-signalStart)/1000/time),u=1-Math.abs(1-t);
 if(signalStart>=0){let x=a[0]+u*(b[0]-a[0]),y=a[1]+u*(b[1]-a[1]);glow(x,y,24,"255,192,82",1);dot(x,y,5,gold);anim||=t<2}
 info=(signalStart<0?"One way "+time.toFixed(2)+" s":t===2?"Reply received":t<1?"Outbound":"Returning")+"   /   Round trip "+(2*time).toFixed(2)+" s · gap compressed"
 }else if(k===2){
 const rad=188,P=t=>proj(rad*Math.cos(t),0,rad*Math.sqrt(1-v*v)*Math.sin(t),.48,turn);
 line(Array.from({length:181},(_,j)=>P(j*T/180)),ice,1.6);
 let centre=proj(0,0,0),sun=proj(v*rad,0,0),p=P(kepler((now/3800)%T,v));
 line([centre,P(Math.PI)],gold,3);dot(...centre.slice(0,2),4,gold);text("½ long axis",(310+P(Math.PI)[0])/2,(130+P(Math.PI)[1])/2-13,gold);
 ball("Sun",sun[0],sun[1],16);ball("Earth",p[0],p[1],10);
 info="Nearest "+(1-v).toFixed(2)+" AU   /   Farthest "+(1+v).toFixed(2)+" AU · bodies enlarged";anim||=!reduced.matches&&!paused
 }else if(k===3){
 const massive=$("track").selectedIndex,cloud=v===1||v===4;
 if(cloud)for(let j=0;j<800;j++){let a=rng()*T,r=rng()**.65*130,p=proj(r*Math.cos(a)*1.5,r*.74*Math.sin(a),rng()*90-45);glow(p[0],p[1],rng()*36+6,j%3?"83,128,247":"255,112,68",.135)}
 if(v!==1){let r=v===4?8:v===3?94:massive?63:42;glow(310,130,r*2.5,massive&&v===2?"93,177,255":"255,117,37",1);g.save();if(v===4||massive&&v===2)g.filter="grayscale(1) brightness(1.8)";ball("Sun",310,130,r);g.restore();if(v===4||massive&&v===2)glow(310,130,r*1.6,"144,213,255",1)}
 info=(v===1?"A collapsing gas cloud":worlds[massive][v-2])+" · illustrative colour and size"
 }else if(k===4||k===5){
 function galaxy(x,y,z,r,inc){
 const C=proj(x,y,z,.22,turn*.2);
 glow(C[0],C[1],r*.56,"100,138,255",.46);
 for(let j=0;j<4200;j++){
 let t=rng()**1.35,ang=4.7*t+j%3*T/3+(rng()-.5)*(.68+1.5*(1-t))+turn;
 let p=proj(r*t*Math.cos(ang),r*(rng()-.5)*(.09+.2*(1-t)),r*t*Math.sin(ang),inc,0);
 dot(C[0]+p[0]-310,C[1]+p[1]-130,rng()**3*1.4+.23,t<.29?"#ffdbac82":j%7?"#86b5ff86":"#fff6dfaa")}
 glow(C[0],C[1],r*.25,"255,204,150",1);return C}
 if(k===4){
 let inc=v*T/360;galaxy(0,0,0,169,inc);
 const P=x=>proj(x,0,0,inc,turn);
 line([P(-169),P(169)],"#ffffff80");line([P(0),P(88)],gold,2);
 const a=P(88);dot(a[0],a[1],4,gold);text("Sun",a[0],a[1]-14,gold);
 info="Centre to Sun ≈ 26,000 ly   /   Stellar disk ≈ 100,000 ly"
 }else{
 let a=galaxy(-130,0,0,86,.4+v/160),b=galaxy(133,-22,0,110,v/100),h=galaxy(-55,53,12,27,.45);
 text("Milky Way",a[0],a[1]-56);text("Andromeda",b[0],b[1]+76);text("LMC",h[0],h[1]+34,gold);
 info="Large Magellanic Cloud (LMC) · arranged spacing"
 }
 }else if(k===6){
 const P=(x,y)=>proj(x,y,0,.18,.38*Math.sin(turn)),a=P(-225,v),b=P(225,0);
 g.setLineDash([6,5]);line([a,b],"#c6dffa80");g.setLineDash([]);
 for(let s of [-1,1]){let mid=v/4+s*Math.sqrt((v/4)**2+44**2);line([a,P(0,mid),b],gold,2)}
 glow(310,130,65,"132,155,255",.8);
 for(let j=0;j<140;j++){let p=proj(rng()*54-27,rng()*46-23,rng()*40-20);dot(p[0],p[1],rng()*2,ice)}
 dot(a[0],a[1],6,white);ball("Earth",b[0],b[1],17);
 text("Source",a[0],a[1]-20);text("Lens",310,220);text("Observer",b[0],180);info="Two possible light paths · simplified thin lens"
 }else if(k===7){
 let mode=$("flow").selectedIndex;
 for(let j=0;j<54;j++){
 let x=rng()*370-185,y=rng()*116-58,z=rng()*110-55,p=proj(x,y,z),r=Math.hypot(66-x,y,z)||1;
 let m=mode===0?0:v*.26/r,h=mode===1?0:.21,q=proj(x*(1+h)+(66-x)*m,y*(1+h-m),z*(1+h-m)),ang=Math.atan2(q[1]-p[1],q[0]-p[0]);
 let color=[ice,gold,"#d2bcff"][mode];dot(p[0],p[1],2,white);line([p,q],color);for(let side of [-.55,.55])line([q,[q[0]-5*Math.cos(ang+side),q[1]-5*Math.sin(ang+side)]],color)}
 let center=proj(66,0,0);glow(center[0],center[1],45,"255,183,70",1);info="Bright knot · concentration of matter   /   Arrows · relative motion"
 }else if(k===8){
 for(let j=0;j<2;j++){
 let r=55*(j?Math.cbrt(v):1),P=(x,y,z)=>{let a=proj(r*x,r*y,r*z,.35,turn+.6);a[0]+=j?133:-133;return a};
 let vertices=Array.from({length:8},(_,b)=>P(b&1?1:-1,b&2?1:-1,b&4?1:-1));
 vertices.forEach((p,b)=>[1,2,4].forEach(l=>{if(!(b&l))line([p,vertices[b|l]],"#9ddcff80")}));
 for(let b=0;b<(j?5:30);b++){let p=P(rng()*1.8-.9,rng()*1.8-.9,rng()*1.8-.9);glow(p[0],p[1],12,"111,176,255",.95);dot(p[0],p[1],2,white)}
 text(j?"Void · 5":"Filament · 30",310+(j?133:-133),234)}
 info="Tracers per volume · 30 vs "+(5/v).toFixed(1)+"   /   Density ratio "+(6*v).toFixed(1)+"×"
 }else{
 for(let j=0;j<900;j++){let t=rng()*T,r=Math.sqrt(rng())*v*202,p=proj(r*Math.cos(t),rng()*56*v-28*v,r*Math.sin(t),.4);dot(p[0],p[1],rng()*1.6,"#9dcaffaa")}
 let a=proj(-140*v,0,0,.4),b=proj(140*v,0,0,.4);line([a,b],gold);for(let p of [a,b]){glow(p[0],p[1],36,"255,179,90",1);dot(p[0],p[1],5,gold)}
 info="Example pair · "+(v*100).toFixed(0)+" million light-years apart"}
 if($("finding").textContent!==info)$("finding").textContent=info;
 if(anim||k<4&&(!planetMaps.has("Earth")||!planetMaps.has("Moon")||!planetMaps.has("Sun"))&&now<20000)request=requestAnimationFrame(t=>paint(t))
 }
 c.repaint=()=>paint();paint()
}
function eraIllustration(canvas,n){
 const g=canvas.getContext("2d"),rng=random(345);
 g.fillStyle="#020715";g.fillRect(0,0,1100,270);
 function haze(x,y,r,color){const gradient=g.createRadialGradient(x,y,0,x,y,r);gradient.addColorStop(0,color);gradient.addColorStop(1,"transparent");g.fillStyle=gradient;g.fillRect(x-r,y-r,r*2,r*2)}
 if(n<3){
 g.fillStyle=["#bd5325","#743126","#10233e"][n];g.fillRect(0,0,1100,270);
 for(let j=0;j<420;j++)haze(rng()*1100,rng()*270,15+rng()*75,n===2?(j%2?"#2067ca88":"#ff9b5777"):j%2?"#ff742965":"#ffdc7280");
 haze(550,135,260,n===2?"#888fea40":"#fff6bc");
 }else{
 for(let j=0;j<(n===7?100:1500);j++){g.fillStyle="rgba(199,222,255,"+rng()+")";let r=rng()**4*2;g.fillRect(rng()*1100,rng()*270,r,r)}
 for(let j=0;j<(n===3?22:n===4?48:n===6?9:1);j++){
 const x=n===5?445:n===7?550:rng()*1100,y=n===5||n===7?135:rng()*270,r=n===7?32:n===5?245:12+rng()*66;
 haze(x,y,r,j%2?"#6d9affaa":"#e6b99e93");haze(x,y,r*.22,"#ffe3c4");
 if(n===3)haze(x,y,r*.12,"#effbff");
 else for(let q=0;q<700;q++){
 const t=rng(),a=t*4+q%2*Math.PI+rng()*.67;g.fillStyle=q%4?"#b8d4ff84":"#ffd5a8a6";g.fillRect(x+r*t*Math.cos(a),y+r*t*Math.sin(a)*.48+rng()*r*.12,1.6,1.5)}
 }
 if(n===5)drawPlanetSphere(g,"Sun",445,135,52,.04,[-.5,-.25,.82],{resolution:140,slot:"era",emissive:true});
 if(n===6)drawPlanetSphere(g,"Earth",550,135,113,.04,[-.5,-.25,.82],{resolution:280,slot:"era"});
 }
}
return {mount,topics,notes,panel,stopScene,planetNotes,eraIllustration}
})();

