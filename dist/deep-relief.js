"use strict";

const reliefCatalog = new Map([
  ["Orion Nebula",{
    file:"nebula-orion.jpg",instrument:"Hubble",
    credit:"NASA, ESA, M. Robberto (STScI/ESA), and the Hubble Orion Treasury Project Team",
    imageSource:"https://science.nasa.gov/asset/hubble/orion-nebula-2/",
  }],
  ["Tarantula Nebula",{
    file:"nebula-tarantula.png",instrument:"Webb",
    credit:"NASA, ESA, CSA, STScI, and the Webb ERO Production Team",
    imageSource:"https://science.nasa.gov/asset/webb/tarantula-nebula-nircam-image/",
  }],
  ["NGC 604",{
    file:"nebula-ngc604.png",instrument:"Webb",
    credit:"NASA, ESA, CSA, and STScI",
    imageSource:"https://science.nasa.gov/missions/webb/peering-into-the-tendrils-of-ngc-604-with-nasas-webb/",
  }],
]);
let reliefSurface;

function loadRelief(name) {
  const map=reliefCatalog.get(name);
  if(!map) return;
  if(!map.image){
    map.image=new Image();
    map.image.src=map.file;
  }
  return map;
}

function reliefProgram(gl) {
  const vertex=`
    attribute vec2 point;
    varying vec2 framePoint;
    void main() {
      framePoint=point*1.21;
      gl_Position=vec4(point,0.0,1.0);
    }
  `;
  const fragment=`
    precision highp float;
    varying vec2 framePoint;
    uniform sampler2D image;
    uniform sampler2D turbulence;
    float gas(vec3 p){
      vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      vec2 q=i.xy+vec2(39.,11.)*i.z+f.xy+.5;
      return mix(texture2D(turbulence,q/256.).r,texture2D(turbulence,(q+vec2(39.,11.))/256.).r,f.z);
    }
    float filaments(vec3 p){
      float coarse=gas(p);
      vec3 w=p+coarse*.76;
      return .42*coarse+.29*gas(w*2.17)+.17*gas(w*4.54)+.12*gas(w*10.1);
    }
    uniform vec2 shape;
    uniform vec2 cameraCos;
    uniform vec2 cameraSin;
    uniform float perspective;

    vec3 intoCloud(vec3 p) {
      float y=p.y*cameraCos.y+p.z*cameraSin.y;
      float z=p.z*cameraCos.y-p.y*cameraSin.y;
      return vec3(p.x*cameraCos.x-z*cameraSin.x,y,z*cameraCos.x+p.x*cameraSin.x);
    }

    vec2 textureAt(vec2 point) {
      return vec2(.5)+point/shape*vec2(.5,-.5);
    }

    // Integrate colour and extinction in a bounded 3D cloud. The survey
    // supplies colour, with off-axis density reconstructed illustratively.
    void main(){
      vec3 light=vec3(0.);
      float transmission=1.;
      float jitter=.37+.26*fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453);
      for(int i=0;i<54;i++){
        float z=1.22-(float(i)+jitter)*.0452;
        vec3 p=intoCloud(vec3(framePoint*(1.-perspective*z),z));
        float d=length(p*vec3(1.,1.04,1.15));
        if(d>1.06)continue;
        vec3 side=texture2D(image,.5+p.zy*vec2(.46,-.44)).rgb;
        vec3 top=texture2D(image,.5+p.xz*vec2(.42,.43)).rgb;
        vec2 coord=.5+p.xy*vec2(.46,-.46)/mix(vec2(1.),shape,.35);
        coord+=p.z*(side.rb-top.bg)*.15;
        vec3 front=texture2D(image,coord).rgb;
        float field=side.g*.55+top.r*.45;
        float cloud=filaments(p*5.4);
        float envelope=1.-smoothstep(.32,1.,d+.72*(.52-cloud)+.42*(.37-field));
        float ridge=.34*(front.r-front.b)+.37*(field-.43);
        float layer=exp(-21.*(p.z-ridge)*(p.z-ridge));
        vec3 pigment=mix(front,mix(side,top,.47),.67*(1.-layer));
        float local=dot(pigment,vec3(.25,.62,.13));
        float density=envelope*(.023+.34*layer+.21*field)*(.1+1.1*local);
        float wisps=smoothstep(.39,.72,cloud);
        float alpha=clamp(density*(.14+2.9*wisps),0.,.82);
        vec3 emission=pow(pigment,vec3(1.15))*(.51+field*.65+.38*layer+.70*wisps);
        light+=transmission*alpha*emission;
        transmission*=(1.-alpha)*exp(-density*.65*smoothstep(.54,.79,field)*(1.-local));
        if(transmission<.015)break;
      }
      // Resolve narrow filaments on the dominant cloud ridges. Weight
      // projections continuously so a grazing view never divides by zero.
      vec3 ray=intoCloud(vec3(-framePoint*perspective,1.));
      vec3 origin=intoCloud(vec3(framePoint,0.));
      vec3 weights=pow(abs(ray),vec3(4.));
      vec3 coord=origin/max(abs(ray),vec3(.08))*sign(ray);
      vec3 px=origin-ray*coord.x,py=origin-ray*coord.y,pz=origin-ray*coord.z;
      vec3 detail=texture2D(image,.5+px.zy*vec2(.46,-.44)).rgb*weights.x
        +texture2D(image,.5+py.xz*vec2(.42,.43)).rgb*weights.y
        +texture2D(image,.5+pz.xy*vec2(.46,-.46)/mix(vec2(1.),shape,.35)).rgb*weights.z;
      detail/=dot(weights,vec3(1.));
      float opacity=1.-transmission;
      light=mix(light,detail*opacity*1.16,.59*opacity);
      light*=.93+.55*(filaments(origin*14.)-.39);
      vec3 hdr=light/max(.001,opacity);gl_FragColor=vec4(hdr/(1.+.33*hdr),opacity);
    }
  `;
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) return null;
    gl.attachShader(program,shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program,gl.LINK_STATUS)?program:null;
}

