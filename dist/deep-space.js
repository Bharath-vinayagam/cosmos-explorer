"use strict";
// Shared offscreen renderer. Each field is evaluated in object space.
const spaceCommon=`
precision highp float;
varying vec2 uv;
uniform sampler2D grain;
uniform vec4 camera,par;
uniform float time;
const float pi=3.14159265;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float noise(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  vec2 q=i.xy+vec2(37.,17.)*i.z+f.xy+.5;
  return mix(texture2D(grain,q/256.).r,texture2D(grain,(q+vec2(37.,17.))/256.).r,f.z);
}
float fb(vec3 p){
  return .48*noise(p)+.27*noise(2.13*p)+.16*noise(4.44*p)+.09*noise(9.4*p);
}
float sq(float a){return a*a;}
vec3 body(vec2 xy,float z){
  vec3 p=vec3(xy*(1.+z*camera.z),z);
  p.yz=turn(-camera.y)*p.yz;
  p.xz=turn(camera.x)*p.xz;
  return p;
}
vec3 film(vec3 c){return pow(1.-exp(-max(vec3(0.),c)),vec3(.84));}
float jitter(){return texture2D(grain,gl_FragCoord.xy/256.).r;}
`;
const spiralShader=`
void main(){
  vec2 xy=uv*camera.w;
  float style=par.x;
  bool lmc=style==3.,nucleus=style==4.,cloud=style==5.;
  vec3 light=vec3(0.);
  float through=1.;
  float start=1.22+(.5-jitter())*.034;
  for(int i=0;i<70;i++){
    float z=-start+float(i)*.035;
    vec3 p=body(xy,z);
    if(abs(p.y)>.38||dot(p,p)>1.21)continue;
    vec2 v=p.xz;
    float r=length(v);
    float a=atan(v.y,v.x);
    float thick=.045+.036*(1.-r);
    float core=exp(-length(p*vec3(1.,1.36,1.))*(style==1.?9.:15.));
    float bar=exp(-length(p*vec3(2.7,8.,7.))*2.6);
    float layer=exp(-sq(p.y/thick));
    float fog=exp(-sq(p.y/.16));
    float arm, dust;
    vec3 col=vec3(.35,.58,1.);
    vec3 loc=p*vec3(8.,14.,8.);
    float cloudiness=fb(loc);
    if(lmc||cloud){
      vec2 q=v+vec2(.19,-.06);
      float patch=fb(p*4.+1.3);
      float b=length(q*vec2(1.05,1.65));
      arm=smoothstep(.1,.8,patch+.34-b*.61);
      arm*=cloud?1.35:.78;arm*=.55+fb(loc*1.27);
      dust=cloudiness;
      core=0.;
      bar=cloud?0.:exp(-length(vec3(v.x+.1,p.y*6.,v.y*4.))*3.);
      col=vec3(.41,.59,1.);
    }else if(nucleus){
      arm=exp(-sq((length((v+vec2(.16,0.))*vec2(1.,1.37))-.61)/.14))*(.9-.64*cos(a));
      bar=0.;core=.065*exp(-r*4.-sq(p.y/.135));dust=0.;col=vec3(1.,.53,.22);
      light+=vec3(.22,.57,1.)*exp(-sq((r-.165)/.083))*layer*.45;
    }else{
      float arms=style==0.?4.:style==2.?3.:2.;
      float phase=arms*(a-r*(style==1.?5.6:4.6))+(cloudiness-.5)*(style==2.?6.:2.5);
      arm=pow(.5+.5*cos(phase),3.)*.76+.22;
      dust=pow(.5+.5*cos(phase+.89),4.)*(style==1.?2.6:1.65);arm*=.42+1.05*fb(loc*.73);
      if(style!=0.)bar=0.;
      if(style==2.)core*=.3;
    }
    float textureGas=fb(loc*4.2+cloudiness*1.4);
    float fade=1.-smoothstep(.62,1.04,r+.15*(cloudiness-.5));
    float hot=smoothstep(.58,.78,cloudiness*.6+.4*textureGas);
    float gas=arm*layer*fade*(.16+1.9*cloudiness)*(.17+1.35*textureGas);
    float extinction=dust*layer*fade*smoothstep(.21,.69,textureGas)*.88;
    vec3 stars=mix(col,vec3(1.,.81,.58),nucleus?0.:.74*exp(-r*3.));
    vec3 emit=gas*(stars*.185+vec3(.66,.055,.16)*hot*1.45);
    emit+=vec3(1.,.64,.30)*(core*.56+bar*.39);
    emit+=fog*fade*.012*col*(1.-r);
    light+=through*emit*(1.-smoothstep(.225,.379,abs(p.y)))*(1.-smoothstep(.94,1.095,length(p)));
    through*=exp(-extinction);
  }
  if(nucleus){
    float d=length(xy);
    light+=vec3(1.,.74,.4)*exp(-abs(d-.051)*176.)*(.65+.49*xy.x/max(.001,d));
    light*=smoothstep(.039,.048,d);
  }
  gl_FragColor=vec4(film(light),1.);
}`;
const blastShader=`
void main(){
  vec2 xy=uv*camera.w;
  vec3 light=vec3(0.);
  float years=par.x,shock=par.y,flash=par.z,ion=par.w;
  float age=max(0.,years);
  float radius=.085+.63*(1.-exp(-age*.105));
  float start=1.46+.029*jitter();
  float through=1.;
  for(int i=0;i<94;i++){
    vec3 p=body(xy,-start+float(i)*.0315);
    float r=length(p),rad=length(p.xz);
    if(r>1.5)continue;
    float h=p.y;
    float torus=length(vec2(rad-1.+.052*(fb(p*5.)-.5),h+.027*sin(p.x*13.)));
    float side=length(vec2(length(p.xz-vec2(sign(h)*.13,0.))-.84,abs(h)-.46));
    if(torus<.16||side<.13){
      float n=fb(p*25.);
      float edge=exp(-sq(torus/(.027+.055*n)));
      float outer=exp(-sq(side/.042));
      float fire=smoothstep(0.,3.,age-7.75-(1.-n)*17.)*smoothstep(.26,.74,n)*exp(-max(0.,age-19.)*.041);
      vec3 color=mix(vec3(.52,.15,.19),vec3(1.,.57,.26),fire);
      light+=through*pow(n*1.83,3.)*(edge*color*(.032+ion*.31+fire*1.17)+outer*vec3(.22,.31,.67)*(.088+.59*ion));
    }
    if(years<0.)continue;
    if(abs(r-shock)<.19){
      float gust=fb(p*9.);
      light+=through*vec3(.45,.28,.63)*exp(-sq((r-shock+.18*(gust-.5))/.043))*.046*gust*gust;
    }
    if(r>radius*1.48)continue;
    vec3 q=p/radius;q.x+=.28*q.y;q.z-=.13*q.y;
    float knots=fb(q*3.42);
    float detail=fb(q*13.+knots*2.);
    float shell=length(q*vec3(1.13,.87,1.2))+.61*(knots-.5);
    float late=smoothstep(16.,36.,age);
    float cloud=exp(-sq((shell-.76)/(.24-.09*late)))*pow(detail*1.69,4.);
    cloud*=.43+1.5*smoothstep(.27,.64,knots);
    cloud+=late*.72*exp(-sq((shell-1.1)/.075))*smoothstep(.49,.71,detail);
    vec3 tint=mix(vec3(.17,.49,.97),vec3(1.3,.32,.12),smoothstep(.3,.7,knots));
    light+=through*cloud*mix(tint,vec3(.12,.78,1.),late*detail)*.235;
    through*=exp(-cloud*.14);
  }
  float d=length(xy);
  if(years<0.)light+=vec3(.41,.66,1.)*(exp(-d*13.)+5.*exp(-sq(d/.047)));
  light+=flash*vec3(1.,.59,.21)*((4.6+6.*fb(vec3(xy*23.,years)))*exp(-d*6.)+1.8*exp(-sq((d-.2)/.045))*fb(vec3(xy*43.,years)));
  gl_FragColor=vec4(film(light),1.);
}`;
const lensShader=`
// Integrate Schwarzschild null geodesics in the plane of each ray,
// u = Rs/r. Stop on escape or capture, collecting thin-disk crossings.
vec3 backdrop(vec3 v){
  v.xz=turn(camera.x)*v.xz;
  float neb=fb(v*6.);
  vec3 c=vec3(.044,.055,.115)*pow(neb,2.)+vec3(.13,.093,.074)*exp(-abs(v.y+.26*v.x)*9.)*neb;
  vec2 star=vec2(atan(v.x,v.z)/pi,asin(clamp(v.y,-1.,1.))/pi)*214.;
  float b=texture2D(grain,(floor(star)+.5)/256.).r;
  c+=smoothstep(.963,1.,b)*exp(-dot(fract(star)-.5,fract(star)-.5)*20.)*vec3(.84,.88,1.);
  return c;
}
void main(){
  vec2 p=uv*camera.w;
  float distance=par.x;
  bool fall=par.y>.5;
  float d=max(.0001,length(p));
  float alpha=min(3.139,d*par.z);
  float u=1./distance;
  float speed=sqrt(u);
  float v=u*(fall?(cos(alpha)-speed):sqrt(max(0.,1.-u))*cos(alpha))/max(.0001,sin(alpha));
  vec3 start=vec3(0.,0.,1.),axis=vec3(p/d,0.);
  start.yz=turn(camera.y)*start.yz;
  axis.yz=turn(camera.y)*axis.yz;
  start.xz=turn(camera.x)*start.xz;
  axis.xz=turn(camera.x)*axis.xz;
  vec3 previous=start;
  vec3 light=vec3(0.);
  float visibility=1.;
  float phi=0.;
  for(int i=0;i<125;i++){
    float h=min(.081,.092/max(1.,sqrt(u)));
    float um=u+.5*v*h, vm=v+.5*h*(1.5*u*u-u);
    float nextU=u+h*vm;
    v+=h*(1.5*um*um-um);
    phi+=h;
    vec3 dir=start*cos(phi)+axis*sin(phi);
    if(dir.y*previous.y<0.){
      float f=previous.y/(previous.y-dir.y);
      float inv=mix(u,nextU,f);
      if(inv>.064&&inv<.334){
        vec3 hit=normalize(mix(previous,dir,f));
        float r=1./inv;
        float angle=atan(hit.z,hit.x)-mod(time,160.)*1.9/pow(r,.93)+log(r)*1.4;
        vec3 flow=vec3(cos(angle)*3.3,sin(angle)*3.3,r*.97);
        float turbulence=fb(flow+fb(flow*1.53)*1.72);turbulence=.65*turbulence+.35*fb(hit*7.+vec3(r,time*.048,r*.35));
        float weight=smoothstep(3.,3.55,r)*(1.-smoothstep(7.,15.6,r));
        float beta=sqrt(.5/(r-1.));
        float approach=dot(vec3(-hit.z,0.,hit.x),start);
        float doppler=sqrt(1.-beta*beta)/(1.-beta*approach);
        vec3 tint=mix(vec3(1.,.19,.035),vec3(1.,.83,.53),smoothstep(.35,1.,turbulence*doppler*5./r));
        light+=visibility*tint*weight*pow(doppler*sqrt(1.-1./r),3.)*(.24+2.7*turbulence*turbulence)*4.7/r;
        visibility*=1.-.76*weight;
      }
    }
    if(nextU<=0.){
      vec3 dest=normalize(mix(previous,dir,u/(u-nextU)));
      light+=visibility*backdrop(dest);
      break;
    }
    if(nextU>max(1.01,1./distance)&&v>0.)break;
    previous=dir;u=nextU;
  }
  float edge=abs(d-par.w);
  light+=vec3(1.,.51,.18)*(.69*exp(-edge*240.)+.14*exp(-edge*35.));
  gl_FragColor=vec4(film(light)*(1.-smoothstep(1.09,1.415,d)),1.);
}`;
let deepEngine;
function movingBetweenStops(){
  return !flight && Math.abs(journeyPosition-Math.round(journeyPosition))>.001;
}
// Link the expensive volume program ahead of first use. Poll completion
// without blocking animation, and keep fallbacks for older WebGL drivers.
function scheduleSkyWork(fn){
  if(window.requestIdleCallback)window.requestIdleCallback(fn,{timeout:450});
  else setTimeout(fn,30);
}
function prepareSpiral(){
  try{
    if(deepEngine===undefined)deepEngine=newDeepEngine();
    deepEngine?.warm();
  }catch(error){console.warn(error);deepEngine=null}
}
// Same shader and seed as newDeepEngine, rendered by quality/spiral-cache.cjs.
// Only the default camera can use this projection. Stars remain a live pass.
let spiralImage,spiralFailed=false,spiralReady=false,skyRevision=0,spiralTimer;
function warmSettledSpiral(){
  if(spiralTimer||deepEngine!==undefined)return;
  // Once the visitor stops here, get the arbitrary-angle program ready
  // for dragging without competing with a continuous trip through the map.
  spiralTimer=setTimeout(()=>{
    spiralTimer=0;
    if(journeyPosition===4&&!flight&&!travelGoal)scheduleSkyWork(prepareSpiral);
  },350);
}
function loadSpiral(){
  if(spiralImage)return;
  spiralImage=new Image();
  spiralImage.decoding="async";
  spiralImage.onload=async()=>{
    try{await spiralImage.decode()}catch{if(!spiralImage.naturalWidth)return}
    spiralReady=true;
    skyRevision++;
  };
  spiralImage.onerror=()=>{spiralFailed=true;skyRevision++;prepareSpiral()};
  spiralImage.src="spiral-default.png";
}
const preparedStops=new Set();
function prepareDeepView(index){
  if(preparedStops.has(index)||![1,2,3,6,7,8].includes(index))return;
  preparedStops.add(index);
  const prepare=()=>{
    if(index===1){
      loadSpiral();
      if(yaw!==0||pitch!==.65)prepareSpiral();
      return;
    }
    if(index===2||index===3){
      loadSpiral();
      if(index===3&&(spiralFailed||yaw!==0||pitch!==.65))prepareSpiral();
      dustPoints(0);
      prepareParticles();
    }else network(index===6?"flow":index===7?"thread":"universe");
  };
  scheduleSkyWork(prepare);
}
function newDeepEngine(){
  const canvas=document.createElement("canvas"),gl=canvas.getContext("webgl",{alpha:false,preserveDrawingBuffer:true,depth:false,antialias:false});
  if(!gl)return null;
  const programs=new Map();
  const triangle=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,triangle);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  const rand=random(366);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,256,256,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,Uint8Array.from({length:65536},()=>rand()*256));
  const parallel=gl.getExtension("KHR_parallel_shader_compile");
  function link(src){
    const pr=gl.createProgram();
    for(const [type,code] of [[gl.VERTEX_SHADER,"attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x,-p.y);gl_Position=vec4(p,0.,1.);}"],[gl.FRAGMENT_SHADER,spaceCommon+src]]){
      const sh=gl.createShader(type);
      gl.shaderSource(sh,code);gl.compileShader(sh);
      gl.attachShader(pr,sh);gl.deleteShader(sh);
    }
    gl.linkProgram(pr);
    programs.set(src,{pr});return pr;
  }
  function program(src){
    const entry=programs.get(src);
    if(entry?.loc)return entry;
    const pr=entry?.pr??link(src);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));
    const obj={pr,attr:gl.getAttribLocation(pr,"p"),loc:["camera","par","time"].map(n=>gl.getUniformLocation(pr,n))};
    programs.set(src,obj);return obj;
  }
  let prior,last;
  const render=(src,x,y,r,cam,params,t,skyTarget=sky)=>{
    if(gl.isContextLost())return false;
    const journeySpiral=skyTarget===sky&&src===spiralShader;
    const cap=journeySpiral&&movingBetweenStops()?512:journeySpiral&&r>410?1024:768;
    const dim=skyTarget===null?8:Math.max(192,Math.min(cap,Math.ceil(r*2*Math.min(devicePixelRatio,1.5)/64)*64));
    const key=[dim,...cam,...params,t].join("/");
    if(src!==prior||key!==last){
      const {pr,attr,loc}=program(src);
      if(canvas.width!==dim)canvas.width=canvas.height=dim;
      gl.viewport(0,0,dim,dim);
      gl.bindBuffer(gl.ARRAY_BUFFER,triangle);
      gl.useProgram(pr);gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
      gl.uniform4fv(loc[0],cam);gl.uniform4fv(loc[1],params);gl.uniform1f(loc[2],t);
      gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);prior=src;last=key;
    }
    if(!skyTarget)return true;
    skyTarget.save();skyTarget.globalCompositeOperation="screen";
    skyTarget.drawImage(canvas,x-r,y-r,r*2,r*2);skyTarget.restore();return true;
  };
  // Share one WebGL context. Opening a second context can synchronously
  // drain the GPU queue during the Solar System transition.
  render.particles=()=>createCloudBatch(gl,()=>{prior=null});
  render.warm=()=>{
    if(programs.has(spiralShader)||gl.isContextLost())return;
    const pr=link(spiralShader);
    gl.flush();
    let previousPosition;
    function complete(){
      if(gl.isContextLost()||programs.get(spiralShader)?.loc)return;
      if(parallel&&!gl.getProgramParameter(pr,parallel.COMPLETION_STATUS_KHR)){
        setTimeout(complete,40);return;
      }
      // The driver can still compile on first draw. Wait until the camera
      // settles instead of competing with an active transition.
      if(movingBetweenStops()&&journeyPosition<2.75&&previousPosition!==journeyPosition){
        previousPosition=journeyPosition;
        setTimeout(complete,32);return;
      }
      try{
        // First draw also triggers lazy driver compilation. Use a tiny
        // offscreen target, never draw the warmup into a visible canvas.
        render(spiralShader,0,0,64,[0,.89,.2,1.24],[0,0,0,0],0,null);
        gl.flush();
      }catch(error){console.warn(error)}
    }
    scheduleSkyWork(complete);
  };
  return render;
}
function deepVolume(src,x,y,r,camera,params,t=0){
  try{
    if(deepEngine===undefined)deepEngine=newDeepEngine();
    return deepEngine?.(src,x,y,r,camera,params,t);
  }catch(e){console.warn(e);deepEngine=null;return false;}
}

