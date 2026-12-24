"use strict";

const snEpochs=[
  {at:0,year:1986.98,tag:"Before the blast",era:"Before 1987",title:"The rings already exist",
    story:"A blue supergiant sits inside gas shed thousands of years earlier. The larger, fainter loops sit above and below the dense equatorial ring."},
  {at:120,year:1987.145,tag:"1987",era:"February 1987",title:"The flash reaches Earth",
    story:"The star exploded roughly 168,000 years before we saw it. Dates mark observations from Earth. The blast wave starts its years-long trip to the dense ring."},
  {at:250,year:1988,tag:"Early glow",era:"Late 1980s",title:"Radiation lights the gas first",
    story:"The early flash ionizes the gas in the existing rings. The gas glows as it recombines and cools, while the slower material shock is still inside the ring."},
  {at:445,year:1995,tag:"First knots",era:"Mid-1990s",title:"The shock reaches dense knots",
    story:"As the blast wave runs into protrusions in the equatorial ring, it heats dense gas. The first compact hot spots begin to stand out."},
  {at:700,year:2005,tag:"Bright ring",era:"2000s",title:"A necklace of hot spots",
    story:"Different parts of the ring are struck at different times. Hubble’s multi-year sequence shows more of those knots lighting up as the blast advances."},
  {at:940,year:2023,tag:"Webb",era:"2023 infrared view",title:"A remnant with finer structure",
    story:"Webb’s infrared image resolves dusty debris, small crescents and additional knots outside the equatorial ring. The central debris and the shocked gas trace different parts of the explosion."},
  {at:1000,year:2024},
];
const snTimeline={position:0,playing:false,displayed:-1};
const snExplosion=1987.145;
const snMilestoneButtons=[];
let snParticles;

function snSample(position) {
  const index=Math.min(snEpochs.length-2,Math.max(0,snEpochs.findLastIndex(stage=>stage.at<=position)));
  const current=snEpochs[index],next=snEpochs[index+1];
  const mix=(position-current.at)/(next.at-current.at);
  const year=current.year+(next.year-current.year)*mix;
  const years=year-snExplosion;
  const shock=years<0?0:years<7.85 ? .045+.91*(years/7.85)**.73
    : .955+.35*(1-Math.exp(-(years-7.85)/13));
  const flash=years<0?0:Math.exp(-Math.max(0,years)*2.8);
  const ionized=years>0 ? (1-Math.exp(-years*3.6))*Math.exp(-years/4.0) : 0;
  return {index,years,year,shock,flash,ionized};
}

function updateSupernova() {
  const {index,year}=snSample(snTimeline.position), stage=snEpochs[index];
  const stamp=index===0?"Before the blast":String(Math.floor(year+1e-7));
  $("snProgress").value=Math.round(snTimeline.position);
  $("snProgress").setAttribute("aria-valuetext",stamp+" — "+stage.title);
  $("snYear").textContent=stamp;
  $("snPlay").textContent=snTimeline.playing?"Pause":snTimeline.position>=1000?"Replay explosion":"Play explosion";
  if(index!==snTimeline.displayed){
    $("snStageEra").textContent=stage.era;
    $("snStageTitle").textContent=stage.title;
    $("snStageStory").textContent=stage.story;
    snMilestoneButtons.forEach((button,i)=>{
      if(i===index) button.setAttribute("aria-current","step");else button.removeAttribute("aria-current");
    });
    snTimeline.displayed=index;
  }
}

function setSupernovaPosition(position) {
  snTimeline.position=Math.max(0,Math.min(1000,position));
  if(snTimeline.position>=1000) snTimeline.playing=false;
  updateSupernova();
}

function pauseSupernova() {
  snTimeline.playing=false;
  updateSupernova();
}

function openSupernova() {
  snTimeline.playing=false;snTimeline.displayed=-1;
  setSupernovaPosition(0);
  $("flightHelp").textContent="Drag to rotate · Scroll or use + and − to zoom";
}

function bindSupernova() {
  snEpochs.slice(0,-1).forEach(({at,tag},i)=>{
    const button=document.createElement("button");
    button.type="button";button.textContent=tag;
    button.onclick=()=>{snTimeline.playing=false;setSupernovaPosition(at);};
    $("snMilestones").append(button);snMilestoneButtons[i]=button;
  });
  $("snPlay").onclick=()=>{
    if(snTimeline.position===1000) snTimeline.position=0;
    snTimeline.playing=!snTimeline.playing;updateSupernova();
  };
  $("snReset").onclick=()=>{snTimeline.playing=false;setSupernovaPosition(0);};
  $("snProgress").oninput=()=>{
    snTimeline.playing=false;
    setSupernovaPosition(Number($("snProgress").value));
  };
}

function makeSnParticles() {
  const sample=random(1987);
  const ejecta=Array.from({length:1050},()=>{
    const height=sample()*2-1,phi=sample()*TAU;
    const speed=.19+.81*sample()**.48,flat=Math.sqrt(1-height*height);
    return [Math.cos(phi)*flat*speed,height*speed,Math.sin(phi)*flat*speed,sample(),sample()];
  });
  const gas=Array.from({length:860},(_,i)=>{
    const ring=i<420?0:(i%2===0?1:-1), theta=sample()*TAU;
    const radius=(ring===0?1:.84)+(sample()-.5)*(ring===0?.11:.055);
    return [Math.cos(theta)*radius+ring*.13,ring*.46+(sample()-.5)*.085,Math.sin(theta)*radius,sample(),ring];
  });
  const knots=Array.from({length:34},(_,i)=>{
    const angle=TAU*(i+.62*sample())/34;
    const offset=sample();
    return [angle,7.75+offset**1.2*12,.67+.66*sample(),sample()];
  });
  return {ejecta,gas,knots};
}

