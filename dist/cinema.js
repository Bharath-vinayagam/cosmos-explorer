"use strict";
let earthGPU,skyPlate;
function heroSize(w,h,mobile){
  return Math.min(w*(mobile?.421:.249),h*(mobile?.188:.356))/.81;
}
function makeEarth(){
  const canvas=document.createElement("canvas");
  const gl=canvas.getContext("webgl",{alpha:true,antialias:false,depth:false,premultipliedAlpha:false});
  if(!gl)return false;
  const program=gl.createProgram();
  function shader(type,src){
    const sh=gl.createShader(type);
    gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program,sh);
  }
  shader(gl.VERTEX_SHADER,`attribute vec2 p;varying vec2 uv;
  void main(){uv=p*1.19;gl_Position=vec4(p,0.,1.);}`);
  shader(gl.FRAGMENT_SHADER,`precision highp float;
  varying vec2 uv;
  uniform sampler2D day,night,clouds;
  uniform float turn,drift,tilt;
  void main(){
    float r=length(uv);
    vec3 L=normalize(vec3(-.81,.66,.15));
    float side=max(0.,dot(uv,L.xy));
    vec3 blue=vec3(.12,.51,1.);
    if(r>1.){
      float a=(.10+.90*side)*(exp(-70.*(r-1.))*.87+.28*exp(-18.*(r-1.)));
      gl_FragColor=vec4(blue+vec3(.46,.27,0.)*exp(-180.*(r-1.)),a);return;
    }
    vec3 n=vec3(uv,sqrt(1.-r*r));
    float sun=dot(n,L);
    vec2 xy=mat2(.985,.172,-.172,.985)*n.xy;
    vec2 yz=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*vec2(xy.y,n.z);
    vec2 t=vec2(.5+atan(xy.x,yz.y)/6.283185+turn,.5-asin(clamp(yz.x,-1.,1.))/3.141593);
    vec3 land=texture2D(day,t).rgb;
    vec3 lights=texture2D(night,t).rgb;
    float cloud=texture2D(clouds,t+vec2(drift,0.)).r;
    float shadow=texture2D(clouds,t+vec2(drift-.0015,-.001)).r;
    float ocean=smoothstep(.025,.16,land.b-land.r);
    vec3 albedo=mix(land*vec3(.87,.98,1.12),vec3(.015,.135,.37),ocean*.68);
    albedo*=1.-shadow*.45;
    albedo+=vec3(.75,.84,1.)*ocean*pow(max(0.,dot(n,normalize(L+vec3(0.,0.,1.)))),43.)*.65;
    albedo=mix(albedo,vec3(.99,1.,1.),smoothstep(.06,.94,cloud)*.95);
    vec3 color=albedo*(.032+1.16*pow(smoothstep(-.13,1.,sun),.39));
    color+=vec3(.004,.01,.029)+lights*vec3(2.1,1.57,.98)*(1.-smoothstep(-.24,.04,sun))*(1.-cloud*.58);
    color+=blue*(.09+1.2*side)*pow(1.-n.z,2.4);
    color+=vec3(1.)*side*pow(1.-n.z,9.);
    gl_FragColor=vec4(color,1.);
  }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const quad=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,quad);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const p=gl.getAttribLocation(program,"p");
  gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
  const maps=["Earth","Night","Clouds"].map((key,i)=>{
    gl.activeTexture(gl.TEXTURE0+i);const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,planetMaps.get(key));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(gl.getUniformLocation(program,["day","night","clouds"][i]),i);
    return {key,texture,pixels:planetMaps.get(key)};
  });
  let waiting=maps.some(m=>m.pixels.width<2048);
  const uniforms=["turn","drift","tilt"].map(k=>gl.getUniformLocation(program,k));
  const render=(radius,rotation,latitude)=>{
    if(gl.isContextLost())return null;
    if(render.restore){
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER,quad);
      gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
      render.restore=false;
    }
    if(waiting){
      maps.forEach((m,i)=>{
        const current=planetMaps.get(m.key);
        if(!current||current===m.pixels)return;
        gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,m.texture);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,current);
        gl.generateMipmap(gl.TEXTURE_2D);m.pixels=current;
      });
      waiting=maps.some(m=>m.pixels.width<2048);
      if(!waiting)performance.mark("earth-full");
    }
    const size=Math.min(1460,Math.ceil(radius*2.38*Math.min(2,devicePixelRatio)/128)*128);
    // Keep the backing surface during the zoom. Only the active viewport
    // shrinks, avoiding repeated GPU allocations on the first transition.
    if(canvas.width<size||canvas.width!==canvas.height){canvas.width=canvas.height=size}
    gl.viewport(0,0,size,size);
    canvas.earthSize=size;
    gl.uniform1f(uniforms[0],rotation??(.091+sceneTime*.004+yaw/TAU));
    gl.uniform1f(uniforms[1],.018+(sceneTime+worldTime)*.00048);
    gl.uniform1f(uniforms[2],latitude??(.4+pitch-.65));
    gl.drawArrays(gl.TRIANGLES,0,3);
    return canvas;
  };
  // Particle draws do not touch the Earth texture units.
  render.particles=()=>createCloudBatch(gl,()=>{render.restore=true});
  return render;
}
function cinematicEarth(x,y,r,rotation,latitude){
  if(!planetMaps.has("Night")||!planetMaps.has("Earth")||!planetMaps.has("Clouds"))return false;
  if(earthGPU===undefined){
    try{earthGPU=makeEarth();}catch(err){console.warn(err);earthGPU=false;}
  }
  const earth=earthGPU&&earthGPU(r,rotation,latitude);
  if(!earth)return false;
  sky.save();
  const fx=x-r*.762,fy=y-r*.648;
  glow(fx,fy,r*.68,"#2579ff91");
  sky.drawImage(earth,0,earth.height-earth.earthSize,earth.earthSize,earth.earthSize,x-r*1.19,y-r*1.19,r*2.38,r*2.38);
  sky.globalCompositeOperation="lighter";
  glow(fx,fy,r*.245,"#3785ffb0");glow(fx,fy,r*.088,"#ffe4c2");
  glow(fx,fy,r*.04,"#ffffff");
  sky.translate(fx,fy);sky.scale(1,.016);glow(0,0,r*.59,"#9fccffce");
  sky.restore();
  if(rotation===undefined&&r>70 && x>scene.clientWidth*.6)drawPlanetSphere(sky,"Moon",x-r*1.18,y-r*.68,r*.061,.25,[-.8,-.34,.28],{resolution:86,slot:"far"});
  return true;
}
function paintSpace(w,h,pos){
  if(!skyPlate||skyPlate.width!==Math.ceil(w)||skyPlate.height!==Math.ceil(h)){
    skyPlate=document.createElement("canvas");
    skyPlate.width=Math.ceil(w);skyPlate.height=Math.ceil(h);
    const c=skyPlate.getContext("2d"),rand=random(891);
    c.fillStyle="#02050c";c.fillRect(0,0,w,h);
    c.globalCompositeOperation="lighter";
    for(let i=0;i<320;i++){
      const x=rand()*w,y=h*(.98-.86*x/w+(rand()+rand()-1)*.51);
      const radius=(.02+rand()*.22)*h;
      const g=c.createRadialGradient(x,y,0,x,y,radius);
      g.addColorStop(0,i%4?"#155aa30b":"#6e578e0d");g.addColorStop(1,"transparent");
      c.fillStyle=g;c.fillRect(x-radius,y-radius,2*radius,2*radius);
    }
    for(let i=0;i<w*h/125;i++){
      const x=rand()*w,y=rand()*h,b=rand()**4;
      c.globalAlpha=(.13+.71*b)*(.44+.56*Math.exp(-Math.abs(y/h-.98+.86*x/w)*6));
      dot(c,x,y,.22+.59*rand(),i%4?"#bedaff":"#ffedd4");
    }
  }
  sky.drawImage(skyPlate,0,0);
}
function storyChapter(i){
  const titles=["How small are we?","Earth & Moon","Solar System","Nearby Stars","Milky Way","Observable Universe"];
  const words=[
    "From Earth to the edge of the observable universe. One continuous journey.",
    "Even at the speed of light, a message to the Moon takes 1.28 seconds. A reply takes just as long.",
    "Pull away from Earth and watch the years stretch. Neptune takes nearly 165 Earth years to circle the Sun.",
    "The light you see from Proxima Centauri left it over four years ago. Pick a star or fly into a nebula.",
    "Our Sun is one point in a vast spiral. Visit the black hole at its centre or fly on to another galaxy.",
    "Space has expanded as light travelled to us. The most distant regions we can see are now about 46 billion light-years away."
  ];
  $("sceneTitle").textContent=i<5?titles[i]:stages[i][0];
  $("description").textContent=i<5?words[i]:i===lastStop?"The observable universe spans about 92 billion light-years today. Explore its oldest visible light or stretch space between galaxies.":stages[i][2];
  $("category").textContent=i?(String(i+1).padStart(2,"0")+"  /  "+stages[i][1]):"A JOURNEY THROUGH SCALE";
  $("next").textContent=["Begin journey","Solar System","Nearby Stars","Milky Way","Local Group","Virgo Cluster","Laniakea","Cosmic Web","Universe","Return to Earth"][i];
  $("browsePlanets").textContent=["","Earth orbit","Planets","Stars & nebulae","Galaxies","Galaxies","Explore M87","View flows","Explore web","Oldest light"][i];
  $("hint").textContent=i?"Drag to rotate":"Drag Earth to rotate";
  $("mode").title=stages[i][6];
  $("pause").title="Pause or resume motion";$("reset").title="Reset camera";
}
function updateLight(km,p){
  if(!document.getElementById('lightReadout'))return;const t=km/299792.458;
  const units=t<1?[.001,"ms"]:t<120?[1,"s"]:t<3600?[60,"min"]:t<86400?[3600,"h"]:[31557600,"yr"];
  $("lightReadout").textContent=Math.abs(p-Math.round(p))>.002?"Illustrated scale between stops":["Earth diameter · light takes 42.5 ms","Earth to Moon · light takes 1.28 s","Neptune semimajor axis","Sun to Proxima · light takes 4.24 yr","Stellar disk width","Local Group width","Earth to M87","Laniakea width","Example field width","Observable width today"][Math.round(p)];
}
document.addEventListener("DOMContentLoaded",()=>{
  bindLightTrip();
  $("zoomScale").insertAdjacentHTML("afterend",'<small id="lightReadout"></small>');
  updateLight(stages[0][5],0);
  journeyPosition=-1;
  const menu=$("menu"),toggle=$("menuBtn");
  function close(){menu.hidden=true;toggle.setAttribute("aria-expanded","false");}
  toggle.onclick=()=>{menu.hidden=!menu.hidden;toggle.setAttribute("aria-expanded",String(!menu.hidden));};
  document.addEventListener("click",e=>{if(!toggle.contains(e.target))close();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!menu.hidden){close();toggle.focus();}});
  $("holeJump").onclick=()=>jump(false);
  $("novaJump").onclick=()=>jump(true);
  function jump(nova){
    scrollToStop(4,true);updateJourney();drawSky(4);
    showPlanet(nova?nearbyGalaxies.find(a=>a.name==="Large Magellanic Cloud"):deepSky.find(a=>a.type==="blackhole"));
    if(nova)showPlanet(galaxyLandmarks.find(a=>a.name==="SN 1987A"));
  }
  $("fold").hidden=false;
  $("fold").onclick=()=>stage.classList.toggle("folded");
  new MutationObserver(()=>{
    const open=!stage.classList.contains("folded");
    $("fold").textContent=open?"Hide facts":"Show facts";$("fold").setAttribute("aria-expanded",String(open));
  }).observe(stage,{attributes:true,attributeFilter:["class"]});
  let audio,master;
  $("audioBtn").onclick=async()=>{
    if(!audio){
      audio=new AudioContext();master=audio.createGain();master.gain.value=0;master.connect(audio.destination);
      [55,82.41,110.1,164.81,220,329.63].forEach((freq,i)=>{
        const tone=audio.createOscillator(),pan=audio.createStereoPanner(),gain=audio.createGain();
        const wave=audio.createOscillator(),depth=audio.createGain();
        pan.pan.value=Math.sin(i*3.8)*.76;gain.gain.value=.09/(i+1);
        wave.frequency.value=.032+i*.012;depth.gain.value=gain.gain.value*.93;
        wave.connect(depth).connect(gain.gain);wave.start();
        tone.frequency.value=freq;tone.connect(gain).connect(pan).connect(master);tone.start();
      });
    }
    await audio.resume();
    const play=$("audioBtn").getAttribute("aria-pressed")==="false";
    master.gain.setTargetAtTime(play?.68:0,audio.currentTime,play?.6:.07);
    $("audioBtn").setAttribute("aria-pressed",String(play));$("audioBtn").querySelector("span").textContent=play?"Sound on":"Sound off";
  };
});
let spriteHaze;
function mist(x,y,r){
  if(!spriteHaze){
    spriteHaze=document.createElement("canvas");spriteHaze.width=spriteHaze.height=64;
    const c=spriteHaze.getContext("2d"),g=c.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,"#8fbdff27");g.addColorStop(.35,"#679aff10");g.addColorStop(1,"#5888ff00");
    c.fillStyle=g;c.fillRect(0,0,64,64);
  }
  sky.drawImage(spriteHaze,x-r,y-r,2*r,2*r);
}
let lastPass=0;
function passage(w,h,x,y,pos){
  const motion=Math.min(1,Math.abs(pos-lastPass)*25);
  lastPass=pos;
  if(motion<.008)return;
  sky.save();sky.strokeStyle="#a0caff";sky.globalAlpha=motion*.32;
  sky.beginPath();
  for(const [u,v,z] of stars){
    const dx=u*w-x,dy=v*h-y,scale=1-((pos*.57+z)%1);
    sky.moveTo(x+dx*scale,y+dy*scale);
    const end=scale*(1+.1*motion*z);
    sky.lineTo(x+dx*end,y+dy*end);
  }
  sky.stroke();sky.restore();
}
function bindLightTrip(){
  const select=$("lightTrip"),button=$("sendLight"),pulse=$("pulse");
  let frameId;
  function prepare(){
    cancelAnimationFrame(frameId);
    const i=select.selectedIndex, km=[384400,AU,4.24*LY,2.5e6*LY][i];
    const unit=[1,1,31557600,31557600][i],duration=km/299792.458/unit;
    const label=v=>v.toLocaleString("en",{maximumFractionDigits:i===3?0:2})+(i<2?" s":" years");
    const time=i===0?duration:6;
    const marker=$("rulerMarker");
    function progress(p){
      pulse.style.left=(p*100)+"%";
      $("tripTime").textContent=label(duration*p)+" / "+label(duration);
      marker.style.left=100*Math.log10(Math.max(1,p*km))/24+"%";
    }
    button.textContent="Send light";progress(0);
    $("tripLegend").textContent=formatSpan(km)+" · "+(i===0?"Real time":"6 seconds of playback")+" · Approximate one-way journey";
    button.onclick=()=>{
      cancelAnimationFrame(frameId);
      const start=performance.now();button.textContent="Restart";
      function tick(now){
        const f=Math.min(1,Math.max(0,(now-start)/(1000*time)));
        progress(f);
        if(f<1)frameId=requestAnimationFrame(tick);
        else button.textContent="Send again";
      }
      tick(start);
    };
  }
  select.onchange=prepare;prepare();
}
function orbitLabel(name,x,y,radius,occupied){
  sky.font="12px system-ui";
  const width=sky.measureText(name).width,screen=scene.clientWidth;
  let best,score=Infinity;
  for(const side of [1,-1]){
    for(const dy of [-1,1,-2,2,-3,3,-4,4,-5,5]){
      const left=Math.max(5,Math.min(screen-width-12,x+side*(radius+5)-(side<0?width:0)));
      const bottom=y+dy*16+4;
      const box=[left-3,bottom-13,left+width+3,bottom+2];
      const overlaps=occupied.filter(([a,b,c,d])=>a<box[2]&&b<box[3]&&c>box[0]&&d>box[1]).length;
      const cost=overlaps*100+Math.abs(dy)+(side<0?.4:0)+(bottom<55||bottom>scene.clientHeight*(scene.clientWidth<751?.495:.88)?500:0);
      if(cost<score){score=cost;best={left,bottom,box};}
    }
  }
  occupied.push(best.box);
  if(Math.abs(best.bottom-y)>24)line([[x,y],[best.left+width/2,best.bottom-5]],"#b0d6ff61");
  return [best.left,best.bottom];
}
