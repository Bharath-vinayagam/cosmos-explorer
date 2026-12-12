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
    attribute vec3 point;
    attribute vec2 uv;
    uniform vec2 angle;
    varying vec2 texCoord;
    void main() {
      float x=point.x*cos(angle.x)+point.z*sin(angle.x);
      float z=point.z*cos(angle.x)-point.x*sin(angle.x);
      float y=point.y*cos(angle.y)-z*sin(angle.y);
      z=z*cos(angle.y)+point.y*sin(angle.y);
      texCoord=uv;
      gl_Position=vec4(x*.80,y*.80,-z*.34,1.0-z*.28);
    }
  `;
  const fragment=`
    precision mediump float;
    varying vec2 texCoord;
    uniform sampler2D image;
    void main() {
      vec3 rgb=texture2D(image,texCoord).rgb;
      float luminance=dot(rgb,vec3(.2126,.7152,.0722));
      vec2 p=abs(texCoord-.5)*2.0;
      float edge=(1.0-smoothstep(.68,1.0,max(p.x,p.y)))*(1.0-smoothstep(.76,1.38,length(p)));
      float alpha=edge*smoothstep(.008,.115,luminance);
      gl_FragColor=vec4(pow(rgb,vec3(.87)),alpha);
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

function reliefMesh(image) {
  const side=64,depthCanvas=document.createElement("canvas");
  depthCanvas.width=depthCanvas.height=side;
  const context=depthCanvas.getContext("2d");
  context.drawImage(image,0,0,side,side);
  const {data}=context.getImageData(0,0,side,side);
  const vertices=[],indices=[];
  const xScale=Math.min(1,image.naturalWidth/image.naturalHeight);
  const yScale=Math.min(1,image.naturalHeight/image.naturalWidth);
  for(let row=0;row<side;row++) for(let column=0;column<side;column++){
    const u=column/(side-1),v=row/(side-1),x=2*u-1,y=1-2*v;
    let brightness=0,count=0;
    for(let dy=-2;dy<=2;dy++) for(let dx=-2;dx<=2;dx++){
      const px=column+dx,py=row+dy;
      if(px<0 || px>=side || py<0 || py>=side) continue;
      const i=4*(py*side+px);
      brightness+=(data[i]*.21+data[i+1]*.72+data[i+2]*.07)/255;
      count++;
    }
    // Luminance and broad folds suggest depth. No physical distance is inferred.
    const z=(brightness/count-.26)*.89+.14*Math.sin(3*x-2*y)*Math.cos(3*y)+.06*Math.cos(10*y+4*x);
    vertices.push(x*xScale,y*yScale,z,u,v);
    if(row<side-1 && column<side-1){
      const i=row*side+column;
      indices.push(i,i+1,i+side,i+1,i+side+1,i+side);
    }
  }
  return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices)};
}

function initReliefSurface() {
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=960;
  const gl=canvas.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true});
  if(!gl) return {gl:null};
  const program=reliefProgram(gl);
  if(!program) return {gl:null};
  const points=gl.createBuffer(),indices=gl.createBuffer(),texture=gl.createTexture();
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,points);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
  for(const [name,size,offset] of [["point",3,0],["uv",2,12]]){
    const location=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location,size,gl.FLOAT,false,20,offset);
  }
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.enable(gl.DEPTH_TEST);
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.clearColor(0,0,0,0);
  return {canvas,gl,angle:gl.getUniformLocation(program,"angle"),map:null,last:""};
}

function drawDeepRelief(object,x,y,r,turn,tilt) {
  const map=loadRelief(object.name);
  if(!map?.image.complete || !map.image.naturalWidth) return false;
  reliefSurface??=initReliefSurface();
  const {gl,canvas,angle}=reliefSurface;
  const yaw=Math.sin(turn*TAU)*.77, pitch=Math.max(-.65,Math.min(.65,tilt*.72));
  const span=r*2.72;
  if(!gl || gl.isContextLost()){
    // A projected photograph keeps the close-up usable on devices without WebGL.
    const height=span*.71*map.image.naturalHeight/map.image.naturalWidth;
    sky.save();sky.translate(x,y);sky.transform(Math.cos(yaw),pitch*.13,yaw*.24,1,0,0);
    sky.globalCompositeOperation="screen";
    sky.drawImage(map.image,-span*.355,-height/2,span*.71,height);
    sky.restore();
    return true;
  }
  if(reliefSurface.map!==map){
    map.mesh??=reliefMesh(map.image);
    const {vertices,indices}=map.mesh;
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,map.image);
    reliefSurface.map=map;reliefSurface.last="";
  }
  const key=yaw.toFixed(3)+"/"+pitch.toFixed(3);
  if(key!==reliefSurface.last){
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(angle,yaw,pitch);
    gl.drawElements(gl.TRIANGLES,map.mesh.indices.length,gl.UNSIGNED_SHORT,0);
    reliefSurface.last=key;
  }
  sky.drawImage(canvas,x-span/2,y-span/2,span,span);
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