// Star positions and the continuous dust field share a camera.
const stardust=new Map();
function dustPoints(style){
  if(stardust.has(style))return stardust.get(style);
  const rand=random(6009+style),points=[];
  const jitter=()=>rand()+rand()+rand()-1.5;
  for(let i=0;i<6100;i++){
    let r=Math.pow(rand(),.92),a=rand()*TAU,x,y,z;
    if(style===4){
      const young=i%4===0;
      r=young?.16+jitter()*.11:.6+jitter()*.19;
      x=r*Math.cos(a)-(young?0:.16);z=r*Math.sin(a)*(young?1:.73);y=jitter()*.08;
    }else if(style===3||style===5){
      const knot=i%6;
      x=.43*Math.sin(knot*1.9)+jitter()*.37;z=.28*Math.cos(knot*3.94)+jitter()*.31;y=jitter()*.22;
      if(style===3&&i%3===1){x=jitter()*.65;z=jitter()*.14;y=jitter()*.11;}
      r=Math.hypot(x,z);
    }else{
      const arms=[4,2,3][style];
      if(i%5)a=i%arms*TAU/arms+r*(style===1?5.6:4.6)+jitter()*(style===2?.89:.43);
      x=Math.cos(a)*r;z=Math.sin(a)*r;y=jitter()*(.048+.09*(1-r)**3);
    }
    points.push([x,y,z,r,rand()**5]);
  }
  stardust.set(style,points);return points;
}
// Project immutable particle sets in two additive batches. The 2D path remains
// available for devices without WebGL or after a graphics context loss.
let cloudBatch;
function prepareParticles(){
  if(cloudBatch===undefined){
    try{
      if(earthGPU?.particles){
        cloudBatch=earthGPU.particles();
        return;
      }
      if(deepEngine===undefined)deepEngine=newDeepEngine();
      cloudBatch=deepEngine?.particles()??null;
    }catch{cloudBatch=null}
  }
}
function particlePass(points,x,y,r,a,b,mode){
  prepareParticles();
  return cloudBatch?.(points,x,y,r,a,b,mode);
}
function createCloudBatch(gl,invalidateVolume){
  const tile=gl.canvas;
  // Adjacent stages overlap. Keep at most two raster layers so one
  // stage cannot evict its neighbour on every animation frame.
  const layers=[];
  const program=gl.createProgram();
  function add(type,code){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,code);gl.compileShader(shader);
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  add(gl.VERTEX_SHADER,`
    attribute vec3 coord,props;
    uniform vec4 camera;
    uniform float mode,rad,haze;
    varying vec4 ink;
    void main(){
      float d=coord.z*camera.x-coord.x*camera.y;
      float k=1./(1.+.2*(d*camera.z+coord.y*camera.w));
      vec2 pos=vec2(coord.x*camera.x+coord.z*camera.y,d*camera.w-coord.y*camera.z)*k;
      gl_Position=vec4(pos/1.14,0.,1.);
      if(mode==1. && length(pos)>1.02)gl_Position.x=3.;
      bool spiral=mode==2.;
      float t=spiral?props.y:props.x;
      bool warm=spiral?props.x<.23:(props.y>.79 || (mode==1. && length(pos)>.74));
      float s=spiral?max(.47,rad*.0045)*(t+.48)*k:.36*k*(.65+t*t*2.15);
      gl_PointSize=max(1.,s);
      vec3 tint=warm?vec3(1.,.89,.71):vec3(.74,.86,1.);
      float power=spiral?.074+t*.51:(.23+.61*t)*.65;
      ink=vec4(tint,power*min(1.,s*s));
      if(haze>0.){
        gl_PointSize=max(1.,rad*(spiral?.052:.116));
        ink=vec4(warm?vec3(1.,.75,.49):vec3(.43,.65,1.),spiral?.64:(mode==1.?.072:.13)*k*k);
        if(mode==3.)ink.rgb=warm?vec3(1.,.765,.514):vec3(.937,.675,.38);
        if(spiral?t<.994:props.z>.5)gl_Position.x=3.;
      }
    }`);
  add(gl.FRAGMENT_SHADER,`
    precision highp float;
    varying vec4 ink;
    uniform float haze;
    void main(){
      float d=length(gl_PointCoord-.5)*2.;
      float falloff=haze>0.?pow(max(0.,1.-d),2.35):1.-smoothstep(.76,1.22,d);
      gl_FragColor=vec4(ink.rgb*ink.a*falloff,1.);
    }`);
  const extension=gl.getExtension("KHR_parallel_shader_compile");
  gl.linkProgram(program);
  gl.flush();
  let ready=false;
  function initialize(){
    if(ready||gl.isContextLost())return;
    if(extension&&!gl.getProgramParameter(program,extension.COMPLETION_STATUS_KHR)){
      setTimeout(initialize,32);return;
    }
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
    camera=loc('camera');rad=loc('rad');mode=loc('mode');haze=loc('haze');
    xyz=gl.getAttribLocation(program,'coord');props=gl.getAttribLocation(program,'props');
    ready=true;skyRevision++;
  }
  const buffers=new WeakMap(),loc=k=>gl.getUniformLocation(program,k);
  let camera,rad,mode,haze,xyz,props;
  tile.addEventListener("webglcontextlost",()=>{ready=false});
  scheduleSkyWork(initialize);
  return (points,x,y,r,a,b,style)=>{
    if(!ready||gl.isContextLost())return false;
    const dim=Math.min(movingBetweenStops()?768:1536,Math.max(256,Math.ceil(r*2.28*Math.min(2,devicePixelRatio)/256)*256));
    // The projected points only change with camera, data or raster size.
    let layer=layers.find(entry=>entry.points===points);
    if(layer)layers.splice(layers.indexOf(layer),1);
    else layer=layers.length===2?layers.shift():{canvas:document.createElement("canvas")};
    layers.push(layer);
    const cache=layer.canvas;
    if(layer.points===points&&layer.dim===dim&&layer.a===a&&layer.b===b&&layer.style===style){
      sky.drawImage(cache,x-r*1.14,y-r*1.14,r*2.28,r*2.28);
      return true;
    }
    invalidateVolume();
    gl.useProgram(program);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
    gl.enableVertexAttribArray(xyz);gl.enableVertexAttribArray(props);
    if(tile.width<dim||tile.width!==tile.height)tile.width=tile.height=dim;
    gl.viewport(0,0,dim,dim);
    if(!buffers.has(points)){
      const data=new Float32Array(points.length*6);
      points.forEach((p,i)=>{data.set(p,i*6);data[i*6+5]=i%6});
      const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);buffers.set(points,buf);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,buffers.get(points));
    gl.vertexAttribPointer(xyz,3,gl.FLOAT,false,24,0);
    gl.vertexAttribPointer(props,3,gl.FLOAT,false,24,12);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4f(camera,Math.cos(a),Math.sin(a),Math.cos(b),Math.sin(b));
    gl.uniform1f(rad,dim/2.28);gl.uniform1f(mode,style);
    for(const layer of [1,0]){
      gl.uniform1f(haze,layer);gl.drawArrays(gl.POINTS,0,points.length);
    }
    gl.disableVertexAttribArray(xyz);gl.disableVertexAttribArray(props);
    gl.disable(gl.BLEND);
    if(cache.width!==dim)cache.width=cache.height=dim;
    cache.getContext("2d",{alpha:false}).drawImage(tile,0,tile.height-dim,dim,dim,0,0,dim,dim);
    Object.assign(layer,{points,dim,a,b,style});
    sky.drawImage(cache,x-r*1.14,y-r*1.14,r*2.28,r*2.28);
    return true;
  };
}

