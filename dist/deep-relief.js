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
    precision mediump float;
    varying vec2 framePoint;
    uniform sampler2D image;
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

    float softEdge(vec2 uv) {
      vec2 edge=abs(uv-.5)*2.0;
      return (1.0-smoothstep(.66,1.0,max(edge.x,edge.y)))*
        (1.0-smoothstep(.78,1.40,length(edge)));
    }

    void main() {
      vec3 glow=vec3(0.0);
      float reveal=1.0;
      // Survey colour supplies the filaments. Multiple soft density lobes
      // give foreground dust and deeper gas separate motion under perspective.
      for (int i=0; i<30; i++) {
        float depth=1.34-(float(i)+.5)*(.0893);
        vec3 p=intoCloud(vec3(framePoint*(1.0-depth*perspective),depth));
        float fadeZ=1.0-smoothstep(.48,.91,abs(p.z));
        vec2 uv=textureAt(p.xy);
        float taper=softEdge(uv);
        if (taper*fadeZ<.004) continue;

        vec3 rgb=texture2D(image,uv).rgb;
        float energy=dot(rgb,vec3(.21,.72,.07));
        float ridge=.10*sin(4.6*p.x+3.2*p.y)+.06*cos(6.6*p.y-2.9*p.x);
        float different=clamp((rgb.r-rgb.b)*1.85+.5,0.0,1.0);
        float fore=(p.z-.24-ridge)*9.2;
        float back=(p.z+.31-ridge*.7)*8.6;
        float middle=(p.z+.03+ridge)*12.0;
        float width=exp(-fore*fore)*mix(.10,1.52,different)
          +exp(-back*back)*mix(1.39,.10,different)+.65*exp(-middle*middle)+.105*fadeZ;
        float density=smoothstep(.015,.25,energy)*taper*fadeZ*width;
        float alpha=min(.44,density*.40);
        vec3 emission=pow(rgb,vec3(.78))*mix(vec3(.89,.95,1.11),vec3(1.13,.97,.88),different);
        glow+=reveal*alpha*emission;
        reveal*=1.0-alpha;
        if(reveal<.016) break;
      }
      // Preserve the high-frequency telescope detail without giving the cloud
      // a solid surface. Choose a depth per ray and fade the detail at its edges.
      vec3 center=intoCloud(vec3(framePoint,0.0));
      vec3 direction=intoCloud(vec3(-framePoint*perspective,1.0));
      vec2 centerUv=textureAt(center.xy-center.z*direction.xy/direction.z);
      vec3 pigment=texture2D(image,centerUv).rgb;
      float detailDepth=clamp((pigment.r-pigment.b)*.53,-.22,.24);
      vec2 detailUv=textureAt(center.xy+(detailDepth-center.z)*direction.xy/direction.z);
      vec3 detail=texture2D(image,detailUv).rgb;
      float detailAlpha=.77*softEdge(detailUv)*smoothstep(.012,.19,dot(detail,vec3(.21,.72,.07)));
      glow=mix(glow,pow(detail,vec3(.86)),detailAlpha);
      float opacity=1.0-reveal*(1.0-detailAlpha);
      gl_FragColor=vec4(glow/max(.0001,opacity),opacity);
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
  canvas.width=canvas.height=480;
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
    if((wz>0)!==near) continue;
    const vx=wx*cos+wz*sin,z=wz*cos-wx*sin;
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
  const yaw=Math.sin(turn*TAU)*.65, pitch=Math.max(-.53,Math.min(.53,tilt*.63));
  const span=r*2.82;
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
