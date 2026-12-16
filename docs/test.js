'use strict';
const boot=JSON.parse(document.getElementById('compact-config').textContent);
const original=document.getElementById('test-prompt')?.textContent.trim()||'';
const DATA={[boot.n]:{...boot.data,[boot.lang]:original}};
const $=selector=>document.querySelector(selector),main=$('#app'),sheet=$('#sheet');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sym={
 left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',
 close:'M6 6l12 12M6 18 18 6',check:'M4 12l5 5L20 6',
 doc:'M6 2h8l5 5v15H5V2z M14 2v6h5 M9 12h6m-6 4h6',
 copy:'M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z M15.5 4.5V4A1 1 0 0 0 14 3H5a2 2 0 0 0-2 2v9a1.5 1.5 0 0 0 1.5 1.5H5',
 hash:'M5 9h16M3 15h16M10 3 7 21M17 3l-3 18',
 pick:'M4 4h5v5H4zM15 4h5v5h-5zM4 15h5v5H4zM15 15h5v5h-5z'
};
const icon=k=>`<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="${sym[k]}"/></svg>`;
let lang=boot.lang,n=boot.n,serial=0,expanded=false,notice,savedHash='',lastTrigger,renderLater=Promise.resolve();
const T=(a,b)=>lang==='zh'?a:b;
function asHTML(text,mode){
 if(mode==='text')return '<pre class="plain-doc">'+esc(text)+'</pre>';
 let m=text;
 if(mode==='prompt')m=m.replace(/^([^\n]+)\n/,(_,title)=>'### '+title+'\n\n').replace(/\*\*([^*\n]+)\*\*(?=[\p{L}\p{N}])/gu,(_,b)=>'**'+b+'** ');
 if(mode==='article')m=m.replace(/^# [^\n]*\n/,'');
 const x=[];
 m=m.replace(/\$\$[\s\S]*?\$\$|\$[^$\n]+?\$|\\\[[\s\S]*?\\\]|\\\([^\n]*?\\\)/g,str=>{const i=x.length;x.push(str);return 'XDISKMATHBG'+i+'XDISKMATHEN'});
 const parsed=marked.parse(m,{gfm:true,breaks:false}).replace(/XDISKMATHBG(\d+)XDISKMATHEN/g,(_,i)=>esc(x[+i]));
 return DOMPurify.sanitize(parsed,{USE_PROFILES:{html:true},FORBID_TAGS:['style','input','textarea','form','button','select','option','img','video','audio','object','iframe','base'],FORBID_ATTR:['style','id','name','srcset'],ALLOW_DATA_ATTR:false});
}

const fmt=(x,p=3)=>Number(x).toLocaleString('en-US',{maximumFractionDigits:p});
// Inputs and archived records remain in seconds. Round only for presentation.
const sec=value=>{
 const n=Number(value);
 if(value==null||value===''||!Number.isFinite(n)||n<0)return '—';
 if(n<60)return fmt(n,n>59.999?6:3)+T(' 秒',' s');
 if(n<3600){
   const mins=n/60;
   return fmt(mins,mins>=59.995?5:2)+T(' 分钟',' min');
 }
 const ticks=Math.round(n*1000);
 const h=Math.floor(ticks/3600000),m=Math.floor(ticks/60000)%60,s=(ticks%60000)/1000;
 return [h+T(' 小时',' h'),m?m+T(' 分',' min'):'',s?fmt(s)+T(' 秒',' s'):''].filter(Boolean).join(' ');
};
const duration=h=>sec(h*3600);

const scoreText=r=>r.score>0?fmt(r.score):r.scoreText||(r.result==='incorrect'?T('0（错误）','0 (Incorrect)'):T('0（未完成）','0 (Incomplete)'));
const title=()=>T('单位圆盘最优覆盖','Optimal disk covering');
const resultLabel=r=>r.stage==='full'&&r.evidence==='self_replay'?T('双项 · 自报待核','Both · Pending review'):({cover_only:T('仅覆盖 · 自报待核','Cover only · Pending review'),accepted_completion:T('已验收','Accepted'),reported_completion:T('已完成 · 自报','Reported complete'),incorrect:T('提交错误','Incorrect'),failed_12h:T('未完成','Incomplete'),program:T('程序运行完成','Run completed')})[r.result];
function announce(text){
 clearTimeout(notice);const o=$('#toast');o.textContent=text;o.classList.add('on');notice=setTimeout(()=>o.classList.remove('on'),1950)
}
function picker(){
 const display=T('选择题号','Select problem');
 return `<select title="${display}" aria-label="${display}" data-switch="1">${boot.numbers.map(i=>`<option value="${i}" ${+i===n?'selected':''}>n = ${i}</option>`).join('')}</select>`
}
function reportPath(r){return 'record-'+r.id+(lang==='zh'?'.zh':'')+'.html?lang='+lang}
function identity(r){
 if(r.result==='program'||r.model.includes('/'))return r.model;
 const name=r.model.toLowerCase().replace(/^deepseek v4 pro$/,'deepseek-v4-pro');
 const registered=r.id==='n13-sol-48h-20261016'||r.id==='n15-sol-24h-20261024'?'max':r.effort.toLowerCase();
 return name+'/'+registered
}
function model(r){
 const alg=r.result==='program',wrong=r.result==='incorrect';
 const score=scoreText(r);
 return `<a href="${esc(reportPath(r))}" class="model${alg?' alg':''}" data-row="${esc(r.id)}" aria-haspopup="dialog" aria-label="${esc(identity(r))} · ${score} · ${T('查看详情','Details')}">
 <span class="identity"><span class="title">${alg?T('最佳专门算法','Best specialized algorithm'):esc(identity(r))}</span>
 <span class="meta">${alg?esc(r.model):esc(r.date)+(r.stage==='cover'?T(' · 仅覆盖',' · Cover only'):'')+(r.runTime?' · '+duration(r.runTime.hours):'')}</span></span>
 <span class="score ${r.score>0?'':'failed '+(wrong?'wrong':'late')}"><span class="outcome">${score}</span>${icon('right')}</span></a>`
}
function hashBlock(p){
 const lbl=T('复制参考哈希','Copy reference hash');
 return `<section class="paper hash" aria-labelledby="hashhead">
 <div class="line"><h2 id="hashhead">${icon('hash')}${T('参考哈希','Reference hash')} <span class="subtle">SHA-256</span></h2>
 ${p.hash?`<button data-copy="hash" class="iconbutton" aria-label="${lbl}" title="${lbl}">${icon('copy')}</button>`:''}</div>
 ${p.hash?`<code class="digest" id="reference-hash" dir="ltr"><span>${p.hash.slice(0,32)}</span><span>${p.hash.slice(32)}</span></code>`:`<div class="void" id="reference-hash">${T('暂未公布','Not published yet')}</div>`}
 ${p.hash?`<form id="hash-form" class="hash-form"><div class="hashline"><input name="hash" type="text" id="hash-input" aria-label="${T('要核对的 SHA-256','SHA-256 to check')}" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="${T('粘贴你的哈希值','Paste your SHA-256')}" value="${esc(savedHash)}"><button type="submit">${T('核对','Check')}</button></div><div id="hash-result" role="status"></div></form>`:''}</section>`
}
function promptButton(){return icon('copy')+T('复制完整 Prompt','Copy full prompt')}
function setExpanded(value){
 expanded=value;
 const frame=$('.prompt-view'),btn=$('.expand');
 if(!frame||!btn)return;
 frame.classList.toggle('open',expanded);
 btn.setAttribute('aria-expanded',String(value));
 btn.innerHTML=(expanded?T('收起题面','Collapse prompt'):T('展开完整题面','Show full prompt'))+icon('down');
}
function render(){
 const current=++serial,p=DATA[n],items=p.models;
 document.documentElement.lang=lang==='zh'?'zh-CN':'en';
 $('#brand').textContent=T('AI 圆盘测试','AI Disk Benchmark');
 document.title='n = '+n+' · '+title();
 document.querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.l===lang)));
 const text=p[lang];
 let question=text.replace(/^[^\n]+\n+/,'').replace(/\*\*([^*\n]+)\*\*(?=[\p{L}\p{N}])/gu,(_,heading)=>'**'+heading+'** ');
 if(matchMedia('(max-width: 610px)').matches){
   question=question.replace(/\$\$\s*(D=[\s\S]*?)\\qquad\s*(R_D[\s\S]*?)\s*\$\$/,(_,d,r)=>
     '$$\n\\begin{gathered}\n'+d.trim()+'\\\\[.45em]\n'+r.trim()+'\n\\end{gathered}\n$$');
 }
 main.innerHTML=`<div class="titlebar"><div class="name"><div class="labnum"><i>n</i> = ${n}${icon('down')}${picker()}</div><span class="vertical"></span><h1>${title()}</h1>${p.limit?'<span class="limit">'+esc(p.limit)+'</span>':''}</div>
 <nav class="pager" aria-label="${T('题号','Problems')}"><button class="step" data-step="-1" ${n<=boot.numbers[0]?'disabled':''} aria-label="${T('上一题','Previous problem')}">${icon('left')}</button>
 <label class="choose">${icon('pick')}${T('选择题号','Select problem')}${icon('down')}${picker()}</label><button class="step" data-step="1" ${n>=boot.numbers[boot.numbers.length-1]?'disabled':''} aria-label="${T('下一题','Next problem')}">${icon('right')}</button></nav></div>
 <div class="columns">
 <section class="paper prompt" aria-labelledby="prompt-title"><div class="toolbar"><h2 id="prompt-title">${icon('doc')}${T('测试 Prompt','Test prompt')}</h2><button class="button" id="copy-prompt" data-copy="prompt">${promptButton()}</button></div>
  <div class="prompt-view"><article class="prose" id="prompt-markdown" aria-label="${esc(text.split('\n')[0])}">${asHTML(question,'normal')}</article></div>
  <button class="expand" aria-controls="prompt-markdown"></button></section>
 <div class="rail"><section class="paper board"><div class="toolbar"><h2>${T('测试成绩','Test scores')} <span class="count">${items.length}</span></h2>${items.length?`<span class="subtle">${T('点击查看详情','Select a run for details')}</span>`:''}</div>
 ${items.length?items.map(model).join(''):`<p class="none">${T('暂无模型测试记录','No model runs recorded')}</p>`}
 ${p.algorithm?model(p.algorithm):''}</section>${hashBlock(p)}</div></div>`;
 const spot=$('#prompt-markdown');
 setExpanded(expanded);
 renderLater=renderLater.catch(()=>{}).then(async()=>{
    if(!spot.isConnected||current!==serial)return;
    await MathJax.startup.promise;if(!spot.isConnected)return;
    await MathJax.typesetPromise([spot]);spot.dataset.rendered='true';
 }).catch(()=>{if(spot.isConnected){spot.textContent=question;spot.dataset.rendered='plain'}});
 window.previewReady=renderLater
}
function field(label,value){return `<div class="fact"><dt>${label}</dt><dd>${value}</dd></div>`}
function timeRow(label,x){
 const missing=T('未记录','Not recorded');
 let state=x.correct===true?T('已验收','Accepted'):x.correct===false?T('错误','Incorrect'):
  x.status==='candidate'?T('仅候选','Candidate'):x.status==='partial'?T('未完成','Partial'):
  x.status==='missing'?T('未求出','Not found'):x.status==='delivered'?(x.review==='claimed'?T('未证实','Unverified'):T('自报完成','Reported')):T('待核验','Pending');
 const cls=x.correct===false?'bad':x.status!=='delivered'||x.review==='claimed'?'partial':'';
 const duration=x.correct===false||x.status!=='delivered'?'—':x.at!=null?sec(x.at):x.span?sec(x.span[1]):missing;
 return `<div class="stepdata"><span>${label}</span><em class="${cls}">${state}</em><span>${duration}</span></div>`
}
function aboutResult(r){
 const timed=r.cover.span||r.poly.span;
 return `<div class="steps"><div class="stephead"><span>${T('测试项目','Milestone')}</span><span>${T('结果','Status')}</span><span>${timed?T('用时','Time'):T('完成用时','Time to result')}</span></div>
 ${timeRow(T('最优覆盖','Optimal cover'),r.cover)}${timeRow(T('最小多项式','Minimal polynomial'),r.poly)}
 </div>`
}
function algorithmDetail(r){
 const dur=s=>s==null?T('未单列','Not isolated'):sec(s);
 return `<dl class="facts">${field(T('总耗时','Total time'),sec(r.elapsed))}${field(T('覆盖阶段','Cover stage'),dur(r.radiusStage))}${field(T('多项式阶段','Polynomial stage'),dur(r.polyStage))}${field(T('逻辑核心','Logical cores'),r.cores)}</dl>`
}
function testDetail(r){
 const context=r.ctx==null?T('未记录','Not recorded'):(r.exact?fmt(r.ctx)+' tokens':esc(r.ctx)+` <small>${T('用户确认','User-confirmed')}</small>`);
 const tokenType=r.usage==null?'':({estimated:T('整场','Full run'),test_delta:T('整场','Full run'),thread_snapshot:T('线程累计','Thread total'),response_sum:T('响应汇总','Response sum'),event_counter:T('事件累计','Event total')})[r.meter];
 const fail=r.score===0;
 const clock=r.runTime;
 const actual=clock?.activeSeconds;
 const timing=clock?field(T('原测试时限','Original time limit'),duration(clock.hours))+
   field(T('实际累计运行','Active runtime'),actual==null?'—':(actual>clock.hours*3600?'<small>'+T('含超限','incl. overrun')+'</small> ':'')+sec(actual)):'';
 const closing=r.goalClosing?field(T('Goal 收尾（含超限）','Goal at close (incl. overrun)'),sec(r.goalClosing)):'';
 const basis=r.score>0?field(T('距首测整周','Whole weeks'),String(r.weeks)):'';
 const elapsed=r.stage==='cover'&&!r.proxy?field(T('总耗时（按时限计）','Time (budget)'),sec(r.elapsed)):r.proxy?field(T('计分用时（按时限）','Time scored (budget)'),sec(r.scoredSeconds)):fail?field(T('失败分析用时','Failure analysis time'),sec(r.elapsed)):field(T('总耗时','Total time'),sec(r.elapsed));
 return `<dl class="facts">${field(T('推理强度 / 模式','Reasoning effort / mode'),esc(identity(r).split('/').at(-1)))}${field(T('上下文窗口','Context window'),context)}</dl>${aboutResult(r)}
 <dl class="facts">${timing}${closing}${elapsed}${r.proxy&&clock?field(T('原双项失败分析用时','Original failure analysis time'),sec(43200)):''}${basis}${field('Token'+T(' 用量',' usage'),`<small>${tokenType}</small> ${r.usage==null?T('未记录','Not recorded'):fmt(r.usage)+(r.meter==='estimated'?'<button type="button" class="usage-note" aria-expanded="false" aria-label="'+T('含估算','Includes estimates')+'" style="position:relative;cursor:help;min-width:18px;border:0;padding:3px 4px;background:none;color:inherit;vertical-align:super;font-size:.8em">*</button><small class="usage-meaning" style="display:none" hidden>'+T('含估算','Includes estimates')+'</small>':'')}`)}</dl>`
}
function closeBtn(){
 if(boot.direct)return '<a class="return" href="'+boot.problem+'?lang='+lang+'">'+icon('left')+T('返回题目','Back to problem')+'</a>';
 return `<button class="iconbutton" aria-label="${T('关闭','Close')}" data-close>${icon('close')}</button>`}