function spiral(style,x,y,r,angle,tilt){
  const pitch=Math.max(-1.48,Math.min(1.51,tilt));
  const span=1.24;
  const defaultView=style===0&&angle===0&&pitch===.89;
  if(defaultView)loadSpiral();
  const pending=defaultView&&!spiralReady&&!spiralFailed;
  const cached=defaultView&&(spiralReady||(pending&&typeof spiralPreview!=="undefined"&&spiralPreview.naturalWidth));
  if(cached){
    if(journeyPosition===4&&!flight)warmSettledSpiral();
    const half=r*span;
    sky.save();sky.globalCompositeOperation="screen";
    sky.drawImage(spiralReady?spiralImage:spiralPreview,x-half,y-half,2*half,2*half);
    sky.restore();
  }
  const success=cached||pending||deepVolume(spiralShader,x,y,r*span,[angle,pitch,.2,span],[style,0,0,0]);
  sky.save();sky.globalCompositeOperation="lighter";
  const a=Math.cos(angle),b=Math.sin(angle),c=Math.cos(pitch),d=Math.sin(pitch);
  const points=dustPoints(style),alpha=sky.globalAlpha;
  if(!(success&&style<=2&&particlePass(points,x,y,r,angle,pitch,2)))for(let i=0;i<points.length;i++){
    const [wx,wy,wz,rad,t]=points[i];
    const z=wz*a-wx*b,k=1/(1+.2*(z*c+wy*d));
    const px=x+(wx*a+wz*b)*r*k,py=y+(wy*c-z*d)*r*k;
    if(!success&&i%10===0)mist(px,py,r*.16*k);
    if(style===4&&Math.hypot(px-x,py-y)<.047*r)continue;
    const warm=style===4?i%4!==0:style!==5&&rad<.23;
    sky.fillStyle=warm?"#ffc68e":i%13===0?"#ff86b2":"#c8e1ff";
    sky.globalAlpha=alpha*((success?.074:.13)+t*.51);
    const size=Math.min(2.5,Math.max(.47,r*.0045)*(t+.48)*k);
    sky.fillRect(px,py,size,size);
    if(t>.994)glow(px,py,r*.026,warm?"#ffbf82ab":"#74baffb0");
  }
  sky.restore();
  if(style===4){
    sky.save();sky.translate(x,y);sky.rotate(.13*Math.sin(angle));
    const lens=sky.createRadialGradient(0,0,r*.028,0,0,r*.075);
    lens.addColorStop(0,"#000109");lens.addColorStop(.22,"#100e19");lens.addColorStop(.37,"#ffcc81");lens.addColorStop(.56,"#ad692c69");lens.addColorStop(1,"#43141300");
    dot(sky,0,0,r*.075,lens);
    sky.scale(1,.19+.24*Math.abs(d));vapor(0,0,r*.125,"#ffbd7a");sky.restore();
  }
}
function tracedSky(x,y,r,longitude,latitude,fall){
  const sample=fall?fallSample(freeFall.position):null;
  const range=fall?sample.radius:holeView.distance;
  const angle=(fall?sample.shadow:shadowDegrees(range))*Math.PI/360;
  const field=fall?1.56:Math.max(.58,Math.min(3.10,.57+angle*.94));
  const size=r*1.42;
  sky.save();sky.translate(x,y);sky.rotate(.16+.20*Math.sin(longitude*TAU));
  const ok=deepVolume(lensShader,0,0,size,[longitude*TAU,Math.max(-1.53,Math.min(1.53,Math.abs(.29+latitude)<.008?.008:.29+latitude)),0,1.42],[range,fall?1:0,field,angle/field],Math.floor(worldTime*18)/18);
  sky.restore();
  if(ok){
    if(!fall)label("Shadow "+(angle*360/Math.PI).toFixed(1)+"°  ·  Simulated sky",x-r*.77,y+r*.9);
    else {
      const strength=Math.min(1,Math.log10(1+sample.tide*120)/4.1);
      const length=r*(.09+.52*strength);
      sky.save();sky.translate(x,y);
      const rand=random(45);
      for(let i=0;i<86;i++){
        const dy=(rand()-.5)*length;
        const dx=(rand()-.5)*r*.081*(1.-strength*.9);
        sky.save();sky.translate(dx,0);
        dot(sky,0,dy,Math.max(.7,r*.004*(1-strength*.78)),"#a9e7ff");
        if(i%7===0)glow(0,dy,r*.041,"#5ab8ff6b");sky.restore();
      }
      sky.restore();
      label("Tidal stretch · exaggerated",x-r*.74,y+r*.65,"#ace2ff");
    }
  }
  return ok;
}
function luminousBlast(x,y,r,view,model){
  const {years,shock,flash,ionized}=model;
  const tilt=Math.max(-1.38,Math.min(1.38,.61+view.latitude));
  const ok=deepVolume(blastShader,x,y,r*1.54,[view.longitude*TAU,tilt,.23,1.54],[years,shock,flash,ionized]);
  if(!ok)return false;
  const project=snCamera(x,y,r,view.longitude,view.latitude);
  const rand=random(892);
  sky.save();sky.globalCompositeOperation="lighter";
  for(const [angle,start,power] of snParticles.knots){
    const age=years-start;
    const heat=age<=0?0:(1-Math.exp(-age))*Math.exp(-Math.max(0,age-8)/18);
    for(let i=0;i<22;i++){
      const a=angle+(rand()-.5)*.16,dist=1+(rand()-.5)*.084;
      const [px,py,k]=project(dist*Math.cos(a),(rand()-.5)*.068,dist*Math.sin(a));
      const brightness=rand();
      if(heat>0)glow(px,py,r*(.011+.048*brightness)*k,"rgba(255,149,86,"+Math.min(.62,.38*power*heat*brightness)+")");
    }
  }
  sky.restore();
  return true;
}

