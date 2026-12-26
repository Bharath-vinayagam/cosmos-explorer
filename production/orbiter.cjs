/* Render an original Mars orbiter study on transparent film at final pixel density.
   Run from production with Playwright Core and Chrome. */
const {chromium}=require('playwright-core'), fs=require('fs'), path=require('path');
(async()=>{
 const out=path.join(process.env.COSMOS_CUT||'../../cinema/cut','probe');
 fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try {
 const p=await b.newPage();
 p.on('pageerror',e=>console.log(e.message));
 await p.route('http://model.test/**',r=>{
  const f=new URL(r.request().url()).pathname.slice(1);
  return f?r.fulfill({path:path.resolve('../dist/vendor',f),contentType:'text/javascript'}):r.fulfill({body:'<body></body>',contentType:'text/html'});
 });
 await p.goto('http://model.test');
 await p.evaluate(async()=>{
 const T=await import('/three.module.min.js'),scene=new T.Scene(),craft=new T.Group();
 scene.add(craft);
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(1800,1160);renderer.shadowMap.enabled=true;
 const cam=new T.PerspectiveCamera(27,1800/1160,.1,100);
 const sun=new T.DirectionalLight(0xfff3da,2.58);
 sun.position.set(-5,7,3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00022;
 Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6});
 const bounce=new T.DirectionalLight(0xff7744,1.45);bounce.position.set(4,-1,-3);
 scene.add(sun,bounce,new T.HemisphereLight(0xaccaff,0x894c31,.52));
 const mat=(color,shininess=25,specular=0x555555)=>new T.MeshPhongMaterial({color,shininess,specular,side:T.DoubleSide});
 const alu=mat(0xbcc6d2,36),ink=mat(0x121924),ivory=mat(0xb1aaa0,18,0x292728),gold=mat(0xa6722e,22,0xe9ad57),copper=mat(0x956237);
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
 const foil=new T.BoxGeometry(1.72,1.43,1.36,63,55,44),v=foil.attributes.position;
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
  const ripple=.018*rand()+.012*Math.sin(28*x+26*y+7*Math.sin(z*8+y*9));
  v.setXYZ(i,x*(1+ripple),y*(1+ripple),z*(1+ripple));
 }
 foil.computeVertexNormals();mesh(foil,gold);
 for(const sign of [-1,1]){
  box(0,.72*sign,0,1.8,.069,1.46,alu);
  box(sign*.84,0,.69,.054,1.45,.04,ink);
  tube([sign*.79,.04,0],[sign*1.49,.04,0],.11,alu);
  tube([sign*.96,.04,0],[sign*1.18,.04,0],.17,ink);
  const wing=new T.Group();craft.add(wing);wing.rotation.x=-.19;
  for(let j=0;j<3;j++){
   let x=sign*(2+j*1.09);
   box(x,0,0,1.06,1.5,.052,alu,wing);
   box(x,0,.035,1.018,1.45,.032,ink,wing);
   for(let k=0;k<8;k++)for(let h=0;h<9;h++){
    const cell=mat([0x192f62,0x1b3467,0x102755,0x263863][Math.floor(rand()*4)],55,0xa5c0fc);
    box(x-.435+.124*k,-.635+.159*h,.052,.117,.15,.008,cell,wing);
   }
   for(let k=0;k<9;k++)box(x-.497+.124*k,0,.059,.003,1.43,.002,copper,wing);
   for(let y of [-.62,.62])box(x-sign*.537,y,.01,.088,.14,.09,ink,wing);
  }
  for(let j=0;j<8;j++)box(sign*.56,-.54+j*.06,.748,.39,.034,.075,alu);
  tube([sign*.59,-.4,.75],[sign*.59,-.4,.89],.13,ink);
  tube([sign*.59,-.4,.89],[sign*.59,-.4,.91],.092,alu);
  tube([sign*.69,-.71,.12],[sign*.76,-1.03,.21],.105,copper);
  mesh(new T.CylinderGeometry(.082,.155,.204,28),ink,sign*.76,-1.08,.21);
  tube([sign*.7,.66,-.39],[sign*1.15,1.55,-.56],.015,alu);
 }
 box(0,0,.76,.54,1.14,.2,ink);
 tube([0,-.19,.81],[0,-.19,1.27],.23,ivory);
 tube([0,-.19,1.27],[0,-.19,1.32],.205,ink);
 tube([0,-.19,1.32],[0,-.19,1.33],.14,mat(0x183251,80));
 const dish=new T.Group();craft.add(dish);dish.position.set(0,1.52,.28);dish.rotation.x=.66;
 tube([0,.68,0],[0,1.52,.28],.18,alu);
 for(let k of [-1,1])tube([k*.56,.68,0],[0,1.43,.27],.064,ink);
 const fill=new T.DirectionalLight(0xffccb1,.57);fill.position.set(2,-1,5);scene.add(fill);
 const pts=Array.from({length:37},(_,i)=>{let r=i/31;return new T.Vector2(r,.31*r*r)});
 mesh(new T.LatheGeometry(pts,128),ivory,0,0,0,dish);
 const rim=mesh(new T.TorusGeometry(36/31,.024,10,128),alu,0,.418,0,dish);rim.rotation.x=Math.PI/2;
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,x=Math.sin(a),z=Math.cos(a);
  tube([0,-.025,0],[x*1.15,.396,z*1.15],.014,alu,dish);
  if(i%3===0)tube([x*1.11,.39,z*1.11],[0,1.01,0],.015,ink,dish);
 }
 tube([0,.88,0],[0,1.12,0],.083,gold,dish);
 // Thermal blanket seams, latches and braided instrument harnesses.
 for(const sign of [-1,1]){
  for(let j=0;j<3;j++){
   const path=new T.CatmullRomCurve3([[.33,-.48,.93],[.43,.2,.77],[.74,.31,.8],[.91,.52,.62],[.72,.81,.21]].map(([x,y,z])=>new T.Vector3(sign*x,y+j*.04,z+j*.027)));
   mesh(new T.TubeGeometry(path,40,.019,8,false),[ink,alu,copper][j]);
  }
  for(let k=0;k<10;k++)box(sign*.81,-.62+k*.136,.715,.069,.056,.069,k%3?ink:alu);
  tube([sign*.85,-.7,.712],[sign*.85,.7,.712],.028,alu);
  box(sign*.52,.56,.742,.32,.19,.052,ink);
  for(let j=0;j<7;j++)box(sign*.52,.49+j*.024,.775,.3,.009,.01,alu);
 }
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.03;
 window.frame=u=>{
  bounce.intensity=.72+.74*u;
  sun.position.set(-5,7,2.8+u);
  cam.position.x=1.6*Math.cos(3*u);
  cam.position.y=.38;cam.position.z=18.3-3.2*u;
  craft.rotation.set(.19-.29*u,1.05-1.59*u,.12+.41*u,'ZXY');
  renderer.render(scene,cam);return renderer.domElement.toDataURL().split(',')[1]
 };
 });
 for(const j of [84,...Array.from({length:168},(_,i)=>i).filter(i=>i!==84)]){
  let t=j/167, u=t*.63+.37*t*t*(3-2*t);
  fs.writeFileSync(out+'/'+j+'.png',Buffer.from(await p.evaluate(u=>window.frame(u),u),'base64'));
  if(j%24===0||j===84)console.log(j)
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

