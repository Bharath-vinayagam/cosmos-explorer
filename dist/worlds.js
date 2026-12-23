"use strict";
// Feather the boundary of unobserved polar regions. Preserve the original
// observations in memory so the coverage overlay uses the same mask.
const coverage=new Map();
function completeTerrain(name,map){
  const {width:w,height:h,data}=map;
  const icy=name==="Triton",seed=icy?271:431;
  let state=seed;
  const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const mask=new Uint8Array(w*h),relief=new Float32Array(w*h);
  for(let i=0;i<mask.length;i++)mask[i]=Math.max(data[4*i],data[4*i+1],data[4*i+2])<36?0:36;
  for(const step of [1,-1]){
    for(let i=step>0?0:mask.length-1;i>=0&&i<mask.length;i+=step){
      const k=i-step;
      mask[i]=Math.min(mask[i],1+(mask[k]??36),1+(mask[i-w*step]??36));
    }
  }
  // Wrapped, multi-scale relief. Rims use a latitude-corrected footprint.
  for(let n=0;n<(icy?1600:18000);n++){
    const x=rnd()*w,y=rnd()*h,r=1+Math.pow(rnd(),9)*(icy?6:14);
    const k=Math.max(.17,Math.sin(y*Math.PI/h));
    for(let j=Math.max(0,Math.floor(y-r*1.35));j<=Math.min(h-1,y+r*1.35);j++){
      for(let i=Math.floor(x-r*1.35/k);i<=x+r*1.35/k;i++){
        const dx=(i-x)*k/r,dy=(j-y)/r,d=Math.sqrt(dx*dx+dy*dy);
        if(d>1.35)continue;
        relief[j*w+(i+w)%w]+=(-11*Math.max(0,1-d*d)+Math.exp(-((d-1)**2)*38)*13+(dx+dy)*Math.sin(d*5)*17*(1.35-d));
      }
    }
  }
  const colors=icy?[151,143,135]:[148,145,141];
  for(let y=0;y<h;y++){
    const lat=Math.PI*(y/h-.5),a=Math.cos(lat),b=Math.sin(lat);
    for(let x=0;x<w;x++){
      const i=y*w+x;
      if(mask[i]===36)continue;
      const lon=x/w*Math.PI*2,u=Math.sin(lon)*a,v=Math.cos(lon)*a;
      let value=relief[i]+(rnd()-.5)*13;
      for(let f=4,amp=46;f<=256;f*=2,amp*=.76)
        value+=amp*(stellarNoise(u*f,b*f,v*f,seed)-.5);
      const t=mask[i]/36,blend=t*t*(3-2*t);
      for(let c=0;c<3;c++)data[i*4+c]=data[i*4+c]*blend+(colors[c]+value)*(1-blend);
    }
  }
  coverage.set(name,mask);
}
let worldView,worldTime=0,showSurvey=false;
function makeWorldView(){
  const canvas=document.createElement("canvas");
  const gl=canvas.getContext("webgl",{alpha:true,depth:false,antialias:false,preserveDrawingBuffer:true,premultipliedAlpha:false});
  if(!gl)return null;
  const program=gl.createProgram();
  function attach(type,code){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,code);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
  }
  attach(gl.VERTEX_SHADER,`attribute vec2 p;varying vec2 uv;
    void main(){uv=p;gl_Position=vec4(p,0.,1.);}`);
  attach(gl.FRAGMENT_SHADER,`precision highp float;
  varying vec2 uv;
  uniform sampler2D albedo,grain;
  uniform float spin,tilt,time,extent,kind,scale,mask;
  const float pi=3.14159265;
  float noise(vec3 p){
    vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    vec2 q=i.xy+vec2(37.,17.)*i.z+f.xy+.5;
    return mix(texture2D(grain,q/256.).r,texture2D(grain,(q+vec2(37.,17.))/256.).r,f.z);
  }
  float fb(vec3 p){
    return .48*noise(p)+.27*noise(2.13*p)+.16*noise(4.44*p)+.09*noise(9.4*p);
  }
  mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
  vec4 ring(float d){
    float gap=smoothstep(1.94,1.96,d)*(1.-smoothstep(2.02,2.04,d));
    float edge=smoothstep(1.23,1.26,d)*(1.-smoothstep(2.25,2.27,d));
    float lines=.55+.14*sin(115.*d)+.1*sin(253.*d)+.12*cos(57.*d)+.09*sin(490.*d);
    float b=smoothstep(1.49,1.53,d)*(1.-smoothstep(1.93,1.97,d));
    float alpha=edge*(1.-gap*.97)*(.18+.47*smoothstep(1.42,1.6,d)+.24*b+.18*lines);
    alpha*=1.-.91*exp(-pow(abs(d-2.211)*165.,2.));
    return vec4(mix(vec3(.52,.46,.4),vec3(1.,.92,.77),lines*.74+b*.23),alpha);
  }
  void main(){
    bool sat=kind==1.,star=kind>=6.;
    vec2 p=uv*extent;
    if(sat)p=rot(-.34)*p;
    float opening=.35+tilt;
    vec3 axis=vec3(0.,cos(opening),sin(opening));
    vec3 L=normalize(vec3(-.86,sat?.23:.57,.58));
    float polarRatio=sat?.904:kind==2.?.977:kind==3.?.983:1.;
    vec2 xy=p/vec2(1.,polarRatio);
    float d=length(xy);
    float z=sqrt(max(0.,1.-d*d));
    vec3 n=normalize(vec3(xy,z));
    float sun=dot(n,L);
    vec3 q=n;q.yz=rot(sat?opening:tilt)*q.yz;q.xz=rot(-spin)*q.xz;
    vec2 tex=vec2(fract(.5+atan(q.x,q.z)/(2.*pi)),.5-asin(clamp(q.y,-1.,1.))/pi);
    vec4 result=vec4(0.);
    if(star){
      vec3 tint=kind==6.?vec3(1.,.29,.054):vec3(.26,.6,1.);
      if(d>1.){
        float streams=fb(vec3(n.xy*22.,time*.06));
        float a=exp((1.-d)*(14.-8.*streams))*(.34+.64*streams)+.47*exp((1.-d)*66.);
        result=vec4(tint+vec3(.14),a*(1.-smoothstep(1.29,1.48,d)));
      }else{
        float t=time*.075;
        float cell=fb(q*17.+t);
        float band=fb(q*6.+cell+vec3(0.,t,0.));
        float detail=fb(q*107.+cell*2.-t);
        float a=clamp(.56*band+.44*detail+.38*(cell-.5),.0,1.);
        vec3 hot=kind==6.?vec3(1.45,1.01,.43):vec3(1.22,1.35,1.53);
        vec3 c=mix(tint*.6,hot,smoothstep(.16,.78,a));
        c*=.56+.56*pow(z,.4);
        c+=tint*.75*pow(1.-z,6.);
        result=vec4(c,1.);
      }
    }else if(d<=1.){
      vec4 sampleMap=texture2D(albedo,tex);
      vec3 color=sampleMap.rgb;
      float limb=pow(1.-z,2.7);
      if(kind<=4.){
        float rate=(kind==4.?.009:.021)*time;
        vec3 flow=q;flow.xz=rot(rate*(.62+.36*sin(q.y*13.)))*flow.xz;
        float broad=fb(flow*4.);
        float lat=q.y+.019*(broad-.5);
        float wind=fb(vec3(flow.x*6.,lat*86.,flow.z*6.));
        float wisps=fb(vec3(flow.x*27.,lat*260.,flow.z*22.));
        float bands=(wind-.5)*.27+(wisps-.5)*.11;
        if(kind==4.){
          color=mix(vec3(.76,.39,.11),vec3(1.,.78,.43),.47+.29*q.y+.53*(broad-.5)+bands);
          color+=vec3(.37,.24,.07)*pow(1.-z,1.4);
        }else{
          color*=1.+bands+(broad-.5)*.12;
          if(kind==2.)color=mix(color,vec3(.85,.96,.98),.42*smoothstep(.47,.94,q.y));
          if(kind==3.){
            color=mix(color,vec3(.25,.59,.8),.31);
            float storm=length((flow-vec3(.38,-.34,.86))*vec3(5.,12.,5.));
            color*=1.-.32*(1.-smoothstep(.55,1.2,storm+bands));
            color+=vec3(.32,.45,.59)*smoothstep(.60,.86,wind*.73+broad*.27+bands*.42)*(.27+.7*smoothstep(.2,.56,abs(q.y)));
          }
        }
        float shade=1.;
        if(sat){
          float elevation=dot(axis,L);
          float t=-dot(n,axis)/(abs(elevation)<.001?.001:elevation);
          if(t>0.)shade-=.77*ring(length(n+L*t)).a;
        }
        color*=.056+1.04*pow(max(0.,sun),.59)*shade;
        color+=vec3(.36,.64,.96)*limb*(.18+.5*max(0.,sun));
      }else{
        vec2 e=vec2(.0008,.0014);
        float dx=texture2D(albedo,tex+vec2(e.x,0.)).g-texture2D(albedo,tex-vec2(e.x,0.)).g;
        float dy=texture2D(albedo,tex+vec2(0.,e.y)).g-texture2D(albedo,tex-vec2(0.,e.y)).g;
        float bump=clamp((dx+dy)*.56,-.13,.13);
        color*=scale*(.074+1.08*sqrt(max(0.,sun+bump)));
        if(mask>.5 && sampleMap.a<.98)color=mix(color,vec3(.05,.48,.76),.58);
      }
      result=vec4(color,1.);
    }else if(kind<=4.){
      result=vec4(vec3(.39,.67,1.),(.15+.35*max(0.,sun))*exp((1.-d)*(kind==4.?54.:105.)));
    }
    if(sat){
      float rz=-p.y*axis.y/(abs(axis.z)<.012?.012:axis.z);
      vec3 rp=vec3(p,rz);
      float dist=length(rp);
      if((d>1.||rz>z)&&dist<2.28){
        vec4 rings=ring(dist);
        float shadow=smoothstep(.93,1.025,length(rp-L*min(0.,dot(rp,L))));
        rings.rgb*=.17+.83*shadow;
        if(d<=1.)result.rgb=mix(result.rgb,rings.rgb,rings.a);
        else if(rings.a>.001)result=rings;
      }
    }
    gl_FragColor=result;
  }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const p=gl.getAttribLocation(program,"p");gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
  for(let i=0;i<2;i++){
    gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.uniform1i(gl.getUniformLocation(program,i?"grain":"albedo"),i);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    if(i){
      const rand=random(378);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,256,256,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,Uint8Array.from({length:65536},()=>rand()*256));
    }else{
      for(const t of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,t,gl.CLAMP_TO_EDGE);
    }
  }
  gl.activeTexture(gl.TEXTURE0);
  const uniforms=["spin","tilt","time","extent","kind","scale","mask"].map(s=>gl.getUniformLocation(program,s));
  let current,key;
  return (name,x,y,r,spin,tilt,kind)=>{
    if(gl.isContextLost())return false;
    const map=planetMaps.get(name)??(kind===4||kind>=6?planetMaps.get("Saturn"):null);
    if(!map)return false;
    if(map!==current){
      const mask=coverage.get(name);
      if(mask){
        const pixels=new Uint8Array(map.data);
        for(let i=0;i<mask.length;i++)pixels[4*i+3]=Math.round(mask[i]*255/36);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,map.width,map.height,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      }else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,map);
      current=map;key=null;
    }
    const extent=kind===1?2.31:kind>=6?1.5:1.11;
    const size=Math.max(128,Math.min(kind===5?1536:1024,Math.ceil(2*extent*r*Math.min(2,devicePixelRatio)/64)*64));
    const args=[spin*TAU,tilt,kind===5?0:Math.floor(worldTime*24)/24,extent,kind,name==="Enceladus"?1.37:1,Number(showSurvey&&coverage.has(name))];
    const next=size+"/"+args.join("/");
    if(next!==key){
      if(canvas.width!==size){canvas.width=canvas.height=size;gl.viewport(0,0,size,size);}
      args.forEach((v,i)=>gl.uniform1f(uniforms[i],v));
      gl.drawArrays(gl.TRIANGLES,0,3);key=next;
    }
    sky.drawImage(canvas,x-extent*r,y-extent*r,2*extent*r,2*extent*r);return true;
  };
}
function world(object,x,y,r,rotation,latitude){
  const kind=({Saturn:1,Uranus:2,Neptune:3,Titan:4,"Proxima Centauri":6,Sirius:7})[object.name]??(object.type==="moon"?5:0);
  if(!kind)return false;
  if(worldView===undefined){
    try{worldView=makeWorldView();}catch(e){console.warn(e);worldView=null;}
  }
  return worldView?.(object.name,x,y,r,rotation,latitude,kind);
}
function renderStar(object,x,y,r,rotation,latitude){
  const binary=object.name==="Sirius";
  const rad=r*(binary?.54:.71),angle=rotation*TAU+worldTime*.045;
  const tint=binary?"#69b7ff":"#ff7125";
  sky.save();sky.globalCompositeOperation="lighter";
  glow(x,y,rad*2.3,tint+"45");glow(x,y,rad*1.43,tint+"98");
  if(!binary){
    for(let i=0;i<14;i++){
      const a=i*2.4+angle;
      const height=(.016+.18*Math.pow(.5+.5*Math.sin(worldTime*.54+9.8*i),2))*rad;
      sky.save();sky.translate(x,y);sky.rotate(a);sky.translate(rad*.962,0);
      for(let k=0;k<6;k++){
        sky.strokeStyle=k===2?"#ffe3a595":"#ff5a1647";
        sky.lineWidth=rad*.006;
        sky.beginPath();sky.moveTo(0,-height*.6);
        sky.bezierCurveTo(height*1.46,height*(-1.38+k*.09),height*(1.45-k*.09),height*1.2,0,height*.35);sky.stroke();
      }
      sky.restore();
    }
  }
  sky.restore();
  if(!world(object,x,y,rad,rotation,latitude)){
    makeStellarSurface(object.name);
    drawPlanetSphere(sky,object.name,x,y,rad,rotation,[0,-.22,.98],{resolution:420,slot:"star",latitude,emissive:true});
  }
  if(binary){
    const phase=angle+.48;
    const bx=x+r*.9*Math.cos(phase),by=y+r*.79*Math.sin(phase)*Math.cos(latitude*.55);
    glow(bx,by,rad*.30,"#66baffcb");glow(bx,by,rad*.13,"#ffffff");
    dot(sky,bx,by,Math.max(2,rad*.043),"white");
    label("Sirius B",bx+(bx>x?-15:-32),by+(by>y?22:-13));
  }else drawStellarFlare(x,y,rad);
}
function surveyToggle(){
  showSurvey=!showSurvey;
  const button=$("survey");
  button.setAttribute("aria-pressed",String(showSurvey));
  button.textContent=showSurvey?"Hide blue overlay":"Highlight reconstructed terrain";
}
