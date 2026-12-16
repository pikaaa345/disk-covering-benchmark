'use strict';
const $=s=>document.querySelector(s),main=$('#main'),root=$('#cards');
const model=JSON.parse($('#gallery-config').textContent),stub=$('.problem-link').cloneNode(true);
const en=model.lang==='en',suffix=en?'':'.zh';
const tr=(zh,english)=>en?english:zh;
const mini=(v)=>Math.min(Math.max(1,v),Math.ceil(model.rows.length/model.per));
const pick=value=>Object.hasOwn(model.labels,value)?value:'all';
const urlHere=new URL(location.href);
const basePage=number=>'index'+(number===1?'':'-page-'+number)+suffix+'.html';
let category='all',shownPage=model.page,blind=false;
try{blind=localStorage.getItem('diskcover-hide-diagrams')==='yes'}catch{}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const motion=new Map();
let motionHandle=0,lastFrame=0,front=null;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// Cache the untransformed grid measurements once per card. Re-read only when the grid changes size.
function cardRoom(card){
 const b=card.getBoundingClientRect(),grid=getComputedStyle(root),face=getComputedStyle(card.firstElementChild);
 const xGap=parseFloat(grid.columnGap),yGap=parseFloat(grid.rowGap);
 const px=Math.min(parseFloat(face.paddingLeft),parseFloat(face.paddingRight)-4);
 const py=Math.min(parseFloat(face.paddingTop),parseFloat(face.paddingBottom));
 const side=Math.max(2,(xGap+px-5)/2);
 const firstRow=card.offsetTop===root.firstElementChild.offsetTop;
 const above=firstRow?parseFloat(getComputedStyle($('.gtoolbar')).marginBottom)-2:yGap+py-6;
 return {w:b.width,h:b.height,side,above:Math.max(8,above)}
}
// The face rotates about (50%,66%). Project its four corners, including perspective.
// Bound the face before paint so that a departing card cannot hide the next card's lettering.
function fitFace(room,rx,ry,rz,scale,dx,dy){
 const radians=Math.PI/180;
 const cx=Math.cos(rx*radians),sx=Math.sin(rx*radians),cy=Math.cos(ry*radians),sy=Math.sin(ry*radians),cz=Math.cos(rz*radians),sz=Math.sin(rz*radians);
 const half=room.w/2,up=room.h*.66,down=room.h-up;
 const left=-half-room.side,right=half+room.side,top=-up-room.above,bottom=down+1;
 let xl=Infinity,xr=-Infinity,yt=Infinity,yb=-Infinity;
 for(const x of [-half,half])for(const y of [-up,down]){
  const u=x*cz-y*sz,v=x*sz+y*cz;
  const X=u*cy,Y=v*cx+u*sy*sx,Z=(v*sx-u*sy*cx)/860;
  xl=Math.min(xl,X+left*Z);xr=Math.max(xr,X+right*Z);
  yt=Math.min(yt,Y+top*Z);yb=Math.max(yb,Y+bottom*Z);
 }
 const reserve=Math.min(room.above*.60,Math.max(0,-dy)*.74);
 const size=Math.min(scale,(right-left)/(xr-xl),(bottom-top)/(yb-yt),Math.max(1,(-top-reserve)/-yt));
 return {x:clamp(dx,left-size*xl,right-size*xr),y:clamp(dy,top-size*yt,bottom-size*yb),size}
}
const gridObserver=new ResizeObserver(()=>{
 for(const item of motion.values())item.room=cardRoom(item.card);
 if(motion.size)wakeFrames()
});
gridObserver.observe(root);
function trackElement(card){
 if(motion.has(card))return motion.get(card);
 const state={card,room:cardRoom(card),life:0,velocity:0,x:0,y:0,tx:0,ty:0,s:0,sv:0,ts:0,target:0,mode:'mouse',start:-10000,edge:0};
 card.classList.add('moving');motion.set(card,state);return state;
}
function followPoint(e){
 if(!front||!e||reduced.matches||!e.isPrimary)return;
 const info=motion.get(front);
 if(!info)return;
 const box=front.getBoundingClientRect();
 info.tx=clamp((e.clientX-box.left)/box.width*2-1,-1,1);
 info.ty=clamp((e.clientY-box.top)/box.height*2-1,-1,1);
 wakeFrames()
}
function settle(state){
 const c=state.card;
 c.classList.remove('moving','near');c.removeAttribute('style');motion.delete(c);
}
function deckChoose(card,e=null,kind='mouse'){
 if(front===card&&(!card||motion.get(card)?.mode===kind)){followPoint(e);return}
 front=card;
 for(const item of motion.values()){
  if(item.target>0&&item.mode==='mouse'&&(item.start===null||(lastFrame>=item.start&&lastFrame-item.start<195))){
   if(item.start===null)item.start=performance.now();item.flick=Math.max(item.start,lastFrame);
   item.flashFrom=clamp((lastFrame-item.start-40)/680,0,1);
   if(item.life<.65)item.velocity=Math.max(5.4,item.velocity);
  }
  item.target=0;item.ts=0;item.tx=0;item.ty=0}
 if(reduced.matches){for(const item of motion.values())settle(item);return}
 if(card){
  const state=trackElement(card),mobileTap=kind==='touch',box=card.getBoundingClientRect(),edge=$('#shell').getBoundingClientRect();
  card.classList.remove('near');state.mode=kind;state.target=mobileTap?.72:1;state.start=null;state.flick=-1000;
  state.edge=clamp(25-(box.left-edge.left),0,14)-clamp(25-(edge.right-box.right),0,14);
  state.up=mobileTap?11:clamp(box.height*.094,19,29);
  state.grow=mobileTap?.076:.128;
  if(kind==='keys'){state.tx=0;state.ty=-.21}
  else followPoint(e);
  for(const [neighbor,direction] of [[card.previousElementSibling,-1],[card.nextElementSibling,1]]){
   if(!neighbor||!neighbor.matches('.tile')||Math.abs(neighbor.offsetTop-card.offsetTop)>4)continue;
   const s=trackElement(neighbor);s.ts=direction*(mobileTap?.46:1);neighbor.classList.add('near');
  }
 }
 wakeFrames()
}
function wakeFrames(){if(!motionHandle)motionHandle=requestAnimationFrame(drawDeck)}
function drawDeck(ms){
 let dt=lastFrame?clamp((ms-lastFrame)/1000,.001,.042):1/60;
 lastFrame=ms;motionHandle=0;let active=false;
 for(const s of motion.values()){
  if(!s.card.isConnected){settle(s);continue}
  const entry=s.target>0,touchMode=s.mode==='touch';
  const fast=!entry&&typeof s.flick==="number"&&ms-s.flick<360;
  const k=entry?(touchMode?760:555):fast?179:275,friction=entry?(touchMode?48:32):fast?21:27;
  if(s.start===null)s.start=ms;
  const elapsed=(ms-s.start)/1000;
  if(entry&&touchMode&&s.life<.12)s.life=.22;
  const parts=Math.ceil(dt*150),t=dt/parts;
  for(let j=0;j<parts;j++){
    s.velocity+=((s.target-s.life)*k-s.velocity*friction)*t;s.life+=s.velocity*t;
    s.sv+=((s.ts-s.s)*270-s.sv*28)*t;s.s+=s.sv*t;
  }
  const smooth=1-Math.exp(-dt*13);
  s.x+=(s.tx-s.x)*smooth;s.y+=(s.ty-s.y)*smooth;
  const a=Math.max(0,s.life),f=clamp(a,0,1),adj=Math.abs(s.s);
  const sparkle=fast?Math.min(1,s.flashFrom+(ms-s.flick)/184):clamp((elapsed-.04)/.68,0,1);
  const pending=entry&&sparkle<1;
  const lean=(s.x*1.8+Math.sin(clamp(elapsed/.53,0,1)*Math.PI)*-1.7)*f;
  const xangle=(-s.y*8.9+1.4)*f,yangle=s.x*10*f;
  const roll=lean+s.s*.74;
  const pose=fitFace(s.room,xangle,yangle,roll,1+(s.grow||0)*a-adj*.023,s.s*5+s.edge*a,-(s.up||0)*a+adj*1.65);
  const face=s.card.style;
  const fixed=(v)=>v.toFixed(4);
  const vars={'--rise':fixed(f),'--dx':fixed(pose.x)+'px','--up':fixed(pose.y)+'px','--offset':fixed(-s.x*f*7)+'px','--magnify':fixed(pose.size),'--rotX':fixed(xangle)+'deg','--rotY':fixed(yangle)+'deg','--lean':fixed(roll)+'deg','--px':fixed(50+s.x*54)+'%','--py':fixed(50+s.y*54)+'%','--shimmer':fixed(-28+sparkle*158)+'%','--veil':pending?'1':fast&&sparkle<1?fixed(.56*f):'0'};
  for(const [key,v] of Object.entries(vars))if(face.getPropertyValue(key)!==v)face.setProperty(key,v);
  if(!entry&&!s.ts&&a<.001&&Math.abs(s.velocity)<.02&&adj<.001&&Math.abs(s.sv)<.02){settle(s);continue}
  if(pending||Math.abs(s.target-s.life)>.0006||Math.abs(s.velocity)>.014||Math.abs(s.ts-s.s)>.0006||Math.abs(s.sv)>.014||Math.abs(s.tx-s.x)>.001||Math.abs(s.ty-s.y)>.001)active=true;
 }
 if(active)wakeFrames();else lastFrame=0
}
reduced.addEventListener?.('change',()=>{if(reduced.matches){for(const s of motion.values())settle(s);front=null}});
main.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')followPoint(e)},{passive:true});
main.addEventListener('focusin',e=>{const c=e.target.closest('.tile');if(c&&c.matches(':focus-visible'))deckChoose(c,null,'keys')});
main.addEventListener('focusout',e=>{const c=e.target.closest('.tile');if(c===front&&!overTile)deckChoose(null)});
let touch=null,touchRelease=null,overTile=null,navDelay=null;
function unhover(){overTile?.classList.remove('hovered');overTile=null;deckChoose(null)}
function clearTouch(){
 if(touch)touch.card.classList.remove('pressed');
 if(touchRelease)touchRelease.card.classList.remove('pressed');
 if(!overTile&&front)deckChoose(null);touch=touchRelease=null;
}
function clearPick(){unhover();clearTouch();clearTimeout(navDelay);navDelay=null}
main.addEventListener('pointerover',e=>{
 if(e.pointerType==='touch')return;
 const el=e.target.closest('.tile');
 if(!el||el===overTile)return;
 unhover();el.classList.add('hovered');overTile=el;deckChoose(el,e);
});
main.addEventListener('pointerout',e=>{
 if(e.pointerType!=='touch'&&overTile&&!overTile.contains(e.relatedTarget))unhover();
});
document.addEventListener('pointerdown',e=>{
 clearTouch();clearTimeout(navDelay);
 if(e.pointerType==='touch')unhover();
 const el=e.target.closest('.tile');
 if(!el||e.button!==0||!e.isPrimary)return;
 touch={card:el,x:e.clientX,y:e.clientY,id:e.pointerId,kind:e.pointerType};
 el.classList.remove('returning');el.classList.add('pressed');if(e.pointerType==='touch')deckChoose(el,e,'touch')
},{passive:true});
document.addEventListener('pointermove',e=>{
 if(!touch||e.pointerId!==touch.id)return;
 if(touch.kind==='touch'?Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>9:!touch.card.contains(e.target))clearTouch();
},{passive:true});
document.addEventListener('pointercancel',clearPick,{passive:true});
document.addEventListener('pointerup',e=>{
 if(!touch||touch.id!==e.pointerId)return;
 if(touch.kind!=='touch'){clearTouch();return}
 const lift=touch;touchRelease=lift;touch=null;
 setTimeout(()=>{if(touchRelease===lift)clearTouch()},225);
},{passive:true});
main.addEventListener('click',e=>{
 const el=e.target.closest('.tile');
 if(!el||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||e.button!==0)return;
 const route=el.getAttribute('href');
 try{history.replaceState({...(history.state||{}),card:route,sy:window.scrollY},'')}catch{}
 if(touchRelease?.card===el&&e.detail!==0){
  e.preventDefault();clearTimeout(navDelay);
  navDelay=setTimeout(()=>{if(touchRelease?.card===el){clearTouch();location.assign(route)}},105);
 }
});
window.addEventListener('scroll',()=>{if(touch||touchRelease)clearPick()},{passive:true});
window.addEventListener('blur',clearPick);
document.addEventListener('visibilitychange',clearPick);
document.addEventListener('keydown',e=>{if(e.key==='Tab')unhover()});

