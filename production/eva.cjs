/* Render an original lunar EVA study on transparent film at final pixel density.
   Run from production with Playwright Core and Chrome. */
const {chromium}=require('playwright-core'), fs=require('fs'), path=require('path');
(async()=>{
 const out=path.join(process.env.COSMOS_CUT||'../../cinema/cut','eva');
 fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try {
 const p=await b.newPage();
 p.on('pageerror',e=>console.log(e.message));
 await p.route('http://model.test/**',r=>{
  const f=new URL(r.request().url()).pathname.slice(1);
  if(f.endsWith('.jpg'))return r.fulfill({path:path.resolve('../dist',f)});return f?r.fulfill({path:path.resolve('../dist/vendor',f),contentType:'text/javascript'}):r.fulfill({body:'<body></body>',contentType:'text/html'});
 });
 await p.goto('http://model.test');
 await p.evaluate(async()=>{
 const T=await import('/three.module.min.js'),scene=new T.Scene(),craft=new T.Group();
 scene.add(craft);
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(3840,2160);renderer.shadowMap.enabled=true;
 const cam=new T.PerspectiveCamera(27,3840/2160,.1,100);
 const sun=new T.DirectionalLight(0xfff3da,3.7);
 sun.position.set(-8,3,-2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00022;
 Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6});
 const bounce=new T.DirectionalLight(0x9faac9,.21);bounce.position.set(4,-1,-3);
 scene.add(sun,bounce,new T.HemisphereLight(0xaccaff,0x575a61,.26));
 const mat=(color,shininess=25,specular=0x555555)=>new T.MeshPhongMaterial({color,shininess,specular,side:T.DoubleSide});
 const alu=mat(0xbcc6d2,36),ink=mat(0x121924),ivory=mat(0xf8f4e8),gold=mat(0xc08736,12,0xffd879),copper=mat(0x956237);
 function mesh(g,m,x=0,y=0,z=0,parent=craft){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;
 }
 function box(x,y,z,w,h,d,m,parent){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z,parent)}
 function tube(a,b,r,m,parent){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A);
  const o=mesh(new T.CylinderGeometry(r,r,dir.length(),14),m,...A.lerp(B,.5).toArray(),parent);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return o;
 }
 let seed=38;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

 scene.background=new T.Color(0x010206);
 const cloth=mat(0xdddcd6,7,0x222222),rubber=mat(0x38373b),seal=mat(0x932a16);
 const bulb=(x,y,z,a,b,c,m=cloth)=>{let obj=mesh(new T.SphereGeometry(1,48,32),m,x,y,z);obj.scale.set(a,b,c);return obj};
 craft.position.set(.96,0,0);craft.rotation.y=-1.08;
 // Life support pack, neck ring, pressure garment and visor.
 box(0,1.31,-.244,.45,.68,.265,cloth);
 for(let j=0;j<9;j++)box(.229,1.31+j*.02,-.22,.013,.011,.13,alu);
 box(.235,1.167,-.245,.012,.106,.141,rubber);
 box(0,1.748,-.254,.42,.19,.246,cloth);
 for(let y of [1.06,1.52,1.66])box(0,y,-.244,.46,.023,.28,rubber);
 tube([.18,1.76,-.29],[.195,2.21,-.27],.006,alu);
 bulb(0,1.221,0,.297,.432,.225);
 tube([0,1.535,0],[0,1.59,0],.207,rubber);
 bulb(0,1.775,0,.254,.247,.252);
 const head=new T.Group();craft.add(head);head.position.set(0,1.779,0);
 const visor=mat(0x65380e,65,0xffc375);
 const sky=document.createElement('canvas');sky.width=1024;sky.height=512;
 const brush=sky.getContext('2d');brush.fillStyle='#06090c';brush.fillRect(0,0,1024,512);
 brush.fillStyle='#bdbbaa';brush.fillRect(0,257,1024,255);
 for(let i=0;i<18000;i++){brush.fillStyle=rand()>.45?'#292723':'#ffffeb';brush.fillRect(rand()*1024,256+rand()*256,3,1)}
 const env=new T.CanvasTexture(sky);env.mapping=T.EquirectangularReflectionMapping;visor.envMap=env;visor.combine=T.MixOperation;visor.reflectivity=.42;
 mesh(new T.SphereGeometry(1,64,40),rubber,0,0,.089,head).scale.set(.241,.219,.215);
 mesh(new T.SphereGeometry(1,64,40),visor,0,0,.106,head).scale.set(.234,.206,.208);
 box(0,1.408,.22,.275,.16,.103,ivory);
 for(let i=-2;i<=2;i++)box(i*.046,1.44,.281,.024,.046,.027,rubber);
 for(let sign of [-1,1]){
  let x=sign*.152;
  bulb(x,.735,0,.15,.326,.144);
  bulb(x,.36,.015,.142,.26,.143);
  bulb(x,.106,.059,.137,.106,.216);
  box(x,.031,.049,.24,.051,.352,rubber);
  for(let j=0;j<8;j++)box(x,.012,j*.046-.118,.24,.024,.026,ink);
  for(let j=0;j<3;j++)tube([x-.093,.188-j*.009,.076+j*.052],[x+.093,.188-j*.009,.076+j*.052],.009,alu);
  for(let i=0;i<17;i++){
   let y=.2+i*.043;
   tube([x,y,0],[x,y+.025,0],.136+rand()*.016,i===11?seal:cloth);
  }
  bulb(sign*.28,1.39,0,.141,.182,.161);
  const a=[sign*.297,1.43,0],b=[sign*.39,1.12,.02],c=[sign*.37,.94,.217];
  for(const [v,w] of [[a,b],[b,c]]){
   const at=t=>v.map((k,j)=>k+t*(w[j]-k));
   tube(v,w,.103,cloth);
   for(let i=0;i<13;i++)tube(at(i/13),at((i+.71)/13),.103+rand()*.012,i===3?seal:cloth);
  }
  bulb(...b,.117,.109,.116);
  tube(c,[sign*.366,.91,.246],.103,rubber);
  bulb(sign*.365,.874,.294,.089,.109,.085);
  for(let k=0;k<3;k++)tube([sign*.136,1.31-k*.074,.183],[sign*.136,1.31-k*.074,.255],.029,k===0?seal:ink);
  const hose=new T.CatmullRomCurve3([[.14,1.237,.242],[.21,1,.316],[.296,.918,.015],[.24,1.18,-.245]].map(([x,y,z])=>new T.Vector3(x*sign,y,z)));
  mesh(new T.TubeGeometry(hose,50,.021,10,false),alu)
 }
 const soil=mat(0x85847f,3,0x111111),ground=new T.PlaneGeometry(60,60,410,410);
 ground.rotateX(-Math.PI/2);
 const regolith=document.createElement('canvas');regolith.width=regolith.height=1024;
 const ctx=regolith.getContext('2d'),data=ctx.createImageData(1024,1024);
 for(let i=0;i<data.data.length;i+=4){
  const grain=110+145*rand();
  data.data.set([grain,grain,grain,255],i);
 }
 ctx.putImageData(data,0,0);
 const clothTex=new T.CanvasTexture(regolith);clothTex.wrapS=clothTex.wrapT=T.RepeatWrapping;
 soil.map=clothTex;soil.bumpMap=clothTex;soil.bumpScale=.018;clothTex.repeat.set(13,13);
 cloth.bumpMap=new T.CanvasTexture(regolith);cloth.bumpScale=.001;
 const pts=ground.attributes.position;
 for(let k=0;k<pts.count;k++){
  let x=pts.getX(k),z=pts.getZ(k);
  pts.setY(k,Math.min(1,Math.abs(z)*.31)*(.12*Math.sin(x*1.6+z)+.13*Math.cos(1.3*z)+rand()*.074)+Math.max(0,-z-8)*(.059+.034*Math.sin(x*.45+z*.07)+.024*Math.cos(x*.97)));
 }
 ground.computeVertexNormals();mesh(ground,soil,0,0,0,scene);
 const rocks=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),soil,4200);
 for(let i=0;i<rocks.count;i++){
  let t=new T.Object3D(),r=.002+Math.pow(rand(),6)*.095;
  t.scale.set(r,r*.5,r*.82);t.rotation.set(rand(),rand(),rand());t.position.set(rand()*12-6,-.008,rand()*10-6);t.updateMatrix();rocks.setMatrixAt(i,t.matrix)
 }
 scene.add(rocks);rocks.castShadow=rocks.receiveShadow=true;
 const earthMap=await new T.TextureLoader().loadAsync('/2k_earth_daymap.jpg');
 earthMap.colorSpace=T.SRGBColorSpace;
 mesh(new T.SphereGeometry(.84,80,48),new T.MeshLambertMaterial({map:earthMap}),-8,4.75,-27,scene);
 window.frame=u=>{
  head.rotation.y=-.08+.23*u;
  cam.position.set(-.82+.91*u,1.19+.14*u,6.65-.88*u);
  cam.lookAt(.04,1.09,0);
  renderer.render(scene,cam);return renderer.domElement.toDataURL('image/jpeg',.98).split(',')[1]
 };
 });
 for(let j=0;j<72;j++){
  const data=await p.evaluate(u=>window.frame(u),j/71);
  fs.writeFileSync(out+'/'+j+'.jpg',Buffer.from(data,'base64'));
  if(j%12===0)console.log(j)
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