function showSheet(body){
 if(boot.direct && !body.includes('textarea')){main.innerHTML='<section class="paper detailOnly">'+body+'</section>';return}
 sheet.innerHTML=body;
 if(!sheet.open){document.body.classList.add('modal');sheet.showModal()}
 sheet.scrollTop=0;sheet.querySelector('[data-close]')?.focus({preventScroll:true})
}
function storageLabel(raw){
 const m=typeof raw==='string'&&/^(SSD|HDD) ([1-9][0-9]{0,5}(?:\.[0-9]{1,3})? (?:GB|TB))$/.exec(raw);
 if(!m||m[0]!==raw)return '—';
 return (m[1]==='SSD'?'SSD':T('机械硬盘','HDD'))+' '+m[2]
}
function openResult(id){
 const p=DATA[n];const r=p.algorithm?.id===id?p.algorithm:p.models.find(x=>x.id===id);if(!r)return;
 const alg=r.result==='program',warn=r.score===0,status=r.result==='incorrect'?'fail':warn?'transit':'';
 const label=alg?T('专门算法','Specialized algorithm'):T('测试详情','Run details');
 showSheet(`<div class="sheethead"><span>n = ${n} <span class="subtle"> / </span> ${label}</span>${closeBtn()}</div>
 <div class="datawrap"><div class="model-title"><h2 id="sheet-title">${esc(identity(r))}</h2><span class="score${warn?' failed':''}">${warn?esc(scoreText(r)):fmt(r.score)+'<small>'+T('分','pts')+'</small>'}</span></div>
 <div class="kit"><span class="meta">${r.date} · UTC</span>${warn?'':'<span class="badge '+status+'"><i></i>'+resultLabel(r)+'</span>'}</div>
 ${alg?algorithmDetail(r):testDetail(r)}
 <dl class="facts hw">${field('CPU',esc(r.hw.cpu||'—'))}${field(T('内存','Memory'),esc(r.hw.ram||'—'))}${field(T('硬盘','Storage'),esc(storageLabel(r.hw.disk)))}</dl></div>`)
}
async function copyValue(action,btn){
 const v=action==='hash'?DATA[n].hash:DATA[n][lang];let ok=false;
 if(!v)return;
 if(navigator.clipboard){try{await navigator.clipboard.writeText(v);ok=true}catch{}}
 if(!ok){
   const a=document.createElement('textarea');a.style.cssText='position:fixed;top:-999px;left:0';a.value=v;document.body.append(a);a.select();
   try{ok=document.execCommand('copy')}catch{}a.remove();btn.focus({preventScroll:true})
 }
 if(ok){
   const currently=serial;btn.classList.add('copied');btn.innerHTML=icon('check')+(action==='prompt'?T('已复制全文','Full prompt copied'):'');
   announce(action==='hash'?T('参考哈希已复制','Reference hash copied'):T('已复制完整题目','Full prompt copied'));
   clearTimeout(btn.restore);
   btn.restore=setTimeout(()=>{if(currently===serial){btn.classList.remove('copied');btn.innerHTML=action==='hash'?icon('copy'):promptButton()}},1600)
 }else{
   showSheet(`<div class="sheethead"><span id="sheet-title">${T('已选中全文，可手动复制','Text selected. Copy manually.')}</span>${closeBtn()}</div><div class="manual"><textarea readonly>${esc(v)}</textarea></div>`);
   sheet.querySelector('textarea').select()
 }
}
function updateRoute(lng,number,row){
 if(row){
    history.pushState({selected:row},'','#run/'+row);
    openResult(row);return
 }
 if(boot.numbers.includes(number))location.assign('n'+number+(lng==='zh'?'.zh':'')+'.html?lang='+lng)
}
function readRoute(){
 if(boot.direct){openResult(boot.direct);return}
 const requested=location.hash.startsWith('#run/')?location.hash.slice(5):'';
 if(requested&&(DATA[n].models.some(r=>r.id===requested)||DATA[n].algorithm?.id===requested)){
    openResult(requested);return
 }
 if(sheet.open)sheet.close()
}
document.addEventListener('change',e=>{if(e.target.matches('[data-switch]'))updateRoute(lang,Number(e.target.value))});
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a[data-row]');if(!b)return;
 if(b.dataset.row){if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault()}
 if(b.hasAttribute('data-close')){sheet.close();return}
 if(b.dataset.l){updateRoute(b.dataset.l,n);return}
 if(b.dataset.step){updateRoute(lang,n+Number(b.dataset.step));return}
 if(b.dataset.copy){copyValue(b.dataset.copy,b);return}
 if(b.dataset.row){lastTrigger=b;updateRoute(lang,n,b.dataset.row);return}
 if(b.classList.contains('expand')){setExpanded(!expanded);if(!expanded)$('.prompt').scrollIntoView({block:'start'})}
});
sheet.addEventListener('close',()=>{
 document.body.classList.remove('modal');if(location.hash.startsWith('#run/'))history.replaceState(null,'',location.pathname+location.search);
 if(lastTrigger?.isConnected)lastTrigger.focus({preventScroll:true});lastTrigger=null
});
sheet.addEventListener('click',e=>{if(e.target===sheet){const b=sheet.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)sheet.close()}});
document.addEventListener('submit',e=>{
 if(e.target.id!=='hash-form')return;e.preventDefault();
 const key=$('#hash-input').value.trim().toLowerCase(),result=$('#hash-result'),valid=/^[0-9a-f]{64}$/.test(key);
 const ok=key===DATA[n].hash;
 result.className=ok?'ok':'';
 result.textContent=ok?T('指纹匹配。证明需单独核验。','Fingerprint matches. Verify the proof separately.'):valid?T('指纹不匹配，请检查输入。','Fingerprint does not match.'):T('请填写 64 位十六进制字符。','Enter 64 hexadecimal characters.')
});
document.addEventListener('input',e=>{if(e.target.id==='hash-input'){savedHash=e.target.value;$('#hash-result').textContent=''}});
matchMedia('(max-width: 610px)').addEventListener('change',()=>{if(!boot.direct)render()});
if(!boot.direct)render();
addEventListener('hashchange',readRoute);readRoute();