function linkFor(number,filter){
 const url=new URL(basePage(number),location.href);
 url.searchParams.set('lang',model.lang);
 if(filter!=='all')url.searchParams.set('view',filter);
 return url.href
}
function numberLink(page,title,direction,active){
 const el=document.createElement(active?'span':'a');
 if(active){el.setAttribute('aria-current','page');el.className='pagination-current'}
 else el.href=linkFor(page,category);
 if(direction)el.rel=direction;
 el.textContent=title;return el
}
function markCard(el,info){
 el.className='problem-link tile x'+({unconfirmed:0,optimal:1,solved:2})[info.key];
 el.dataset.number=info.n;el.dataset.state=info.key;
 const url=new URL(info.url,location.href);url.searchParams.set('lang',model.lang);
 if(category!=='all'){
  url.searchParams.set('gallery',category);
  url.searchParams.set('gp',String(shownPage));
 }
 el.href=url.href;
 el.querySelector('.math-n strong').textContent=String(info.n);
 el.querySelector('.word').textContent=model.labels[info.key];
 const img=el.querySelector('img');
 if(img.getAttribute('src')!==info.image)img.setAttribute('src',info.image);
 img.alt=info.alt;
 el.setAttribute('aria-label','n = '+info.n+' · '+model.labels[info.key]+(blind?'':' · '+info.alt));
 return el
}
function setBlind(v,save=false){
 blind=!!v;document.body.classList.toggle('blind',blind);
 if(save){try{localStorage.setItem('diskcover-hide-diagrams',blind?'yes':'no')}catch{}}
 $('#hide').setAttribute('aria-pressed',String(blind));
 $('#hide span').textContent=blind?tr('显示示意图','Show diagrams'):tr('隐藏示意图','Hide diagrams');
 for(const el of root.children){const item=model.rows.find(e=>e.n===Number(el.dataset.number));
   if(item)el.setAttribute('aria-label','n = '+item.n+' · '+model.labels[item.key]+(blind?'':' · '+item.alt))}
}
function renderView(value,num,keepURL=false){
 clearPick();
 for(const state of motion.values())settle(state);
 category=pick(value);const list=model.rows.filter(r=>category==='all'||r.key===category);
 if(!list.length)return renderView('all',1,keepURL);
 const max=Math.ceil(list.length/model.per);
 shownPage=Math.min(max,mini(num));
 const visible=list.slice((shownPage-1)*model.per,shownPage*model.per);
 const nav=document.createElement('nav');
 nav.className='catalog-pagination';nav.setAttribute('aria-label',tr('题目分页','Page navigation'));
 if(shownPage>1)nav.append(numberLink(shownPage-1,tr('上一页','Previous'),'prev'));
 for(let i=1;i<=max;i++)nav.append(numberLink(i,String(i),null,i===shownPage));
 if(shownPage<max)nav.append(numberLink(shownPage+1,tr('下一页','Next'),'next'));
 $('#pages').replaceChildren(nav);
 $('#range').textContent=category==='all'?(shownPage+' / '+max+'  ·  n = '+visible[0].n+'–'+visible.at(-1).n):(shownPage+' / '+max+'  ·  '+list.length+tr(' 题',' problems'));
 for(const el of document.querySelectorAll('[data-filter]')){
   el.setAttribute('aria-pressed',String(el.dataset.filter===category))
 }
 if(!keepURL)history.pushState({view:category,page:shownPage},'',linkFor(shownPage,category));
 for(const a of document.querySelectorAll('a[data-language]')){
   const tag=a.dataset.language,target=new URL('index'+(shownPage===1?'':'-page-'+shownPage)+(tag==='zh'?'.zh':'')+'.html',location.href);
   target.searchParams.set('lang',tag);
   if(category!=='all')target.searchParams.set('view',category);
   a.href=target.href
 }
 const existing=[...root.children];
 root.replaceChildren(...visible.map(r=>markCard(existing.find(v=>Number(v.dataset.number)===r.n)||stub.cloneNode(true),r)));
 document.title=tr('单位圆盘覆盖测试','Unit Disk Covering Benchmark')+' · '+shownPage;
}
function initGallery(){
 const url=new URL(location.href);
 const pageMatch=url.pathname.match(/index-page-(\d+)(?:\.zh|\.en)?\.html$/);
 const num=pageMatch?+pageMatch[1]:1;
 renderView(pick(url.searchParams.get('view')),num,true);setBlind(blind);
 const restored=new URLSearchParams(location.search).get('focus');
 if(restored&&/^\d{1,3}$/.test(restored)){
   const target=root.querySelector('[data-number="'+restored+'"]');
   if(target){target.classList.add('returning');requestAnimationFrame(()=>target.scrollIntoView({block:'nearest',behavior:'instant'}));setTimeout(()=>target.classList.remove('returning'),850)}
 }
}
function menu(open){
 $('#gheader').classList.toggle('nav-open',open);
 $('#menu').setAttribute('aria-expanded',String(open))
}
$('#menu').addEventListener('click',()=>menu(!$('#gheader').classList.contains('nav-open')));
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-filter]');
 if(el&&el.dataset.filter!==category)renderView(el.dataset.filter,1);
 if(!e.target.closest('#gheader'))menu(false)
});
$('#hide').addEventListener('click',()=>setBlind(!blind,true));
const keybox=$('#key');
$('#legend').addEventListener('click',()=>{clearPick();document.body.classList.add('modal');keybox.showModal()});
$('#close').addEventListener('click',()=>keybox.close());
keybox.addEventListener('close',()=>document.body.classList.remove('modal'));
keybox.addEventListener('click',e=>{
 if(e.target===keybox){
  const b=keybox.getBoundingClientRect();
  if(e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY>b.bottom)keybox.close()
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
window.addEventListener('popstate',initGallery);
window.addEventListener('pageshow',e=>{if(e.persisted){clearPick();for(const item of motion.values())settle(item)}});
initGallery();
document.documentElement.dataset.ready='gallery';
