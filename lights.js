'use strict';
(()=>{
const el=id=>document.getElementById(id);
const embedded=window.parent!==window && typeof parent.closeLights==='function';
el('back').onclick=()=>embedded?parent.closeLights():location.replace('index.html'+location.hash);
const song=el('song');
const audio=embedded?parent.document.getElementById('box'):new Audio('bells.mp3');
audio.loop=true;audio.volume=.58;
function reflect(){
  song.setAttribute('aria-pressed',String(!audio.paused));
  song.setAttribute('aria-label',audio.paused?'播放圣诞音乐':'暂停圣诞音乐');
}
reflect();
song.onclick=async()=>{
  if(audio.paused){
    try{await audio.play()}
    catch {el('warn').textContent='点音符再试一次';setTimeout(()=>el('warn').textContent='',1800)}
  }else audio.pause();
  reflect();
};
document.addEventListener('keydown',e=>{if(e.key==='Escape')el('back').click()});
const cv=el('night'),ctx=cv.getContext('2d',{alpha:true});
const pi=Math.PI,tau=pi*2,sin=Math.sin,cos=Math.cos;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed=240125;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const lerp=(a,b,t)=>a+(b-a)*t;
function makeSpark(rgb,kind=0){
  const c=document.createElement('canvas');c.width=c.height=96;
  const g=c.getContext('2d'),soft=g.createRadialGradient(48,48,0,48,48,48);
  [[0,1],[.085,.98],[.16,kind===1?.74:.49],[.29,.21],[.58,.067],[1,0]].forEach(([p,a])=>soft.addColorStop(p,'rgba('+rgb+','+a+')'));
  g.fillStyle=soft;g.fillRect(0,0,96,96);
  if(kind===1){
    g.fillStyle='rgba('+rgb+',.85)';g.beginPath();
    for(let j=0;j<8;j++){
      let r=j%2?6:j%4?46:31;
      g.lineTo(48+r*cos(pi*j/4),48+r*sin(pi*j/4));
    }
    g.fill();
  }
  g.beginPath();g.arc(48,48,kind===2?3.8:5.5,0,tau);g.fillStyle=kind===2?'rgb('+rgb+')':'#fff8e3';g.fill();
  return c;
}
const colors=['255,182,65','255,229,164','245,250,255','255,68,55','71,208,175','68,158,154','240,95,165','149,150,255','93,192,255','255,143,88','244,198,172'];
const sparks=colors.map(rgb=>makeSpark(rgb));
const diamond=colors.map(rgb=>makeSpark(rgb,1));
const haze=colors.map(rgb=>makeSpark(rgb,2));
function sprite(item,x,y,size,a=1){
  if(a<.007||size<.4)return;
  ctx.globalAlpha=clamp(a,0,1);
  ctx.drawImage(item,x-size*.5,y-size*.5,size,size);
}
let w,h,dpr,X,Y,unit,topY,bottomY,paused=false;
const snow=[],back=[],dust=[],pts=[],bursts=[];
const count=innerWidth<=410?3000:3780;
const frac=n=>n-Math.floor(n);
function tree(i){
  // Each height band tapers toward its inner edge, like a layer of fir boughs.
  const type=i%20,turn=rnd(),q=rnd(),garland=type<4,ornament=type===4;
  let f=Math.pow(q,.71),theta=turn*tau;
  if(garland){
    f=.034+rnd()*.965;
    theta=f*5.3*tau+.72+(rnd()-.5)*.13;
    f+=sin(theta*1.5)*.005+(rnd()-.5)*.009;
  }
  const tier=frac(f*5.2+.14),edge=.018+.353*f+.031*sin(f*pi);
  const bough=.81+.19*Math.pow(tier,.6);
  let radius=edge*bough*(.58+.42*Math.pow(rnd(),.38));
  if(garland||ornament)radius=edge*(garland?1.014:.98);
  const bright=rnd(), y=f-.50;
  let tint=bright<.36?5:bright<.63?4:bright<.81?1:bright<.93?0:2;
  let size=4.8+rnd()*9.9,alpha=.48+.50*rnd();
  if(garland){tint=rnd()<.48?0:1;size=7+rnd()*10;alpha=.88+.12*rnd()}
  if(ornament){tint=[3,3,1,9,2][i%7%5];size=14+rnd()*13;alpha=.94}
  const sparkle=ornament&&rnd()>.7;
  return {x:radius*cos(theta),y:y+(garland?0:((rnd()-.5)*.015)),z:radius*sin(theta),tint,size,alpha,sparkle};
}
function heart(i){
  const a=rnd()*tau;
  const f=i%5===0?(.98+rnd()*.025):(.12+.88*Math.pow(rnd(),.39));
  const x=16*sin(a)**3*f, y=-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))*f;
  const z=(rnd()-.5)*.33*Math.sqrt(1-f*f);
  return {x:x*.0248,y:y*.0248-.052,z,tint:i%8===0?10:(rnd()<.67?6:3),size:6+Math.pow(rnd(),2)*14,alpha:.61+.36*rnd(),sparkle:i%57===0};
}
function galaxy(i){
  const r=.435*Math.pow(rnd(),1.32);
  const angle=(i%4)*pi/2+12*r+(rnd()-.5)*(.48+.9*Math.exp(-11*r));
  const x=cos(angle)*r,z=sin(angle)*r;
  const y=(rnd()-.5)*(.029+.10*Math.exp(-11*r))-.015;
  return {x,y,z,tint:r<.059?1:[2,6,7,7,8,8][i%6],size:r<.03?8:5+Math.pow(rnd(),2)*12,alpha:.55+.44*rnd(),sparkle:i%79===0}
}
for(let i=0;i<count;i++){
  const models=[tree(i),heart(i),galaxy(i)];pts.push({models,from:models[0],shape:{...models[0]},phase:tau*rnd(),amp:.8+.35*rnd()});
}
for(let i=0;i<160;i++)snow.push({x:rnd(),y:rnd(),depth:rnd(),period:rnd()*tau,s:.7+rnd()*1.1});
for(let i=0;i<330;i++)back.push({x:rnd(),y:rnd(),depth:rnd(),phase:rnd()*tau});
for(let i=0;i<300;i++){let a=tau*rnd(),r=.08+.38*Math.pow(rnd(),.42);dust.push([r,a,2+rnd()*7,rnd()])}
function resize(){
  w=innerWidth;h=innerHeight;dpr=Math.min(2,window.devicePixelRatio||1);
  cv.style.width=w+'px';cv.style.height=h+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const from=document.querySelector('header').getBoundingClientRect().bottom;
  const to=document.querySelector('footer').getBoundingClientRect().top;
  const space=to-from;
  X=w/2;Y=(from+to)/2+space*.01;
  unit=Math.min(w*1.075,space*.806,820);topY=Y-.5*unit;bottomY=Y+.5*unit;
  render();
}
let mode=0,time=0,mix=1,rotation=.05,inertia=0,tilt=0,drag=null,lastTouch=-5,flip=0,starOpacity=1,ground=1;
function change(m){
  if(mode===m) {burst(X,Y);return}
  for(let p of pts)p.from={...p.shape};
  mix=calm?1:0;mode=m;rotation=0;inertia=0;tilt=0;lastTouch=time-3;
  for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(+b.dataset.mode===m));
  el('title').textContent=['送你一场雪','给你一颗心','送你一片星河'][m];
  cv.setAttribute('aria-label',['立体星光树','爱心','螺旋星河'][m]+'。拖动或按方向键旋转，轻点或按回车放烟花。');
  render();
}
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>change(+b.dataset.mode);
function burst(x,y){
  const col=[1,6,8,0,4,3,7][Math.floor(rnd()*7)];
  for(let j=0;j<70;j++){
    const a=tau*j/70+(.5-rnd())*.025,speed=(.085+rnd()*.18)*unit;
    bursts.push({x,y,age:0,life:1.05+.67*rnd(),vx:cos(a)*speed,vy:sin(a)*speed,clr:j%5===1?2:col,dim:6+9*rnd()});
  }
  if(bursts.length>500)bursts.splice(0,bursts.length-500);
  if(calm)render();
}
cv.onpointerdown=e=>{
  if(drag)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:e.clientX,sy:e.clientY,travel:0,ms:e.timeStamp};
  cv.setPointerCapture?.(e.pointerId);inertia=0;
};
cv.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  const a=dx/Math.min(w,720)*5.8;
  rotation+=a;inertia=clamp(a/Math.max(.012,(e.timeStamp-drag.ms)/1000),-4,4);
  tilt=clamp(tilt-dy/Math.min(h,780)*3,-.63,.63);
  drag.travel+=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY;drag.ms=e.timeStamp;lastTouch=time;
  if(calm)render();
};
cv.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(drag.travel<9)burst(e.clientX,e.clientY);
  else if(e.timeStamp-drag.ms>100)inertia=0;
  drag=null;
};
cv.onpointercancel=cv.onlostpointercapture=()=>drag=null;
cv.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){rotation+=e.key==='ArrowRight'?.25:-.25;lastTouch=time;render()}
  else if(e.key==='Enter'||e.key===' '){e.preventDefault();burst(X,Y)}
};
function star(x,y,r,opacity){
  ctx.save();ctx.globalAlpha=opacity;ctx.translate(x,y);
  ctx.shadowColor='#ffac35';ctx.shadowBlur=r*1.1;
  const fill=ctx.createLinearGradient(-r,-r,r*.62,r);fill.addColorStop(0,'#fff8b2');fill.addColorStop(.47,'#ffe28b');fill.addColorStop(.51,'#ffd264');fill.addColorStop(1,'#ef8628');
  ctx.fillStyle=fill;ctx.strokeStyle='#fff0bb';ctx.lineWidth=1.1;
  ctx.beginPath();
  for(let i=0;i<10;i++){
    let theta=pi*i/5-pi/2,rad=r*(i%2?.48:1);ctx.lineTo(cos(theta)*rad,sin(theta)*rad)
  }
  ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  sprite(diamond[1],x,y,2*r,opacity*.72)
}
function render(){
  ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
  for(const b of back){
    const v=b.depth;
    sprite(v>.962?diamond[1]:sparks[2],b.x*w,b.y*h,v>.962?13+v*8:2+v*5,(.12+v*.37)*(.82+.17*cos(1.5*time+b.phase)));
  }
  if(ground>.01){
    ctx.save();ctx.translate(X,bottomY+.021*unit);ctx.scale(1,.14);
    sprite(haze[8],0,0,unit*1.8,ground*.56);
    ctx.restore();
    ctx.globalAlpha=ground*.32;ctx.strokeStyle='#dfba85';ctx.lineWidth=.78;
    for(const radius of [.36,.412,.442]){
      ctx.beginPath();ctx.ellipse(X,bottomY+.026*unit,radius*unit,radius*.12*unit,0,0,tau);ctx.stroke();
    }
    for(let [r,a,s,v] of dust){
      const ang=a+time*.12; sprite(sparks[v>.42?1:8],X+unit*r*cos(ang),bottomY+unit*(.028+r*sin(ang)*.108),s*1.4,.75*v*ground)
    }
  }
  const spin=rotation+(mode===1&&time-lastTouch>2?.15*sin(time*.85):0);
  const ca=cos(spin),sa=sin(spin),tx=tilt+(mode===2?.49:.058),ct=cos(tx),st=sin(tx);
  const cr=mode===2?.936:1,sr=mode===2?-.352:0;
  const morph=mix*mix*(3-2*mix),scale=clamp(unit/430,.73,1.6);
  const spread=sin(mix*pi)*.18;
  for(let i=0;i<pts.length;i++){
    const p=pts[i],m=p.models[mode],o=p.from,s=p.shape;
    if(mix>=1) p.shape=m;
    else{
      if(s===o||p.models.includes(s))p.shape={...s};
      const q=p.shape;
      q.x=lerp(o.x,m.x,morph)+spread*cos(p.phase);q.y=lerp(o.y,m.y,morph)+spread*sin(p.phase);q.z=lerp(o.z,m.z,morph)+spread*sin(p.phase*5);
      q.alpha=lerp(o.alpha,m.alpha,morph);q.size=lerp(o.size,m.size,morph);q.tint=mix>.42?m.tint:o.tint;q.sparkle=m.sparkle;
    }
    const q=p.shape, z=q.x*sa+q.z*ca;
    const dx=q.x*ca-q.z*sa,dy=q.y*ct-z*st, dz=z*ct+q.y*st;
    const size=1/(1-dz*.33);
    const x=X+unit*size*(dx*cr-dy*sr),y=Y+unit*size*(dy*cr+dx*sr);
    const shine=.83+.17*sin(time*2.1*p.amp+p.phase);
    const alpha=q.alpha*clamp(.73+dz*1.34,.19,1)*shine;
    const radius=q.size*scale*size*(q.sparkle?1.38:1);
    sprite((q.sparkle?diamond:q.tint===5?haze:sparks)[q.tint],x,y,radius,alpha);
  }
  if(starOpacity>.01)star(X, Y-ct*unit*.524,unit*(.053+.0016*cos(time*2)),starOpacity);
  for(const p of snow){
    const v=p.depth;
    const sx=(p.x*w+18*sin(time*.49+p.period)+w+time*3*v)%w,sy=frac(p.y+time*(.018+.061*v)*p.s)*h;
    sprite(sparks[2],sx,sy,3+Math.pow(v,2)*12,.23+v*.44);
  }
  for(let i=bursts.length-1;i>=0;i--){
    const b=bursts[i],ratio=b.age/b.life;
    if(ratio>=1){bursts.splice(i,1);continue}
    for(let tail=0;tail<4;tail++){
      const t=Math.max(0,b.age-.022*tail),m=.69*(1-Math.exp(-t*2.4));
      sprite(sparks[b.clr],b.x+b.vx*m,b.y+b.vy*m+t*t*unit*.064,1.45*b.dim*(1-ratio*.42)*(1-tail*.14),(1-ratio*ratio)*(1-tail*.235));
    }
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
}
let last=0;
function frame(stamp){
  requestAnimationFrame(frame);
  if(paused)return;
  const elapsed=stamp-last;
  if(elapsed<(drag||mix<1?13:23))return;
  const dt=Math.min(.064,elapsed*.001);last=stamp;
  if(!calm)time+=dt;
  else if(!bursts.length&&!flip)return;
  flip=0;
  if(!drag&&!calm){
    rotation+=inertia*dt;inertia*=Math.exp(-dt*3.65);
    if(time-lastTouch>1.2){
      tilt*=Math.exp(-dt*2.05);
      if(mode===1)rotation-=Math.atan2(sin(rotation),cos(rotation))*Math.min(1,dt*2.35);
      else rotation+=dt*(mode===0?.295:.177);
    }
  }
  mix=Math.min(1,mix+dt*.81);
  starOpacity=clamp(starOpacity+(mode===0?dt*1.8:-dt*4),0,1);
  ground=clamp(ground+(mode===0?dt*1.8:-dt*4),0,1);
  for(const b of bursts)b.age+=dt;
  render();
}
if(calm){document.querySelector('.options').addEventListener('click',()=>{ground=starOpacity=mode===0?1:0;flip=1;render()})}
document.addEventListener('visibilitychange',()=>paused=document.hidden);
window.addEventListener('resize',resize);
resize();if(document.fonts)document.fonts.ready.then(resize);requestAnimationFrame(frame);
})();