if(!boot.direct){
 const args=new URL(location.href).searchParams;
 const category=args.get('gallery'),num=Number(args.get('gp'));
 if(['optimal','solved','unconfirmed'].includes(category)&&Number.isInteger(num)&&num>=1&&num<=Math.ceil(boot.numbers.length/12)){
  const back=new URL('index'+(num===1?'':'-page-'+num)+(boot.lang==='zh'?'.zh':'')+'.html',location.href);
  back.searchParams.set('lang',boot.lang);back.searchParams.set('view',category);
  back.searchParams.set('focus',String(boot.n));
  document.querySelector('a.brand').href=back.href;
  for(const link of document.querySelectorAll('a[data-language]')){
    const target=new URL(link.href);
    target.searchParams.set('gallery',category);target.searchParams.set('gp',String(num));link.href=target.href;
  }
 }
}

document.addEventListener('click',event=>{
  const trigger=event.target.closest('.usage-note');
  if(trigger){
    const open=trigger.getAttribute('aria-expanded')!=='true';
    trigger.setAttribute('aria-expanded',String(open));
    trigger.nextElementSibling.hidden=!open;
    trigger.nextElementSibling.style.display=open?'inline':'none';
  }
});
document.addEventListener('mouseover',event=>{
  if(event.target.matches('.usage-note'))event.target.title=event.target.getAttribute('aria-label');
});
