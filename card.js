'use strict';
const $ = id => document.getElementById(id);
const ORIGIN = 'https://wlodarekchryst-beep.github.io/snowletter-25/';
const STAR = 6, GIFT = 7, LETTER = 8;
const greeting = '今天路过一棵圣诞树。\n觉得你会喜欢，就把整棵搬来啦。\n圣诞快乐，老朋友！';
const letters = [
  {name:'捧腹大笑的奶龙',title:'憋笑失败',text:'最怕我努力憋笑的时候，\n你刚好看了我一眼。\n明年也要一起笑到肚子疼！',box:[344,165,372,380],crop:[470,302,298]},
  {name:'抱着爱心的奶龙',title:'给你一个拥抱',text:'隔着屏幕抱你一下。\n如果今天有点累，\n那就多抱一会儿。',box:[158,535,310,350],crop:[329,636,254]},
  {name:'戴鹿角的奶龙',title:'好运眨眨眼',text:'我替你跟好运打过招呼了。\n下次它路过，\n记得给它开门。',box:[526,510,308,370],crop:[682,628,273]},
  {name:'戴耳罩的奶龙',title:'睡到自然醒',text:'今晚的烦恼交给我值班。\n你只管钻进暖和的被窝，\n做一个舍不得醒的梦。',box:[27,908,312,392],crop:[194,1017,267]},
  {name:'张开双手的奶龙',title:'随叫随到',text:'想吃火锅的时候喊我，\n想散步的时候也喊我。\n没什么事，就更可以喊我了。',box:[342,862,338,435],crop:[504,972,263]},
  {name:'抱着礼物的奶龙',title:'见面礼',text:'这只奶龙说，礼盒里装不下火锅。\n那就留到下次见面，\n我们一起去吃吧！',box:[686,881,296,411],crop:[823,1028,273]},
  {name:'树顶的星星',title:'给你一场雪',text:'要是你那里还没下雪，\n就点开这棵星光树吧。\n我给你留了一整片雪夜。',box:[395,0,236,167],crop:[511,90,187]},
  {name:'树下的礼盒',title:'圣诞来信',text:greeting,box:[192,1299,414,218],crop:[324,1398,263]},
  {name:'圣诞来信',title:'给好朋友的信',text:greeting,crop:[326,1398,266]}
];
const intro='路过一棵可爱的圣诞树，第一时间就想发给你。圣诞快乐！';
const quickMessages=[intro,...letters.slice(0,7).map(x=>x.text.replace(/\n/g,''))];
const tidy = (s, n, lines=false) => {
  if (typeof s!=='string') return '';
  s=s.replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim();
  s=lines?s.replace(/\n{2,}/g,'\n'):s.replace(/\s+/g,' ');
  return s.slice(0,n).replace(/[\ud800-\udbff]$/,'');
};
function toLink(c) {
  if (!c.to&&!c.by&&!c.msg) return ORIGIN;
  const code=quickMessages.indexOf(c.msg);
  const payload=JSON.stringify([c.to,c.by,code<0?c.msg:code]);
  const str=btoa(String.fromCharCode(...new TextEncoder().encode(payload))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  return ORIGIN+'#c='+str;
}
function fromLink(hash) {
  try {
    if(!/^#c=[a-z0-9_-]{2,750}$/i.test(hash)) return null;
    const data=atob(hash.slice(3).replace(/-/g,'+').replace(/_/g,'/'));
    const arr=JSON.parse(new TextDecoder().decode(Uint8Array.from(data,c=>c.charCodeAt(0))));
    if(!Array.isArray(arr)||arr.length!==3)return null;
    if(Number.isInteger(arr[2]))arr[2]=quickMessages[arr[2]];
    if(!arr.every(a=>typeof a==='string'))return null;
    return {to:tidy(arr[0],12),by:tidy(arr[1],12),msg:tidy(arr[2],48,true)};
  } catch {return null;}
}
const personal=fromLink(location.hash);
let focused=null, current=0, preset=1, draft=null, shareURL=ORIGIN, delay;
function resize(){
  const w=document.documentElement.clientWidth;
  const top=parseFloat(getComputedStyle($('heading')).paddingTop)||0;
  const bottom=parseFloat(getComputedStyle(document.querySelector('footer')).paddingBottom)||0;
  const h=Math.max(554,innerHeight-top-bottom);
  const maxArt=Math.min(585,w,Math.max(239,(h-197)/1.5));
  const space=h-maxArt*1.5;
  const head=Math.min(Math.max(space*.465,76),158);
  const foot=Math.min(space-head,165);
  const style=document.documentElement.style;
  for(const [key,value] of Object.entries({width:maxArt,height:maxArt*1.5,head,foot})){
    style.setProperty('--'+key,value.toFixed(2)+'px');
  }
  $('scene').classList.toggle('inset',maxArt<$('home').clientWidth-1);
}
window.addEventListener('resize',resize);
window.addEventListener('pageshow',resize);
resize();
function toast(s){
  $('notice').textContent=s;
  $('notice').hidden=false; clearTimeout(delay);
  delay=setTimeout(()=>$('notice').hidden=true,2250);
}
function openSheet(which,title) {
  if ($('shade').hidden) focused=document.activeElement;
  for (const id of ['reading','editor','sharing']) $(id).hidden=which!==id;
  $('sheet').setAttribute('aria-labelledby',title);
  $('sheet').className=which==='reading'?'letter':which==='sharing'?'share':'';
  $('shade').hidden=false; $('shade').scrollTop=0;
  $('home').inert=true; $('home').setAttribute('aria-hidden','true'); document.body.classList.add('lock');
  $('sheet').focus({preventScroll:true});
}
function closeSheet(){
  $('shade').hidden=true; $('home').inert=false;
  $('home').removeAttribute('aria-hidden'); document.body.classList.remove('lock');
  $('notice').hidden=true;
  if(focused && focused.focus) focused.focus({preventScroll:true});
}
$('close').onclick=closeSheet;
$('shade').onclick=e=>{if(e.target===$('shade')) closeSheet()};
document.addEventListener('keydown',e=>{
  if($('shade').hidden)return;
  if(e.key==='Escape'){closeSheet();return}
  if(e.key!=='Tab')return;
  const items=Array.from($('sheet').querySelectorAll('input,button,a,textarea')).filter(el=>el.offsetWidth>0&&!el.disabled);
  const start=items[0], end=items[items.length-1];
  if(e.shiftKey&&(document.activeElement===start||document.activeElement===$('sheet'))){e.preventDefault();end.focus()}
  else if(!e.shiftKey&&document.activeElement===end){e.preventDefault();start.focus()}
});
function read(i){
  current=i;
  const info=letters[i];
  const mine=i===LETTER||i===GIFT;
  const p=mine?personal:null;
  const [x,y,d]=info.crop;
  const pic=$('portrait').style;
  pic.backgroundSize=(1024/d*100)+'% auto';
  pic.backgroundPosition=((x-d/2)/(1024-d)*100)+'% '+((y-d/2)/(1536-d)*100)+'%';
  $('wishTitle').textContent=p?.to?'给'+p.to:info.title;
  $('wishBody').textContent=p?.msg||info.text;
  $('wishBy').textContent=p?.by?'—— '+p.by:'';
  $('wishBy').hidden=!p?.by;
  $('postmark').textContent=mine?'Merry Christmas':'A little wish for you';
  if(mine)$('letter').querySelector('i').hidden=true;
  $('again').textContent=(mine||i===STAR)?'看星光树':'再拆一封';
  $('sendWish').lastChild.textContent=mine?(personal?'写张回信':'写给朋友'):'把它送人';
  openSheet('reading','wishTitle');
}
for(let i=0;i<8;i++){
  const info=letters[i], [x,y,w,h]=info.box;
  const b=document.createElement('button'); b.type='button'; b.className='spot'; b.dataset.index=i;
  b.setAttribute('aria-label',info.name+'，'+info.title);
  Object.assign(b.style,{left:x/10.24+'%',top:y/15.36+'%',width:w/10.24+'%',height:h/15.36+'%'});
  b.onclick=()=>read(i); $('spots').appendChild(b);
}
if(personal){
  $('guide').classList.add('hasMail');
  $('guide').querySelector('use').setAttribute('href','#mail');
  const name=Array.from(personal.to);
  $('guide').querySelector('span').textContent=(name.length?name.slice(0,8).join('')+(name.length>8?'…':'')+'，':'')+'点这里拆开你的信';
  $('guide').onclick=()=>read(LETTER);
} else $('guide').onclick=()=>read(0);
$('letter').onclick=()=>read(LETTER);
$('again').onclick=()=>current>=STAR?visitLights():read((current+1)%6);
$('sendWish').onclick=()=>{
  if(current>=GIFT&&personal){
    $('recipient').value=personal.by||'';$('author').value=personal.to||'';
  }
  edit(current>=GIFT?undefined:letters[current].text);
};
$('write').onclick=()=>edit();
$('winter').onclick=visitLights;
function visitLights(){
  if($('lightScreen'))return;
  if(!$('shade').hidden)closeSheet();
  const frame=document.createElement('iframe');
  frame.id='lightScreen';frame.title='星光和雪';frame.setAttribute('allow','autoplay');
  frame.style.cssText='position:fixed;inset:0;background:#030b21;width:100%;height:100%;z-index:100;border:0';
  if(window.EMBED_LIGHTS)frame.srcdoc=window.EMBED_LIGHTS;
  else frame.src='lights.html';
  try { history.pushState({lights:true},'') }catch{}
  $('home').hidden=true;document.body.appendChild(frame);
  frame.focus();
}
function hideLights(){
  if(!$('lightScreen'))return;
  $('lightScreen').remove();$('home').hidden=false;resize();$('winter').focus({preventScroll:true});
}
window.closeLights=()=>{hideLights();if(history.state?.lights)history.back()};
window.addEventListener('popstate',()=>{if(!history.state?.lights)hideLights()});
const box=$('box');
box.volume=.58;
function musicState(){
  $('music').setAttribute('aria-pressed',String(!box.paused));
  $('music').setAttribute('aria-label',box.paused?'播放圣诞音乐':'暂停圣诞音乐');
}
box.onplaying=musicState;box.onpause=musicState;
$('music').onclick=async()=>{
  if(!box.paused){box.pause();return}
  try{await box.play();musicState();toast('音乐盒已打开')}catch{musicState();toast('音乐未能播放，请再点一次')}
};
window.addEventListener('pagehide',()=>box.pause());
function count(){ $('count').textContent=$('message').value.length+' / 48' }
function edit(text){
  if(text!==undefined){$('message').value=text.replace(/\n/g,'');preset=(current+1)%6}
  else if(!$('message').value.trim()){$('message').value=intro}
  if(current===LETTER&&personal?.by&&!$('recipient').value){$('recipient').value=personal.by}
  count();openSheet('editor','sendTitle');
}
$('message').oninput=count;
$('another').onclick=()=>{let next=letters[preset++%6].text.replace(/\n/g,'');if($('message').value===next)next=letters[preset++%6].text.replace(/\n/g,'');$('message').value=next;count()};
$('editBack').onclick=()=>{openSheet('editor','sendTitle')};
$('editor').onsubmit=async e=>{
  e.preventDefault();
  const v={to:tidy($('recipient').value,12),by:tidy($('author').value,12),msg:tidy($('message').value,48,true)};
  if(!v.msg)v.msg='愿你想见的人能见到，想做的事都顺利。圣诞快乐！';
  draft=v;shareURL=toLink(v);$('manualLink').hidden=true;$('manualLink').value=shareURL;
  $('createCard').disabled=true;
  try{
    const data=await makePoster(v,shareURL);
    if($('shade').hidden)return;
    $('poster').src=data;$('download').href=data;
    $('poster').hidden=$('download').hidden=false;
    $('saveHint').textContent='长按图片保存，或复制链接发给微信好友';
  } catch(err) {
    $('poster').hidden=$('download').hidden=true;
    $('saveHint').textContent='图片生成遇到问题，可以直接复制链接发给朋友。';
    $('manualLink').hidden=false;
    console.error('Poster unavailable:',err);
  } finally { $('createCard').disabled=false }
  if(!$('shade').hidden) openSheet('sharing','readyTitle');
};
$('copyLink').onclick=async()=>{
  try{await navigator.clipboard.writeText(shareURL);toast('已复制，去微信粘贴发送吧')}
  catch {
    $('manualLink').hidden=false;$('manualLink').focus();$('manualLink').select();
    $('manualLink').setSelectionRange(0,shareURL.length);
    let ok=false;
    try{ok=document.execCommand('copy')}catch{}
    toast(ok?'链接已复制':'请长按选中的链接复制');
  }
};
$('manualLink').onclick=()=>$('manualLink').select();


// Compose the greeting locally. The message is in the URL fragment only.
async function makePoster(p, url){
  const art=$('art');
  if(art.decode)await art.decode();
  if(!art.naturalWidth)throw new Error('Image not ready');
  if(document.fonts){
    await Promise.allSettled([document.fonts.load('600 54px Script'),document.fonts.load('88px Joy')]);
  }
  const c=document.createElement('canvas');c.width=1080;c.height=2240;
  const ctx=c.getContext('2d');
  const font='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
  const text=(value,x,y,face,color,align='left')=>{
    ctx.fillStyle=color;ctx.font=face;ctx.textAlign=align;ctx.fillText(value,x,y)
  };
  const top=ctx.createLinearGradient(0,0,0,250);
  top.addColorStop(0,'#010e34');top.addColorStop(1,'#071947');
  ctx.fillStyle=top;ctx.fillRect(0,0,1080,260);
  ctx.fillStyle='#fffaf1';ctx.fillRect(0,258,1080,1982);
  ctx.drawImage(art,0,181,1080,1620);
  const grad=ctx.createLinearGradient(0,177,0,207);
  grad.addColorStop(0,'#071846');grad.addColorStop(1,'#07184600');
  ctx.fillStyle=grad;ctx.fillRect(0,177,1080,30);
  const g2=ctx.createLinearGradient(0,1716,0,1801);
  g2.addColorStop(0,'#fffaf100');g2.addColorStop(1,'#fffaf1');
  ctx.fillStyle=g2;ctx.fillRect(0,1716,1080,85);
  for(const [x,y,r] of [[125,110,15],[220,41,6],[925,66,9],[880,142,17],[250,133,10],[46,74,4],[980,169,4],[758,42,9],[300,83,6]]){
    ctx.beginPath();ctx.fillStyle='#ffe6a0';
    for(let i=0;i<8;i++){let a=i*Math.PI/4,rad=i%2?r*.3:r;ctx.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad*1.3)}ctx.fill()
  }
  text('Merry Christmas',540,60,'600 55px Script,serif','#ffdc8c','center');
  text('奶龙圣诞树',540,153,'88px Joy,'+font,'#fff0ce','center');
  const grid=window.makeGrid(url,{errorCorrectionLevel:url.length>96?'M':'Q'}).modules;
  const s=grid.size, unit=Math.floor(428/(s+8)),actual=unit*(s+8);
  const mx=840, my=1960;
  const xx=Math.floor(mx-actual/2),yy=Math.floor(my-actual/2);
  ctx.fillStyle='#ffffff';ctx.fillRect(xx,yy,actual,actual);
  ctx.fillStyle='#0b1c39';
  for(let y=0;y<s;y++)for(let x=0;x<s;x++)if(grid.get(y,x))ctx.fillRect(xx+(4+x)*unit,yy+(4+y)*unit,unit,unit);
  text('长按识别二维码',mx,2203,'bold 34px '+font,'#263855','center');
  const wrap=(s,width)=>{
    const a=[];
    for(const paragraph of s.split('\n')){
      let line='';
      for(const char of Array.from(paragraph)){
        if(line&&ctx.measureText(line+char).width>width){
          if('。！？…，、：；”》！）~.,!?'.includes(char)&&line.length>1){
            const chars=Array.from(line);line=chars.pop();a.push(chars.join(''));
          }else{ a.push(line);line='' }
        }
        line+=char;
      }
      if(line)a.push(line);
    }
    return a;
  };
  const sender=p.by?'—— '+p.by:'';
  const hello=p.to?'给 '+p.to:'圣诞快乐！';
  let titleSize=53;ctx.font='bold '+titleSize+'px '+font;
  while(ctx.measureText(hello).width>540&&titleSize>30){titleSize--;ctx.font='bold '+titleSize+'px '+font}
  text(hello,48,1873,ctx.font,'#b22531');
  const msg=p.msg?p.msg.replace(/\s*\n\s*/g,''):'点奶龙，拆开六封来信。\n点星星，送你一场雪。';
  let size=42,lines=[],step;
  do {ctx.font=size+'px '+font;lines=wrap(msg,540);step=Math.round(size*1.42);if(lines.length*step<=(sender?225:291)||size<=28)break;size--}while(size>0);
  lines.forEach((line,i)=>text(line,48,1910+size+i*step,ctx.font,'#162d50'));
  if(sender)text(sender,590,2190,'bold 33px '+font,'#954432','right');
  if(!p.msg)text('Merry Christmas',48,2179,'600 52px Script,serif','#ae6230');
  return c.toDataURL('image/png');
}