const skySource="https://science.nasa.gov/missions/webb/nasas-webb-identifies-the-earliest-strands-of-the-cosmic-web/";
const earlySource="https://science.nasa.gov/astrophysics/programs/physics-of-the-cosmos/big-bang-and-the-evolution-of-the-universe/";
const largeStops=[
 ["Local Group","OUR GALACTIC FAMILY","The Milky Way and Andromeda share a neighbourhood of smaller galaxies. Choose a galaxy to fly back into its disk.","≈ 10 million ly","Group diameter",1e7,"Illustrated group"],
 ["Virgo Cluster","GALAXIES IN A CROWD","Look for M87 at the heart of Virgo. Explore how a massive cluster can bend light from more distant galaxies.","≈ 54 million ly","Distance to M87",54e6,"Cluster illustration"],
 ["Laniakea","A BASIN OF ATTRACTION","Follow the streams toward a shared gravitational basin. Galaxy motions help us trace the supercluster we call home.","≈ 500 million ly","Approximate extent",5e8,"Illustrated flow"],
 ["Cosmic Web","FILAMENTS AND VOIDS","Galaxies gather along threads around vast, sparsely populated spaces. Rotate the web to see where the threads meet.","1 billion ly","Illustrated field width",1e9,"Simulated web"]
];
const outerObjects=[];
function landmark(chapter,name,kind,style,xyz,note,facts,source=skySource){
  outerObjects.push({chapter,name,kind,type:"structure",style,xyz,note,facts,source,color:"#a9ddff"});
}
landmark(6,"M87","Giant elliptical galaxy","elliptical",[0,0,0],"A luminous jet extends from the vicinity of M87’s central black hole. Its size here is exaggerated.",[["Cluster","Virgo"],["Distance","About 54 million light-years"],["Galaxy type","Elliptical"]],"https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-87/");
landmark(6,"Gravitational lens","Cluster lensing demonstration","lens",[-.48,.42,.18],"Blue arcs show distorted images of a background source. Rotate to change the alignment. This is a simplified lens demonstration, not a map of Virgo.",[["Foreground","Cluster mass"],["Source","Background galaxy"],["Effect","Multiple images and arcs"]],"https://science.nasa.gov/missions/hubble/hubble-watches-cosmic-light-bend/");
landmark(7,"Galaxy flows","Laniakea supercluster","flow",[.18,.13,.08],"The glowing tracers show the idea of motion toward a shared basin after allowing for cosmic expansion. Their paths and speeds are illustrative.",[["Region","Laniakea"],["Scale","About 500 million light-years"],["Tracers","Galaxy motions"]],"https://science.nrao.edu/science/highlights/fy2014");
landmark(8,"Filament","Large-scale structure","thread",[-.52,-.22,.12],"Galaxies and gas trace the underlying distribution of matter. Dense clusters grow near intersections.",[["Bright knots","Galaxy clusters"],["Threads","Filaments"],["Geometry","Illustrative 3D model"]]);
landmark(8,"Cosmic void","Low-density region","void",[.32,.21,-.2],"Turn the shell of filaments to see the sparse interior. Voids can contain galaxies, just far fewer of them.",[["Interior","Relatively little matter"],["Boundary","Walls and filaments"],["Geometry","Illustrative 3D model"]]);
landmark(9,"Microwave background","Oldest visible light","cmb",[-.37,-.35,0],"Look out in any direction from the centre. This simulated false-colour sky illustrates tiny temperature variations in ancient light. The pattern is simulated. We see this light in every direction.",[["Light released","About 380,000 years after the Big Bang"],["Gold","Relatively warmer"],["Blue","Relatively cooler"]],earlySource);
landmark(9,"Expansion","Growing distances","expansion",[.31,.43,.02],"Move the scale slider. As the space between widely separated galaxies grows, distant pairs gain more distance than nearby pairs. Bound galaxies keep their own sizes.",[["Comparison","Same galaxies at two scales"],["Distances","Proportional to scale factor"],["Model","Uniform expansion"]],earlySource);
let expansionScale=1;
const cmbShader=`
void main(){
  vec2 xy=uv*camera.w;
  vec3 n=normalize(vec3(xy,1.));
  n.yz=turn(camera.y)*n.yz;n.xz=turn(camera.x)*n.xz;
  float heat=fb(n*32.)*.74+.26*fb(n*96.);
  vec3 c=mix(vec3(.023,.19,.52),vec3(.63,.94,1.),smoothstep(.24,.52,heat));
  c=mix(c,vec3(1.,.62,.13),smoothstep(.47,.62,heat));
  c=mix(c,vec3(.84,.14,.04),smoothstep(.61,.79,heat));
  gl_FragColor=vec4(c*.89,1.);
}`;
const networks=new Map();
// Only three links are needed. Keep the nearest three in stable order
// without sorting temporary arrays for every node.
function nearestThree(nodes,a){
  let a1=Infinity,a2=Infinity,a3=Infinity,p1,p2,p3;
  for(const p of nodes){
    if(p===a)continue;
    const d=(a[0]-p[0])**2+(a[1]-p[1])**2+(a[2]-p[2])**2;
    if(d<a1){a3=a2;p3=p2;a2=a1;p2=p1;a1=d;p1=p}
    else if(d<a2){a3=a2;p3=p2;a2=d;p2=p}
    else if(d<a3){a3=d;p3=p}
  }
  return [p1,p2,p3];
}
function network(style){
  if(networks.has(style))return networks.get(style);
  const rnd=random(style==="void"?728:style==="universe"?1206:2791),j=()=>rnd()+rnd()+rnd()-1.5;
  const points=[],paths=[];
  const cluster=style==="cluster"||style==="lens"||style==="elliptical";
  const ball=style==="universe",flow=style==="flow"||style==="stream",empty=style==="void";
  const sphere=()=>{const a=rnd()*TAU,h=rnd()*2-1,k=Math.sqrt(1-h*h);return [k*Math.cos(a),h,k*Math.sin(a)];};
  if(style==="strand"){
    for(let i=0;i<5500;i++){
      const t=rnd()*2-1,k=i%7===0?.19:.044+.038*Math.sin(8*t)**2;
      const branch=i%4===0&&t>0?t*.76:(i%5===1&&t<0?t*.54:0);
      points.push([t+j()*k,.28*Math.sin(3.5*t)+j()*k-branch,.24*Math.cos(t*4)+j()*k+branch*.4,rnd(),rnd()]);
    }
  }else if(cluster||style==="expansion"){
    for(let i=0;i<(cluster?890:78);i++){
      const r=cluster?rnd()**(style==="elliptical"?1.2:.79):rnd()**.333;
      points.push([...sphere().map((v,k)=>v*r*(k===1&&style==="elliptical"?.7:1)),rnd(),rnd()]);
    }
  }else{
    const nodes=Array.from({length:flow?21:ball?310:120},()=>{const r=empty?.78+rnd()*.19:rnd()**.33;return sphere().map(v=>v*r);});
    for(const [k,a] of nodes.entries()){
      const neighbours=flow?[[a[0]*.2,a[1]*.08,a[2]*.24]]:nearestThree(nodes,a);
      for(const b of neighbours){
        if(!flow&&nodes.indexOf(b)<k)continue;
        const bend=sphere(),strength=flow?.2:.092;
        const path=[];
        for(let m=0;m<=17;m++){
          const t=m/17;
          const p=a.map((v,i)=>v+(b[i]-v)*t+bend[i]*strength*Math.sin(Math.PI*t));
          path.push(p);
          const count=flow?12:ball?1:2;
          for(let n=0;n<count;n++)points.push([...p.map(v=>v+j()*(flow?.085:.017+.036*Math.abs(Math.cos(t*3.14)))),rnd(),rnd()]);
        }
        paths.push(path);
      }
      for(let n=0;n<12;n++)points.push([...a.map(v=>v+j()*.047),rnd(),rnd()]);
    }
  }
  const data={points,paths};networks.set(style,data);return data;
}
const cloudSprites=new Map();
function vapor(x,y,r,color){
  if(!cloudSprites.has(color)){
    const tile=document.createElement("canvas");tile.width=tile.height=64;
    const ctx=tile.getContext("2d"),grad=ctx.createRadialGradient(32,32,0,32,32,32);
    grad.addColorStop(0,color);grad.addColorStop(.35,color+"51");grad.addColorStop(1,color+"00");
    ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);cloudSprites.set(color,tile);
  }
  sky.drawImage(cloudSprites.get(color),x-r,y-r,2*r,2*r);
}
function structure(style,x,y,r,a,b){
  const project=(p)=>galaxyScreenPoint(...p,a/TAU,b-.62,x,y,r);
  if(style==="cmb"){
    const half=Math.max(scene.clientWidth,scene.clientHeight);
    sky.save();
    const panel=scene.clientWidth<=750&&!stage.classList.contains("folded");
    const top=panel?scene.clientHeight*(.525-sheetShift):scene.clientHeight;
    sky.beginPath();sky.rect(0,0,scene.clientWidth,top);sky.clip();
    const drawn=deepVolume(cmbShader,x,y,half,[a,b,0,1.4*half/Math.max(50,r)],[0,0,0,0]);
    sky.restore();
    if(!drawn){
      sky.save();sky.textAlign="center";sky.fillStyle="#eee";sky.font="15px system-ui";
      sky.fillText("Enable WebGL to view the microwave sky",x,y,2*r);sky.restore();
    }
    return;
  }
  const {points,paths}=network(style);
  const flow=style==="flow"||style==="stream",cluster=["cluster","lens","elliptical"].includes(style);
  const alpha=sky.globalAlpha;
  sky.save();sky.globalCompositeOperation="lighter";
  if(style==="universe"){
    vapor(x,y,r*1.25,"#0e1c38");
    const boundary=sky.createRadialGradient(x,y,r*.51,x,y,r*1.035);
    boundary.addColorStop(0,"#35265600");boundary.addColorStop(.86,"#98373425");boundary.addColorStop(.985,"#f9b67846");boundary.addColorStop(1,"#10042200");
    sky.fillStyle=boundary;sky.fillRect(x-r*1.04,y-r*1.04,r*2.08,r*2.08);
    sky.beginPath();sky.arc(x,y,r*1.035,0,TAU);sky.strokeStyle="#89c9ff50";sky.lineWidth=1;sky.stroke();
  }
  for(const [i,path] of paths.entries()){
    if(!flow)continue;
    const curve=path.map(project);
    sky.lineWidth=flow?1.2:.55;
    line(curve,style==="stream"?"#ffd09a44":"#ffbf7826");
    if(flow){
      const time=(sceneTime+worldTime)*(style==="stream"?.46:.17)+i*.39;
      const f=(time%1)*17,k=Math.floor(f),p=curve[k],q=curve[k+1];
      vapor(p[0]+(q[0]-p[0])*(f-k),p[1]+(q[1]-p[1])*(f-k),r*.05,"#ffb061");
    }
  }
  const batched=(style==="universe"||style==="thread"||style==="flow")&&
    particlePass(points,x,y,r,a,Math.max(-1.35,Math.min(1.42,b)),style==="universe"?1:style==="flow"?3:0);
  if(!batched)for(const [i,p] of points.entries()){
    const [px,py,k]=project(style==="expansion"?p.slice(0,3).map(v=>v*expansionScale):p.slice(0,3));
    const rho=Math.hypot(px-x,py-y)/r;
    const taper=style==="void"?Math.max(.006,Math.min(1,(rho-.49)*3.5)):1;
    if(style==="universe"&&rho>1.02)continue;
    const t=p[3],warm=p[4]>.79||style==="elliptical"||(style==="universe"&&rho>.74);
    const tint=warm?"#ffc383":flow?"#efac61":"#74abff";
    const size=(cluster?.54:style==="expansion"?1.4:.36)*k*(.65+t*t*2.15);
    sky.globalAlpha=alpha*taper*(style==="elliptical"?.061:cluster?.14:style==="universe"?.072:style==="strand"?.034:.13)*(k*k);
    if(cluster||i%6===0)vapor(px,py,r*(cluster?.047:.065),tint);
    sky.globalAlpha=alpha*taper*(.23+.61*t)*(cluster?.84:style==="strand"?.34:.65);
    sky.fillStyle=warm?"#ffe8b7":"#bddaff";
    if((cluster&&style!=="elliptical"&&t>.88)||style==="expansion"||(style==="strand"&&t>.96)){
      if(style==="expansion"||style==="strand"){island(px,py,k*(2.4+t*3.3),p[4],t);continue}
      sky.beginPath();sky.ellipse(px,py,size*1.85,size*.54,p[4]*TAU,0,TAU);sky.fill();
      vapor(px,py,size*4,tint);
    }else sky.fillRect(px,py,size,size);
  }
  sky.globalAlpha=alpha;
  if(style==="elliptical"){
    sky.save();sky.translate(x,y);sky.rotate(.24*Math.sin(a));sky.scale(1,.71+.16*Math.sin(b));
    for(const [w,l] of [[1,.24],[.62,.33],[.32,.39]]){sky.globalAlpha=alpha*l;vapor(0,0,r*w,"#ffd2a1")}
    sky.restore();
    const end=project([.86,-.29,.24]),rand=random(728);
    sky.globalAlpha=alpha*.5;vapor(x,y,r*.53,"#e9b87d");
    for(let i=0;i<1270;i++){
      const t=rand(),wide=.004+.034*t,rad=r*wide;
      const streak=Math.sin(t*22)*.012*t;
      const px=x+(end[0]-x)*t+(rand()+rand()-1)*rad;
      const py=y+(end[1]-y)*t+(rand()+rand()-1)*rad+r*streak;
      const knot=Math.pow(.5+.5*Math.sin(32*t+3*Math.sin(t*9)),5);
      sky.globalAlpha=alpha*(.022+.068*knot)*(1-t*t);
      vapor(px,py,rad*1.7+1,i%4?"#418bff":"#bee7ff");
    }
    sky.globalAlpha=alpha;vapor(x,y,r*.089,"#ffdfaa");
  }
  if(style==="lens"){
    // Image arcs of a circular source behind a singular isothermal sphere.
    const sx=.114*Math.sin(a),sy=.092*Math.sin(b);
    for(let i=0;i<470;i++){
      const theta=i*TAU/470,dx=sx+.062*Math.cos(theta),dy=sy+.031*Math.sin(theta);
      const len=Math.hypot(dx,dy)||.001;
      for(const sign of [1,-1]){
        const factor=(len+sign*.54)/len;
        if(sign<0&&factor>=0)continue;
        sky.globalAlpha=alpha*(.036+.079*Math.pow(Math.sin(theta*5.),4));
        vapor(x+dx*r*factor,y+dy*r*factor,r*(.011+.013*Math.abs(Math.sin(theta))),"#a7daff");
      }
    }
  }
  sky.restore();
}
function skyMap(index,x,y,r){
  const items=index===5?nearbyGalaxies:outerObjects.filter(o=>o.chapter===index);
  if(index===5){
    const [mx,my]=project(-.32,-.09,.1,x,y,r);
    renderGalaxy({shape:"andromeda",color:"#aabfff"},mx,my,r*.23,yaw/TAU,.12,true);
    label("Milky Way",mx-30,my+25);
    for(const [a,b,c,d] of stars.slice(0,38)){
      const [px,py]=project(a*1.6-.8,b-.5,c*1.6-.8,x,y,r);
      island(px,py,r*(.009+.023*d),a,b);
    }
  }else structure(["cluster","flow","thread","universe"][index-6],x,y,r,yaw,pitch);
  if(index!==stop)return;
  for(const o of items){
    if(flight?.planet===o)continue;
    const [px,py]=index===5?project(...o.xyz,x,y,r):galaxyScreenPoint(...o.xyz,yaw/TAU,pitch-.62,x,y,r);
    drawDestinationMark(o,px,py,true);
  }
}

function island(x,y,r,u,v){
  sky.save();sky.translate(x,y);sky.rotate(u*TAU);sky.scale(1,.28+v*.7);
  vapor(0,0,r*1.7,u>.62?"#ffcd95":"#8fbfff");
  vapor(0,0,r*.5,"#fff4d1");
  if(u<.65)for(let i=1;i<17;i++){
    const a=i*.29+(i%2)*Math.PI;
    sky.globalAlpha*=.97;vapor(r*i/17*Math.cos(a),r*i/17*Math.sin(a),r*.25,"#a3cfff");
  }
  sky.restore();
}