function initReliefSurface() {
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=640;
  const gl=canvas.getContext("webgl",{alpha:true,antialias:false,depth:false,premultipliedAlpha:false,preserveDrawingBuffer:true});
  if(!gl) return {gl:null};
  const program=reliefProgram(gl);
  if(!program) return {gl:null};
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const location=gl.getAttribLocation(program,"point");
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  const seed=random(6701);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,256,256,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,Uint8Array.from({length:65536},()=>seed()*256));
  gl.uniform1i(gl.getUniformLocation(program,"turbulence"),1);
  gl.activeTexture(gl.TEXTURE0);
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.clearColor(0,0,0,0);
  return {canvas,gl,map:null,last:"",
    shape:gl.getUniformLocation(program,"shape"),cameraCos:gl.getUniformLocation(program,"cameraCos"),
    cameraSin:gl.getUniformLocation(program,"cameraSin"),perspective:gl.getUniformLocation(program,"perspective")};
}

function drawNebulaStars(x,y,scale,yaw,pitch,near) {
  // Synthetic field stars pass at different distances from the cloud.
  const cos=Math.cos(yaw),sin=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  for(const [a,b,c,d] of stars.slice(0,92)){
    const wx=(a-.5)*2.35,wy=(b-.5)*1.8,wz=(c-.5)*2.8;

    const vx=wx*cos+wz*sin,z=wz*cos-wx*sin;
    if((z*cp+wy*sp>0)!==near)continue;
    const vy=wy*cp-z*sp,k=1/(1-(z*cp+wy*sp)*.18);
    const sx=x+vx*scale*k,sy=y-vy*scale*k;
    if(near && d>.96) glow(sx,sy,5.1*k,"#becbff4e");
    dot(sky,sx,sy,(.25+d*(near?1.08:.66))*k,near?"#e6e2ffc2":"#b3adff87");
  }
}

function softNebula(map) {
  if(map.softImage) return map.softImage;
  const canvas=document.createElement("canvas"),image=map.image;
  canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
  const ctx=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
  ctx.drawImage(image,0,0,w,h);
  ctx.globalCompositeOperation="destination-in";
  ctx.scale(w,h);
  const edge=ctx.createRadialGradient(.5,.5,.22,.5,.5,.51);
  edge.addColorStop(0,"black");edge.addColorStop(1,"transparent");
  ctx.fillStyle=edge;ctx.fillRect(0,0,1,1);
  return map.softImage=canvas;
}