function snCamera(x,y,r,longitude,latitude) {
  const angle=longitude*TAU, tilt=Math.max(-1.38,Math.min(1.38,.61+latitude));
  const cos=Math.cos(angle),sin=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
  return (wx,wy,wz)=>{
    const vx=wx*cos+wz*sin, z=wz*cos-wx*sin;
    const vy=wy*ct-z*st, depth=wy*st+z*ct;
    const k=1/(1+depth*.23);
    return [x+vx*r*k,y+vy*r*k,k,depth];
  };
}

function snPath(project,radius,height,offset,color,dashes=[]) {
  const points=Array.from({length:100},(_,i)=>{
    const theta=TAU*i/99;
    return project(Math.cos(theta)*radius+offset,height,Math.sin(theta)*radius);
  });
  sky.setLineDash(dashes);sky.lineWidth=1.15;line(points,color);sky.setLineDash([]);
}

function drawSupernova(w,h,view) {
  snParticles??=makeSnParticles();
  const model=snSample(snTimeline.position);
  const mobile=w<=750,wide=stage.classList.contains("folded"),cx=w*(mobile||wide?.5:.36),cy=h*(wide?.48:mobile?.26:.44);
  const span=Math.min(w*(mobile?.36:.235),h*(mobile?.16:.32))*view.zoom;
  const project=snCamera(cx,cy,span,view.longitude,view.latitude);
  const {years,shock,flash,ionized}=model;
  const {ejecta,gas,knots}=snParticles;
  glow(cx,cy,span*1.68,years<0?"#2838625d":"#67374840");

  if(luminousBlast(cx,cy,span,view,model))return;
  for(const side of [-1,1]){
    snPath(project,.84,side*.46,side*.13,`rgba(145,169,250,${.25+ionized*.21})`);
  }
  snPath(project,1,0,0,`rgba(180,160,202,${.33+ionized*.4})`);
  if(shock>0){
    snPath(project,shock,0,0,"#e7a0d2a7",[4,5]);
    if(years<.98) snPath(project,Math.min(1.53,.08+years*1.46),0,0,
      `rgba(122,210,255,${.76*(1-years*.8)})`);
  }

  const foreground=[];
  for(const [wx,wy,wz,level,ring] of gas){
    const [x,y,k,depth]=project(wx,wy,wz);
    const alpha=(.10+level*.23+ionized*.27)*(ring===0?1:.65);
    const color=ring===0?`rgba(225,166,153,${alpha})`:`rgba(162,172,235,${alpha})`;
    if(depth<0) foreground.push([x,y,(.43+level*1.22)*k,color]);
    else dot(sky,x,y,(.38+level*1.08)*k,color);
  }

  if(years<0 || flash>.02){
    const star=span*(years<0?.039:.032+flash*.092);
    glow(cx,cy,span*(.26+flash*.37),years<0?"#6b9bf9c2":"#ffa785ad");
    glow(cx,cy,star*2.6,years<0?"#a8d9fff0":"#ffdc9edc");
    dot(sky,cx,cy,star*.68,years<0?"#e6f4ff":"#fff6df");
    sky.strokeStyle="#ffe0c190";sky.lineWidth=1;
    sky.beginPath();sky.moveTo(cx-star*2.2,cy);sky.lineTo(cx+star*2.2,cy);
    sky.moveTo(cx,cy-star*1.65);sky.lineTo(cx,cy+star*1.65);sky.stroke();
  }
  if(years>=0){
    const debris=.06+.65*(1-Math.exp(-years/10));
    for(const [wx,wy,wz,brightness,shade] of ejecta){
      const [x,y,k]=project(wx*debris,wy*debris*.81,wz*debris);
      const amount=.09+brightness*.46;
      const color=shade>.65?`rgba(139,186,252,${amount})`:`rgba(242,155,123,${amount})`;
      dot(sky,x,y,(.40+brightness*1.55)*k,color);
      if(brightness>.984) glow(x,y,span*.064,color);
    }
    for(const [theta,contact,power,outer] of knots){
      if(years<contact) continue;
      const age=years-contact;
      const light=(1-Math.exp(-age*1.4))*Math.exp(-Math.max(0,age-9)/17);
      const [x,y,k]=project(Math.cos(theta),.015*Math.sin(theta*9),Math.sin(theta));
      if(light>.015){
        glow(x,y,span*.092*k,`rgba(255,129,72,${light*.56})`);
        dot(sky,x,y,(.55+2.9*light*power)*k,`rgba(255,210,155,${.20+light*.78})`);
      }
      if(years>25 && outer>.72){
        const extended=1.13+.14*outer, [qx,qy,qk]=project(Math.cos(theta)*extended,.08,Math.sin(theta)*extended);
        glow(qx,qy,span*.041*qk,"#eca48074");dot(sky,qx,qy,1.45*qk,"#ffcda2");
      }
    }
  }
  for(const [x,y,r,color] of foreground) dot(sky,x,y,r,color);
  label("SN 1987A · Illustrative 3D reconstruction",Math.max(17,cx-span*1.04),
    Math.min(h*(mobile?.52:.79),cy+span*.98),"#d7c4db");
}