function drawDeepRelief(object,x,y,r,turn,tilt,zoom=1) {
  const map=loadRelief(object.name);
  if(!map?.image.complete || !map.image.naturalWidth) return false;
  reliefSurface??=initReliefSurface();
  const {gl,canvas}=reliefSurface;
  const yaw=turn*TAU, pitch=tilt;
  const span=r*2.64;
  drawNebulaStars(x,y,r,yaw,pitch,false);
  if(!gl || gl.isContextLost()){
    const cloud=softNebula(map),width=span*.79,height=width*cloud.height/cloud.width;
    sky.save();sky.translate(x,y);
    sky.globalCompositeOperation="screen";
    for(const [depth,alpha] of [[-.48,.28],[0,.69],[.44,.36]]){
      const scale=1+depth*.22*zoom;
      sky.globalAlpha=alpha;
      sky.drawImage(cloud,Math.sin(yaw)*depth*r*.75-width*scale/2,
        Math.sin(pitch)*depth*r*.7-height*scale/2,width*scale,height*scale);
    }
    sky.restore();
  } else {
    if(reliefSurface.map!==map){
      const aspect=map.image.naturalWidth/map.image.naturalHeight;
      gl.uniform2f(reliefSurface.shape,Math.min(1,aspect),Math.min(1,1/aspect));
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,map.image);
      reliefSurface.map=map;reliefSurface.last="";
    }
    // Keep drag frames light, then resolve the dust ridges at display density.
    const now=performance.now();
    const viewKey=[object.name,yaw.toFixed(3),pitch.toFixed(3),zoom.toFixed(2)].join("/");
    if(reliefSurface.viewKey!==viewKey){
      reliefSurface.viewKey=viewKey;
      reliefSurface.moved=now;
    }
    const active=now-reliefSurface.moved<180||flight?.progress<1;
    const limit=active?768:Math.min(1536,Math.max(map.image.naturalWidth,map.image.naturalHeight));
    const size=Math.min(limit,Math.max(320,Math.ceil(span*devicePixelRatio/128)*128));
    if(canvas.width!==size){canvas.width=canvas.height=size;gl.viewport(0,0,size,size);reliefSurface.last="";}
    const key=yaw.toFixed(3)+"/"+pitch.toFixed(3)+"/"+zoom.toFixed(2);
    if(key!==reliefSurface.last){
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(reliefSurface.cameraCos,Math.cos(yaw),Math.cos(pitch));
      gl.uniform2f(reliefSurface.cameraSin,Math.sin(yaw),Math.sin(pitch));
      gl.uniform1f(reliefSurface.perspective,.118*Math.sqrt(zoom));
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      reliefSurface.last=key;
    }
    sky.drawImage(canvas,x-span/2,y-span/2,span,span);
  }
  drawNebulaStars(x,y,r,yaw,pitch,true);
  return true;
}

function drawResolvedCluster(object,x,y,r,turn,tilt) {
  const roll=turn*TAU, sin=Math.sin(roll), cos=Math.cos(roll);
  const points=stars.slice(0,185).map(([a,b,c,d],i)=>{
    const distance=Math.pow(a,.6),phi=b*TAU;
    const wx=distance*Math.cos(phi),wz=(c-.5)*1.55,wy=distance*Math.sin(phi)*.82;
    const vx=wx*cos+wz*sin, depth=wz*cos-wx*sin;
    const scale=1/(1+depth*.34),vy=wy*Math.cos(tilt)-depth*Math.sin(tilt);
    return [x+vx*r*scale,y+vy*r*scale,scale,d,i%23===0];
  });
  glow(x,y,r*1.18,object.color+"25");
  sky.save();sky.globalCompositeOperation="lighter";
  let cloudSeed=253;
  for(const [a,b,depth,,primary] of points){
    if(!primary)continue;
    const rand=random(cloudSeed++);
    sky.save();sky.translate(a,b);sky.rotate(roll*.34+tilt*.25-.68+rand()*.85);
    for(let i=0;i<49;i++){
      const f=rand()-.5,spread=r*depth;
      sky.save();sky.translate(f*.54*spread,(rand()-.5)*spread*.23+.05*spread*Math.sin(f*8));sky.rotate(.25*Math.cos(f*6));
      sky.scale(1,.12+.46*rand());
      sky.globalAlpha=.026+rand()*.046;vapor(0,0,spread*(.12+.26*rand()),i%3?"#3266d9":"#86beff");
      sky.restore();
    }
    sky.restore();
  }
  sky.restore();
  for(const [a,b,depth,brightness,primary] of points){
    const radius=(primary?2.4:.28+brightness*1.02)*depth;
    if(primary) glow(a,b,radius*8.5,object.color+"82");
    dot(sky,a,b,radius,primary?"#f1f5ff":object.color+"b5");
    if(primary){
      sky.lineWidth=.68;
      line([[a-radius*4,b],[a+radius*4,b]],object.color+"8f");
      line([[a,b-radius*4],[a,b+radius*4]],object.color+"8f");
    }
  }
}
