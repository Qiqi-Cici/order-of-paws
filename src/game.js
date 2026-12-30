(() => {
'use strict';
const byId=id=>document.getElementById(id), {clock,run,canHelp}=Workshop, {icon,svg,cat,toy,parcel}=Art;
const fullKey='paw-shift-v1';
const view = {mode:'plan',index:0,level:null,order:[],helper:null,plan:null,previous:null,elapsed:0,speed:1,tries:0,hinted:false};
let saved={best:Array(Shifts.length).fill(null),seals:Array(Shifts.length).fill(false),letters:[false,false],sound:false}, storageOK=true;
try {
  const data=JSON.parse(localStorage.getItem(fullKey)||'null');
  if(data&&Array.isArray(data.best) && data.best.length===Shifts.length){
    saved.best=data.best.map(n=>Number.isInteger(n) && n>=1 && n<=3 ? n : null);
    saved.sound=data.sound===true;
    if(Array.isArray(data.seals))saved.seals=saved.best.map((score,index)=>!!score&&data.seals[index]===true);
    if(saved.best[0]&&Array.isArray(data.letters))saved.letters=saved.letters.map((value,index)=>data.letters[index]===true);
  }
} catch {storageOK=false;}
const persist=()=>{try{localStorage.setItem(fullKey,JSON.stringify(saved))}catch{storageOK=false}};
const wins=()=>saved.best.filter(Boolean).length;
const stars=()=>saved.best.reduce((s,i)=>s+(i||0),0);
const reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const compact=()=>matchMedia('(max-width: 940px)').matches;
const narrow=()=>matchMedia('(max-width: 599px)').matches;
const num=n=>String(n).padStart(2,'0');
const front=name=>svg('0 0 100 92',cat(name));
const product=id=>svg('0 0 100 100',toy(id));
const records=()=>Showcase.summary(saved.best,saved.seals);
// 战报沿用订单卡里的动物图形，不加载外部素材。
const sticker=new Map();
for(const [name,markup] of [['boss',cat('yay')],...Object.keys(Workshop.toys).map(id=>[id,toy(id)])]){
  const img=new Image();
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 100 100">${markup}</svg>`);
  sticker.set(name,img);
}
const status=msg=>{byId('live').textContent=msg.replace(/([？！])。/g,'$1')};
const outfit=(id,txt,cls='',name='',data='')=>`<button type="button" class="${cls}" data-act="${id}" ${name?`aria-label="${name}" title="${name}"`:''} ${data}>${txt}</button>`;
const badge=n=>`<span class="trophy" aria-label="${n} 颗星">${[1,2,3].map(i=>`<span class="${i>n?'empty':''}">${icon('star',19)}</span>`).join('')}</span>`;
let animation, lastFrame=0,lastTick=-1,drag=null,audio=null,autoPaused=false;
function sounds(f=420,d=.06){
  if(!saved.sound)return;
  try{
    audio=audio||new(window.AudioContext||window.webkitAudioContext)();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    const tone=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime;
    tone.type='sine';tone.frequency.value=f;tone.frequency.exponentialRampToValueAtTime(f*1.24,t+d);
    gain.gain.setValueAtTime(.055,t);gain.gain.exponentialRampToValueAtTime(.0001,t+d);
    tone.connect(gain).connect(audio.destination);tone.start(t);tone.stop(t+d);
  } catch {saved.sound=false;updateTop()}
}
function updateTop(){
  byId('wins').textContent=`${wins()}/${Shifts.length}`;
  const name=saved.sound?'关闭音效':'开启音效', btn=byId('sound');
  btn.title=name;btn.setAttribute('aria-label',name);btn.setAttribute('aria-pressed',String(saved.sound));btn.innerHTML=icon(saved.sound?'sound':'mute',21);
}
function speak(msg,mood='smile'){
  if(byId('cat').dataset.mood!==mood){byId('cat').innerHTML=front(mood);byId('cat').dataset.mood=mood;}
  if(byId('message').innerHTML!==msg)byId('message').innerHTML=msg;
}
function emphasize(text){return text.replace(/(\d\d:\d\d|\d+ 分钟|\d+ 箱)/g,'<strong>$1</strong>')}
function story(){
  const {level:l,plan:p,pending}=view;
  if(pending){
    const {distance,steps}=pending;
    const progress=distance>1?`第 ${distance-steps.length+1}/${distance} 步`:'上轮提示';
    speak(progress+' · '+Coach.describeStep(steps[0])+'。'+(steps.length===1?'调整后再开工。':'先别开工，还有下一步。'));
    return;
  }
  speak(emphasize(Coach.preview(l,p)));
}
function cancelPlay(){cancelAnimationFrame(animation);lastTick=-1;autoPaused=false;}
function changeLevel(n){
  if(!Number.isInteger(n)||!Shifts[n])return;
  cancelPlay();
  const l=Shifts[n];
  Object.assign(view,{index:n,level:l,order:l.jobs.map(j=>j.id),helper:null,mode:'plan',elapsed:0,tries:0,previous:null,hinted:false,pending:null});
  byId('levelNo').textContent=`第 ${num(n+1)} 关`;
  byId('levelName').textContent=l.title;
  byId('bottomNote').innerHTML=icon('flag',15)+emphasize(l.rule);
  byId('app').dataset.orders=l.jobs.length;
  planScreen();
  if(scrollY>8)window.scrollTo({top:0,behavior:'instant'});
  status(`第 ${n+1} 关，${l.title}。${l.story}`);
}
function dispatch(){
  const summary=records();
  const shop=summary.windows[view.index];
  const street=summary.windows.map(item=>{
    const active=item.index===view.index;
    const label=item.name+(item.score?'已点亮':'待点亮')+(item.stamped?'，已盖章':'');
    return `<span class="shop ${item.score?'lit':''} ${active?'current':''}" style="--paint:${Workshop.toys[item.id].color}" title="${label}">
      ${product(item.id)}${item.stamped?icon('star',12):''}</span>`;
  }).join('');
  const caption=view.mode==='receipt'&&view.plan.passed?shop.name+'已点亮':shop.name+'的订单';
  byId('dispatch').innerHTML=outfit('total',`<span class="district"><b>玩具街 ${summary.lit}/6</b><small>${caption}</small></span><span class="windows">${street}</span>${icon('next',16)}`,'street','查看玩具街与下班报告');
  byId('app').dataset.mode=view.mode;
  byId('app').classList.toggle('cleared',view.mode==='receipt'&&view.plan.passed);
}
function chart(){
  const {plan:p, level:l, mode}=view, ready=mode==='plan';
  const max=Math.max(p.finish,...p.rows.map(x=>x.due),l.stop?.[1]||0);
  const gap=Math.max(20,Math.ceil(max/20)*5), end=gap*4;
  const ticks=Array.from({length:Math.round(end/gap)+1},(_,i)=>Math.round(i*gap));
  const grid=`<div class="gridlines">${ticks.slice(1,-1).map(n=>`<i style="left:${n*100/end}%"></i>`).join('')}</div>`;
  const segment=(start,finish,label,style='',attr='',col='#d3e1cf',info='')=>{
    const full=`${info||label}　${clock(start)} – ${clock(finish)}`;
    return `<div class="bar ${style}" style="left:${100*start/end}%;width:${100*(finish-start)/end}%;--job:${col}" title="${full}" aria-label="${full}" ${attr}>${label}</div>`;
  };
  updateChartNote();
  const lane=k=>{
    const label=k?'打包':'组装';
    const bars=p.rows.map(r=>{
      const a=k?r.packStart:r.start, b=k?r.end:r.built;
      const fraction=(b-a)/end;
      const short=fraction<(compact()?.205:.115), tiny=fraction<(compact()?.053:.03);
      const text=tiny?'':short?product(r.id):r.name;
      const tag=k&&(r.late&&mode==='receipt')?'bad':'';
      const delay=!k&&r.wait?segment(r.arrive-r.wait,r.arrive,compact()?'等':'等料','blocked','','','等零件到厂'):k&&r.gap?segment(r.earliest,r.earliest+r.gap,compact()?'':'等','blocked','','','剩余时间不足，等待检修结束'):'';
      const prep=!k && r.setup ? segment(r.arrive,r.start,compact()?'':'换','swap','','','换模') : '';
      const labelText=r.name+' '+label+((k&&p.helper===r.id)?'（已支援）':'');
      return delay+prep+segment(a,b,text,tag,`data-toy="${r.id}" data-start="${a}" data-finish="${b}"`,r.color,labelText);
    }).join('');
    return `<div class="lane"><span class="timelineLabel">${label}</span>${grid}${k&&l.stop?segment(...l.stop,compact()?'修':'检修','pause','','','停机检修'):''}${bars}</div>`;
  };
  byId('chartTitle').textContent=ready?'排产预览':mode==='receipt'?'本轮记录':'生产进度';
  byId('key').innerHTML=(l.change?'<span class="keyItem"><i class="swapKey"></i>换模</span>':'')+(l.stop?'<span class="keyItem"><i class="stopKey"></i>检修</span>':'')+`<span>${mode==='receipt'?'收工':'预计收工'} <b>${clock(p.finish)}</b></span>`;
  byId('chartBody').innerHTML=`<div class="axis-wrap"><div class="axis">${ticks.map(n=>`<span style="left:${n*100/end}%">${clock(n)}</span>`).join('')}</div>${lane(0)}${lane(1)}${ready||mode==='receipt'?'':`<div class="headLine" id="cursor" data-end="${end}"></div>`}</div>`;
  byId('inspector').hidden=true;
  byId('chartBody').querySelectorAll('[data-toy]').forEach(bar=>{
    bar.setAttribute('role','button');bar.tabIndex=0;
    bar.setAttribute('aria-pressed','false');
  });
  if(!l.stop&&ready){
    const note=byId('chartNote');
    note.hidden=false;
    note.innerHTML='<span class="tryBar">'+icon('hint',15)+' 点色块，看看这箱何时能发出</span>';
  }
}
function inspectBar(bar){
  const row=view.plan.rows.find(job=>job.id===bar.dataset.toy);
  if(!row)return;
  if(view.mode==='run')toggle();
  const label=byId('inspector');
  const hide=bar.getAttribute('aria-pressed')==='true';
  if(!view.level.stop)byId('chartNote').hidden=!hide||view.mode!=='plan';
  byId('chartBody').querySelectorAll('[data-toy]').forEach(part=>part.setAttribute('aria-pressed',String(!hide&&part.dataset.toy===row.id)));
  byId('ticketBody').querySelectorAll('.ticket').forEach(ticket=>ticket.classList.toggle('selectedOrder',!hide&&ticket.dataset.job===row.id));
  label.hidden=hide;
  if(hide){label.textContent='';return;}
  const {queued,gap,repair}=Coach.waitBreakdown(view.level,view.plan,row);
  const steps=[queued?'排队 '+queued+' 分':'',gap?'检修前空等 '+gap+' 分':'',repair?'检修 '+repair+' 分':''].filter(Boolean);
  label.innerHTML=`<b>${row.name}</b> ${clock(row.built)} 组装好 · ${steps.join('、')||'直接打包'} · ${clock(row.end)} ${view.mode==='receipt'?'发出':'预计发出'}`;
  status(label.textContent);
}
function updateChartNote(){
  const {plan:p,level:l}=view, note=byId('chartNote');
  const s=Coach.stops(l,p);
  note.hidden=!s;
  if(!s){note.innerHTML='';return}
  const r=s.held;
  const why= !r?'检修期间组装照常。':r.gap?
    r.name+'打包要 '+r.length+' 分钟，停机前只剩 '+r.gap+' 分钟。':
    r.name+' '+clock(r.earliest)+' 轮到打包，需等到 '+clock(r.packStart)+'。';
  note.innerHTML='<b>'+clock(s.start)+'–'+clock(s.end)+' 打包机检修</b><span>'+why+'</span>';
}
function detailsPanel(){
  const {level:l,plan:p,mode}=view;
  const html=p.rows.map((r,i)=>{
    const waits=[];
    if(r.wait)waits.push('等料 '+r.wait+' 分钟，'+clock(r.arrive)+' 到料');
    if(r.setup)waits.push(clock(r.arrive)+'–'+clock(r.start)+' 换成'+r.mold+'模');
    const {queued,gap,repair}=Coach.waitBreakdown(l,p,r);
    if(queued)waits.push('打包机忙，排队 '+queued+' 分钟');
    if(gap)waits.push('停机前空档 '+gap+' 分钟，不够装完下一整箱');
    if(repair)waits.push('检修等待 '+repair+' 分钟');
    if(r.id===p.helper)waits.push('支援节省 '+(r.pack-r.length)+' 分钟');
    const finished=mode==='receipt'||view.elapsed>=r.end;
    const statusText=finished?(r.late?'晚 '+r.late+' 分钟':'准时'):'预计发出';
    const statusClass=finished&&r.late?'badText':finished?'good':'';
    return '<section class="jobDetail"><h3>'+product(r.id)+r.name+'<span class="detailDue">交期 '+clock(r.due)+'</span><span class="detailEnd '+statusClass+'">'+clock(r.end)+' '+statusText+'</span></h3>'+
     '<div class="jobTimes"><span>组装 <time>'+clock(r.start)+'–'+clock(r.built)+'</time></span><span>打包 <time>'+clock(r.packStart)+'–'+clock(r.end)+'</time></span></div>'+
     (waits.length?'<p>'+waits.join('。')+'。</p>':'')+'</section>';
  }).join('');
  const note=l.stop?'打包机 '+l.stop.map(clock).join('–')+' 检修。组装照常，每箱打包不能中断。':'两台机器按同一队列开工。每单组装完成，且打包机空闲时才能开始打包。';
  openPanel('工序明细','<div class="guideRule">'+note+'</div><div class="jobList">'+html+'</div>'+outfit('close',mode==='run'?'继续生产':'返回','mainBtn'));
}
function titleBlock(title,sub,tail=''){
  return `<div class="headTitle"><h2>${icon('list',23)}${title}</h2>${tail}</div><div class="headSub">${sub}</div>`;
}
function makeTickets(interactive){
  const {level:l,plan:p}=view;
  byId('ticketBody').innerHTML=p.rows.map((r,i)=>{
    const j=r.id, hot=j===l.urgent, helped=j===p.helper;
    const tag=(hot?`<span class="tag urgent">${icon('bolt',11)}急单</span>`:'')+(r.ready?`<span class="tag arrival">${clock(r.ready)} 到料</span>`:'')+(l.change?`<span class="tag mold">${r.mold}模</span>`:'');
    const aid=interactive&&l.help?(canHelp(l,r)?outfit('assist',icon('bolt',15)+(helped?'已帮':'支援'),'support',(helped?'取消支援':'支援')+r.name,`data-id="${j}" aria-pressed="${helped}"`):'<span class="support shortest" title="打包已是最短的 5 分钟，无需支援">已最短</span>'):'';
    const buttons=interactive?`${aid}<div class="move">${outfit('up',icon('up'),'','上移'+r.name,`data-id="${j}" ${i===0?'disabled':''}`)}${outfit('down',icon('down'),'','下移'+r.name,`data-id="${j}" ${i===p.rows.length-1?'disabled':''}`)}</div>`:
      `<span id="progress-${j}" class="runState">排队中</span><span aria-hidden="true" class="track"><i style="transform:scaleX(0)" id="track-${j}"></i></span>`;
    return `<div class="ticket ${hot?'hot':''} ${interactive?'':'fixed'} ${helped?'assisted':''}" data-job="${j}" style="--bg:${r.color};--light:${r.light}" role="listitem">
      <span class="ticketId">${i+1}</span><div class="art">${product(j)}</div><div class="ticketInfo">
        <div class="name">${r.name}${tag}</div>
        <div class="due">最晚 <b>${clock(r.due)}</b>发出</div>
        <div class="jobs"><span>组装 ${r.build} 分</span><span>打包 ${helped?`<b>${r.length} 分</b>`:r.pack+' 分'}</span></div>
      </div>${buttons}</div>`;
  }).join('');
  byId('ticketBody').setAttribute('role','list');
}
function planScreen(){
  const {level:l,order}=view;
  byId('confetti').innerHTML='';view.mode='plan';view.elapsed=0;view.plan=run(l,order,view.helper);
  byId('desk').className='desk panel'+(order.length>=4?' many':'')+(order.length===5?' five':'');
  const guide=view.pending?Coach.describeStep(view.pending.steps[0]):'拖动玩具或点箭头，让每箱准时发出';
  byId('ticketHead').innerHTML=titleBlock('生产队列',icon(view.pending?'hint':'drag',15)+guide,outfit('reset',icon('reset',15)+'重置','resetBtn','恢复本关初始排法'));
  byId('desk').classList.toggle('guided',!!view.pending);
  makeTickets(true);
  byId('actions').innerHTML=outfit('run',icon('play',21)+'按这个顺序开工','mainBtn');
  byId('factory').className='drawing';
  byId('clock').textContent='15:00';
  chart();showMachines(0,'plan');story();dispatch();
  if(view.pending){const row=byId('ticketBody').querySelector('[data-job="'+view.pending.steps[0].id+'"]');row?.classList.add('hintedRow');}
}
function moveItem(id,to,method){
  const from=view.order.indexOf(id);
  if(view.mode!=='plan'||from<0||from===to||to<0||to>=view.order.length)return;
  view.order.splice(from,1);view.order.splice(to,0,id);
  view.pending=Coach.follow(view.pending,id,to);
  planScreen();
  const row=byId('ticketBody').querySelector(`[data-job="${id}"]`);
  if(!reduceMotion())row.classList.add('moving');
  if(method){const nextButton=row.querySelector(`[data-act="${method}"]:enabled`)||row.querySelector('.move button:enabled');nextButton?.focus({preventScroll:true})}
  sounds(360+to*45);status(`${Workshop.toys[id].name}移到第 ${to+1} 位，预计 ${clock(view.plan.finish)} 收工。`);
}
function showMachines(t,mode,state=Coach.stage(view.level,view.plan,t)){
  const {rows,finish}=view.plan, ready=mode==='plan', over=mode==='receipt';
  const {a:actionA,b:actionB,missing:waitM,setup:isSetup,stopped,held}=state;
  const toDraw=(job,x,y,s,boxed=false)=>`<g transform="translate(${x} ${y}) scale(${s})">${boxed?parcel(job.color):toy(job.id)}</g>`;
  const display=(i,job,text)=>{
    const node=byId('work'+i),indicator=byId('station'+i);
    const show=ready ? (i===0?rows[0]:null):over?null:job;
    const visual=show?show.id:ready?'demo':over?'over':'idle';
    if(node.dataset.job!==visual){
      node.dataset.job=visual;
      node.innerHTML=show?toDraw(show,-32,152,.64):ready&&i===1?toDraw({color:'#e7b570'},-32,160,.63,true):'';
    }
    indicator.setAttribute('class','station '+(ready||over?'':job?'active':'waiting'));
    byId('status'+i).textContent=text;
  };
  display(0,actionA,ready?'首单 · '+rows[0].name:over||t>=rows.at(-1).built?'组装完成':actionA?`${actionA.name} · 余 ${Math.ceil(actionA.built-t)} 分`:waitM?'等零件到厂':isSetup?'正在换模':'待机');
  display(1,actionB,ready?'准备打包':over?'全部发出':stopped?'停机检修':actionB?`${actionB.name} · 余 ${Math.ceil(actionB.end-t)} 分`:held?'等待检修结束':'等待来件');
  const queue=ready?[]:rows.filter(r=>r.built<=t&&t<r.packStart);
  const between=byId('between'), key=queue.map(j=>j.id).join(',');
  if(between.dataset.queue!==key){
    between.dataset.queue=key;
    between.innerHTML=queue.map((j,i)=>toDraw(j,306+(i%2)*32,182-Math.floor(i/2)*32,.33)).join('');
  }
  const last=state.last;
  const key2=last && (t-last.end<3&&!over)?last.id:'';
  if(byId('outgoing').dataset.id!==key2){
    byId('outgoing').dataset.id=key2;
    byId('outgoing').innerHTML=key2?toDraw(last,569,178,.42,true):'';
  }
  byId('minute').setAttribute('transform',`rotate(${t*6})`);byId('hour').setAttribute('transform',`rotate(${90+t/2})`);
}
function runningActions(){
  const stopped=view.mode==='paused';
  const subtitle=byId('ticketHead').querySelector('.headSub');
  if(stopped&&!subtitle.querySelector('input')){
    subtitle.innerHTML=`<label class="scrub">拖动时钟 <input type="range" id="scrubTime" aria-label="拖动生产时钟" aria-valuetext="${clock(view.elapsed)}" value="${Math.floor(view.elapsed)}" min="0" max="${view.plan.finish-1}" step="1"></label>`;
  }else if(!stopped){
    subtitle.textContent='暂停后可拖动时钟，查看两台机器。';
  }
  byId('actions').innerHTML=`<div class="tools">${outfit('toggle',icon(stopped?'play':'pause',18)+(stopped?'继续':'暂停'),'minor')}${outfit('speed',view.speed+' 倍速','minor','切换播放速度')}${outfit('finish','看结果'+icon('skip',17),'mainBtn')}</div>`;
  byId('factory').className='drawing rolling'+(stopped?' paused':'');
}
function start(){
  if(view.mode!=='plan')return;
  cancelPlay();view.mode='run';view.elapsed=0;view.pending=null;view.tries++;
  view.plan=run(view.level,view.order,view.helper);if(narrow()&&scrollY>8)window.scrollTo({top:0,behavior:'instant'});
  byId('desk').classList.remove('guided');
  byId('ticketHead').innerHTML=titleBlock('发货进度','','<span class="count" id="shipped"></span>');
  makeTickets(false);chart();runningActions();dispatch();sounds(510,.11);
  lastFrame=performance.now();drawTick(0);
  animation=requestAnimationFrame(frame);
  status('开工，生产过程中可以暂停、加速或直接看结果。');
}
function drawTick(t){
  const {plan:p,level:l}=view;byId('clock').textContent=clock(t);
  const state=Coach.stage(l,p,t);
  showMachines(t,'run',state);
  const shipped=state.sent.length;
  byId('shipped').textContent=`已发 ${shipped}/${p.rows.length}`;
  p.rows.forEach((r,i)=>{
    const label=byId('progress-'+r.id), track=byId('track-'+r.id);
    let text='等待中', cls='',pct=0;
    if(t>=r.end){cls=r.late?'bad':'good';text=`<b>${clock(r.end)}</b>${r.late?'晚 '+r.late+' 分':'准时发出'}`;pct=1;}
    else if(t>=r.packStart){cls='busy';text='打包中';pct=.5+.5*(t-r.packStart)/r.length;}
    else if(t>=r.built){text=state.held===r?(state.stopped?'等复工':'等检修结束'):'排队打包';pct=.5;}
    else if(t>=r.start){cls='busy';text='组装中';pct=.5*(t-r.start)/r.build;}
    else if(t>=r.arrive&&r.setup){text='换模中';}
    else if(t<r.ready){text='等零件';}
    label.className='runState '+cls;
    if(label.innerHTML!==text)label.innerHTML=text;
    track.style.transform=`scaleX(${pct})`;
  });
  speak(emphasize(state.message),state.mood);
  if(view.mode==='run'&&state.last&&state.last.end===t&&lastTick!==t)sounds(state.last.late?180:730,.12);
  document.querySelectorAll('.bar[data-start]').forEach(el=>{
    el.classList.toggle('workNow',+el.dataset.start<=t&&+el.dataset.finish>t);
    el.classList.toggle('done',+el.dataset.finish<=t);
  });lastTick=t;
}
function clearSelection(){
  byId('inspector').hidden=true;
  if(!view.level.stop)byId('chartNote').hidden=view.mode!=='plan';
  byId('chartBody').querySelectorAll('[aria-pressed="true"]').forEach(part=>part.setAttribute('aria-pressed','false'));
  byId('ticketBody').querySelector('.selectedOrder')?.classList.remove('selectedOrder');
}
function positionCursor(){
  const cursor=byId('cursor');
  if(cursor)cursor.style.left=(view.elapsed*100/Number(cursor.dataset.end))+'%';
}
byId('ticketHead').addEventListener('input',event=>{
  if(view.mode!=='paused'||event.target.id!=='scrubTime')return;
  clearSelection();
  view.elapsed=Number(event.target.value);
  event.target.setAttribute('aria-valuetext',clock(view.elapsed));
  drawTick(view.elapsed);positionCursor();
});
function frame(now){
  if(view.mode!=='run')return;
  const duration=Math.min(11800,view.plan.finish*109);
  view.elapsed+=Math.max(0,Math.min(160,now-lastFrame))*view.plan.finish*view.speed/duration;
  lastFrame=now;
  if(view.elapsed>=view.plan.finish){finish();return;}
  const t=Math.floor(view.elapsed);
  if(t!==lastTick)drawTick(t);
  positionCursor();
  animation=requestAnimationFrame(frame);
}
function toggle(){
  if(view.mode==='run'){cancelAnimationFrame(animation);view.mode='paused';}
  else if(view.mode==='paused'){clearSelection();view.mode='run';lastFrame=performance.now();animation=requestAnimationFrame(frame)}
  else return;
  runningActions();
}
function compareRounds(){
  const {plan:p,previous:q}=view;
  if(!q||view.mode!=='receipt')return;
  const line=r=>r.rows.map(j=>j.name+(r.helper===j.id?'⚡':'')).join(' → ');
  const {rows:changes,diff,summary}=Coach.compare(view.level,p,q);
  const rows=changes.map(({was,r,delta:d})=>{
    const what=d===0?'不变':(d>0?'提前':'推后')+Math.abs(d)+'分';
    return '<div class="slipLine"><div class="footerName">'+product(r.id)+r.name+'</div><time class="'+(was.late?'badText':'')+'">'+clock(was.end)+'</time><time class="'+(r.late?'badText':'')+'">'+clock(r.end)+'</time><span class="'+(d>0?'good':'')+'">'+what+'</span></div>';
  }).join('');
  const text=diff?`打包机比上轮${diff>0?'少':'多'}等了 ${Math.abs(diff)} 分钟。`:'这两轮打包机的等待时间一样。';
  openPanel('两轮发货对比',`<div class="rounds"><p><b>上轮</b>　${line(q)}</p><p><b>本轮</b>　${line(p)}</p></div><div class="slip"><div class="slipHead"><span>订单</span><span>上轮</span><span>本轮</span><span>发货变化</span></div>${rows}</div><p>${summary}${text}${view.level.stop?'检修时段不计入等待。':''}</p><div class="guideRule">发货变化是和上轮比。红色时间才表示超过交期。${view.level.help?'闪电标记表示该单获得了支援。':''}</div>${outfit('close','回到本轮','mainBtn')}`);
}
function improvement(p,prev){
  if(!prev)return '';
  const gain=prev.finish-p.finish, diff=p.onTime-prev.onTime;
  return `<p class="comparison">比上轮${diff?`${diff>0?'多':'少'} ${Math.abs(diff)} 单准时`:'准时单数相同'}，${gain?`${gain>0?'早':'晚'}收工 ${Math.abs(gain)} 分钟`:'收工时间相同'}。<button class="compare" data-act="compare">两轮对比</button></p>`;
}
function nudge(){
  if(view.mode!=='receipt'||view.plan.passed)return;
  const step=Coach.hint(view.level,view.plan);
  if(!step)return;
  view.hinted=true;
  view.pending=step;
  byId('review').innerHTML='<strong>猫厂长的提示 · 本次过关得 1 星</strong>'+step.text;
  status(byId('review').textContent);
}
function finish(){
  if(!['run','paused'].includes(view.mode))return;
  cancelPlay();view.mode='receipt';
  const {plan:p,level:l,previous,tries,index}=view, last=index===Shifts.length-1, count=p.rows.length;
  const firstWin=!saved.best[index];
  const review=Coach.explain(l,p);
  const earned=p.passed?(view.hinted?1:tries===1?3:2):0;
  if(earned){saved.best[index]=Math.max(saved.best[index]||0,earned);persist();updateTop();}
  byId('factory').className='drawing';
  showMachines(p.finish,'receipt');chart();byId('clock').textContent=clock(p.finish);
  const bad=p.rows.filter(j=>j.late);
  const line=p.passed?(firstWin&&wins()===Shifts.length?'六关全通！玩具店的六扇橱窗都亮起来了。':Showcase.shops[index].reply):
    `${bad[0].name}交期 <strong>${clock(bad[0].due)}</strong>，实际 ${clock(bad[0].end)} 发出，晚了 ${bad[0].late} 分钟。`;
  speak(line,p.passed?'yay':'oops');
  const headline=p.passed?'全部准时！':`${bad.length} 单迟到了`;
  byId('desk').className='desk panel receipt'+(count>=5?' five many':'');
  byId('ticketHead').innerHTML=`<div class="summary"><div class="recTitle"><h2>${headline}</h2>${earned?badge(earned):'<span class="stamp badText">再试一次</span>'}</div><div class="recMetrics">${p.onTime} / ${count} 单准时　·　${clock(p.finish)} 收工</div>${improvement(p,previous)}</div>`;
  byId('ticketBody').removeAttribute('role');
  byId('ticketBody').innerHTML=`<div class="slip"><div class="slipHead"><span>订单</span><span>交期</span><span>发出</span><span>结果</span></div>${p.rows.map(r=>`<div class="slipLine"><div class="footerName">${product(r.id)}${r.name}${p.helper===r.id?icon('bolt',12):''}</div><time>${clock(r.due)}</time><time>${clock(r.end)}</time><span class="${r.late?'badText':'good'}">${r.late?'晚 '+r.late+' 分':(r.due===r.end?'压线':'准时')}</span></div>`).join('')}</div>
     <div id="review" class="review ${p.passed?'':'hint'}"><strong>${p.passed?'这一招为什么管用？':'哪里卡住了？'}</strong>${review}</div>`;
  if(p.passed){
    const extraCall=index===0?outfit('call',icon('box',16)+'改签来电','quizLink callLink'):'';
    byId('review').innerHTML+='<div class="rewardLinks">'+outfit('quiz',icon('medal',16)+(saved.seals[index]?'重看加试':'加试盖章'),'quizLink','','data-n="'+index+'"')+extraCall+'</div>';
  }
  const retry=outfit('retry',icon('back',18)+'倒回重排',p.passed?'linkBtn':'mainBtn');
  const extra=p.passed?outfit('share',icon('save',17)+'保存战报','linkBtn'):outfit('hint',icon('hint',16)+'提示下一步','linkBtn');
  view.showFinal=last||(firstWin&&wins()===Shifts.length);
  const action=p.passed?outfit('next',(view.showFinal?'下班报告':'下一关')+icon('next',20),'mainBtn safe'):retry;
  const replay=outfit('duel',icon('timeline',17)+'双线回放','linkBtn replayBtn');
  byId('actions').innerHTML=`<div class="sideLinks">${p.passed?retry:outfit('levels',icon('grid',16)+'关卡','linkBtn')}${replay}${extra}</div>${action}`;
  dispatch();
  if(narrow()&&byId('actions').getBoundingClientRect().bottom>window.innerHeight-14)byId('desk').scrollIntoView({block:'end',behavior:'instant'});
  status(`${headline}。${p.onTime} 单准时，${clock(p.finish)} 收工。${review}`);
  if(p.passed){celebrate();sounds(850,.23)}else sounds(170,.22);
}
function celebrate(){
  if(reduceMotion())return;
  const colors=['#fba741','#38c5a2','#f67255','#6fb5ed','#ffdc4f'];
  const box=byId('confetti');box.innerHTML=Array.from({length:37},(_,i)=>`<i style="left:${Math.random()*100}%;background:${colors[i%5]};--dx:${Math.floor(Math.random()*170-85)}px;--turn:${(i%2?1:-1)*(400+i*29)}deg;animation-delay:${Math.random()*.45}s;animation-duration:${1.2+Math.random()*.85}s"></i>`).join('');
  setTimeout(()=>{box.innerHTML=''},2600);
}
const modal=byId('modal');
function openPanel(title,body){
  if(view.mode==='run'){toggle();autoPaused=true;}
  byId('dialogInside').innerHTML=`<div class="dlgHead"><h2 id="dialogTitle">${front('smile')}${title}</h2>${outfit('close',icon('close',19),'close','关闭')}</div>${body}`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  modal.querySelector('.close')?.focus({preventScroll:true});
}
function closePanel(){
  if(modal.open)modal.close();
  if(autoPaused&&view.mode==='paused'){autoPaused=false;toggle()}
}
modal.addEventListener('cancel',ev=>{ev.preventDefault();closePanel()});
modal.addEventListener('click',ev=>{if(ev.target===modal){const box=modal.getBoundingClientRect();if(ev.clientX<box.left||ev.clientX>box.right||ev.clientY<box.top||ev.clientY>box.bottom)closePanel()}});
function levelPanel(){
  openPanel('车间挑战',`${outfit('total',icon('medal',18)+'玩具街 · 下班报告　'+records().stamps+'/6 章','reportLink')}<div class="levelList">${Shifts.map((l,i)=>outfit('level',`<span class="no ${saved.best[i]?'won':''}">${num(i+1)}</span><div class="desc">${l.title}<small>${l.badge} · ${l.jobs.length} 张订单</small></div>${saved.best[i]?badge(saved.best[i]):icon('next',19)}`,'levelLink '+(i===view.index?'current':''),'进入第 '+(i+1)+' 关 '+l.title,`data-n="${i}"`)).join('')}</div><p class="tiny">已通关 ${wins()} / 6　·　星星 ${stars()} / 18<br>选关会从该关的第一轮重新开始。${storageOK?'':'当前环境仅在本次打开期间保存成绩。'}</p>`);
}
function helpPanel(){
  const l=view.level;
  const helped=view.plan.rows.find(r=>r.id===view.helper);
  const example=helped
    ? `本轮帮${helped.name}打包，${helped.pack} 分钟缩到 ${helped.length} 分钟。`
    : '例如，原需 15 分钟或 10 分钟，支援后都只需 5 分钟。';
  const aid=`<section class="aidGuide"><h3>${icon('bolt',17)}打包支援 · 第 5、6 关</h3>
    <p>开工前点订单旁的「支援」，派帮手给这一单打包。每轮只能帮一单，最多省 10 分钟，打包最少要 5 分钟。</p>
    <p class="aidExample">${example}标有「已最短」的订单不能再缩短。</p>
    <p>点另一单的「支援」可转移，点「已帮」可取消。支援只缩短打包时间，不扣星。</p></section>`;
  const basics=`<ol>
    <li><b>排顺序。</b>拖动玩具或点箭头。两台机器从上到下按同一顺序生产。</li>
    <li><b>看时间。</b>15:00 开工。每单先组装再打包。每台机器一次做一单，两台机器可以同时做不同的订单。例如，一边打包小黄鸭，一边组装小狐狸。</li>
    <li><b>看结果。</b>打包完即发货，所有订单提前或准点发出就过关。暂停后可以拖动时钟，也可以加速或点「看结果」。「工序明细」列出每箱的时间。</li>
    <li><b>倒回重排。</b>保留上轮顺序和支援选择。点「重置」会恢复初始顺序并取消支援。</li>
  </ol>`;
  const reminder=l.help&&!l.stop?'':`<div class="guideRule"><b>本关提醒</b><br>${l.details||l.rule}</div>`;
  openPanel('怎么当好调度员？',`${l.help?aid+reminder+basics:basics+reminder+aid}
    <p><b>看懂时间表。</b>点任意玩具色块可同时标出两道工序，生产中会自动暂停。「双线回放」可拖动同一只时钟，对照你的排法和其他排法。比较时先看准时单数，再看收工时间。</p>
    <p><b>点亮玩具街。</b>每过一关就亮一扇橱窗。通关后可参加「加试盖章」，答对后还能逐分钟改条件，看哪些排法行得通。加试可以重答，不影响星级。点玩具街能补做加试、保存下班报告。</p>
    <p><b>接听改签来电。</b>第一关通过后，点玩具街里的「番外」。选一个承诺，按顺序点选三箱玩具。两封回信对应两种取舍，不计入主线星级。</p>
    <p>首轮过关得 3 星，重试后过关得 2 星。点过「提示下一步」后，本次挑战过关得 1 星。重新选关可再挑战 3 星，每关保留最高成绩。</p>
    <p class="tiny">虚构场景，游戏无需登录。${storageOK?'进度保存在当前浏览器。':'当前环境只在这次打开期间保留进度。'}</p>${outfit('close','明白了','mainBtn')}`);
}
function quizPanel(index,fromTotal){
  if(!saved.best[index])return;
  const {shop,options}=Showcase.investigate(index);
  const answers=options.map(option=>outfit('answer',option.label,'answer','','data-n="'+index+'" data-value="'+option.value+'" aria-pressed="false"')).join('');
  openPanel('厂长加试 · 第 '+num(index+1)+' 关',`<div class="puzzle">
    <div class="quizIntro"><span style="background:${Workshop.toys[shop.id].light}">${product(shop.id)}</span>
      <div><b>${shop.name} · ${shop.field}</b><h3>${shop.question}</h3></div></div>
    <p class="quizNote">只改这一项，允许重排订单${Shifts[index].help?'并重新分配支援':''}。</p>
    <div class="answers">${answers}</div><div id="proof" aria-live="polite"><p class="tiny">${saved.seals[index]?'已盖章，还可以试试其他选项。':'选一个时间，看看所有排法里有几种能过关。'}</p></div>
    ${outfit(fromTotal?'total':'close',fromTotal?'返回下班报告':'回到车间','mainBtn')}</div>`);
}
function answerQuiz(index,value){
  if(!saved.best[index])return;
  const {shop,options,answer}=Showcase.investigate(index);
  const choice=options.find(option=>option.value===value);
  if(!choice)return;
  const correct=answer===choice;
  const first=!saved.seals[index];
  if(correct&&first){
    saved.seals[index]=true;persist();dispatch();sounds(780,.14);
    const link=byId('desk').querySelector('.quizLink');
    if(link&&view.index===index)link.innerHTML=icon('medal',16)+'重看加试';
  }
  const title=correct?(first?'答对了，盖一枚猫爪章！':'答对了，这就是极限。'):
    choice.count?'能做到，还能再试一步。':'这个条件下，没人能全赶上。';
  const text=correct?shop.reason:choice.count?
    (shop.best==='min'?'再试试更小的值。':'再试试更大的值。'):'看看最接近的排法，再换一个选项。';
  modal.querySelectorAll('.answer').forEach(button=>{
    const picked=Number(button.dataset.value)===value;
    button.setAttribute('aria-pressed',String(picked));button.classList.toggle('correct',picked&&correct);
  });
  const experiment=correct?`<div class="experiment">
    <label for="minuteTest">试调 1 分钟</label>
    <input type="range" id="minuteTest" min="${shop.times[0]}" max="${shop.times.at(-1)}" data-n="${index}" step="1" value="${value}" aria-valuetext="${choice.label}">
    <output for="minuteTest" id="minuteLabel">${choice.label}</output></div>`:'';
  byId('proof').innerHTML=`<div class="finding ${correct?'solved':''}"><h4>${title}</h4>${experiment}<div id="evidence"></div><p id="conclusion">${text}</p></div>`;
  showEvidence(shop,choice);
}
function showEvidence(shop,choice){
  const rowList=choice.best.rows.map(job=>`<div class="exampleJob ${job.late?'badText':''}">${product(job.id)}<b>${job.name}${job.id===choice.best.helper?'*':''}</b><time>${clock(job.end)}</time><small>${job.late?'晚 '+job.late+' 分':job.due===job.end?'压线':'准时'}</small></div>`).join('');
  byId('evidence').innerHTML=`<p>${shop.field} ${choice.label}，${choice.total} 种排法中有 <b class="${choice.count?'good':'badText'}">${choice.count}</b> 种能全部准时。</p>
    <div class="exampleJobs">${rowList}</div>${choice.best.helper?'<small>* 获得打包支援</small>':''}`;
}
modal.addEventListener('input',event=>{
  const control=event.target;
  if(control.id!=='minuteTest')return;
  const index=Number(control.dataset.n);
  const {shop,answer}=Showcase.investigate(index);
  const scenario=Showcase.explore(index,Number(control.value));
  control.setAttribute('aria-valuetext',scenario.label);
  byId('minuteLabel').textContent=scenario.label;
  showEvidence(shop,scenario);
  const missed=scenario.best.rows.filter(job=>job.late);
  byId('conclusion').textContent=scenario===answer?shop.reason:scenario.count?
    `还有余地。往${shop.best==='min'?'左':'右'}调到 ${answer.label}，再多调 1 分钟就来不及了。`:
    `最接近的排法也会让${missed.map(job=>job.name+'晚 '+job.late+' 分钟').join('、')}。调回 ${answer.label} 试试。`;
});
function totalPanel(){
  const summary=records();
  const heading=summary.stamps===Shifts.length?'猫爪金牌厂长':summary.complete?'六扇橱窗，全亮了！':'点亮玩具街';
  const ending=summary.complete?'最后一箱玩具赶上末班车。天黑了，玩具街的灯一盏盏亮了起来。':'每关准时送出所有玩具，就点亮一家店。亮灯后，点店铺可以挑战加试。';
  const shops=summary.windows.map(item=>{
    const level=Shifts[item.index],caption=item.score?item.stamped?'已盖章 · 再试':'去加试':'去闯关';
    return outfit(item.score?'quiz':'level',`<span class="shelf" style="--paint:${Workshop.toys[item.id].light}">${product(item.id)}</span>
       <b>${num(item.index+1)} ${item.name}</b><small>${item.tip}</small>
       <span class="shopLink">${item.score?badge(item.score):level.badge}<span>${caption}</span></span>`,
       'shopCard '+(item.score?'lit':'')+(item.stamped?' sealed':''),item.name+' '+caption,'data-n="'+item.index+'" data-from="total"');
  }).join('');
  openPanel('猫爪玩具厂 · 下班报告',`<section class="report">
    <div class="shiftScore">${front(summary.complete?'yay':'smile')}<div><h3>${heading}</h3><strong>${summary.lit}/6 关　${summary.score}/18 星　${summary.stamps}/6 章</strong></div></div>
    ${saved.best[0]?outfit('call',icon('box',18)+'番外 · 改签来电 <span>回信 '+saved.letters.filter(Boolean).length+'/2</span>'+icon('next',17),'letterBtn'):'<p>'+ending+'</p>'}
    <div class="shopGrid">${shops}</div>
    <div class="reportNote">${summary.complete?ending:'点亮的店铺可挑战加试，收集猫爪章。'}</div>
    <div class="reportActions">${outfit('levels',icon('grid',18)+'选关','minor')}${outfit('share',icon('save',18)+'保存下班报告','mainBtn','','data-kind="total"')}</div>
    ${storageOK?'':'<p class="tiny">当前环境仅在本次打开期间保留成绩。</p>'}</section>`);
}
function reportPaper(title){
  const canvas=document.createElement('canvas');canvas.width=960;canvas.height=1240;
  const g=canvas.getContext('2d');
  const block=(x,y,w,h,c,r=0)=>{g.fillStyle=c;g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()};
  const type=(text,x,y,size=34,c='#163f46',weight=800,align='left')=>{g.fillStyle=c;g.textAlign=align;g.font=`${Math.min(900,Math.round(weight/100)*100)} ${size}px "Noto Sans SC","Microsoft YaHei",sans-serif`;g.fillText(text,x,y)};
  block(0,0,960,1240,'#ffe4a0');for(let y=10;y<1240;y+=25)for(let x=10;x<960;x+=25)block(x,y,3,3,'#edc979');
  block(49,50,862,1140,'#163f46',42);block(55,56,850,1119,'#fff9e7',36);block(86,87,788,162,'#163f46',28);
  function draw(id,x,y,size){const img=sticker.get(id);if(img&&img.complete&&img.naturalWidth)g.drawImage(img,x,y,size,size);}
  draw('boss',104,107,130);
  type('猫爪玩具厂',250,190,67,'#ffcf48',950);type(title,832,182,32,'#fff8db',800,'right');
  return {canvas,block,type,draw};
}
function makeReport(){
  const {level:l,index,plan:p}=view;
  const {canvas,block,type,draw}=reportPaper('出厂成绩单');
  type(`第 ${num(index+1)} 关  /  ${l.title}`,106,327,40);
  type(`${p.onTime} / ${p.rows.length} 单准时`,106,427,61,'#08765e',950);type(clock(p.finish)+' 收工',849,422,35,'#163f46',800,'right');
  const y0=482;block(97,y0,766,64,'#d4ecdb',13);
  for(const [i,t] of ['订单','约定交货','实际发出'].entries())type(t,[132,470,710][i],y0+44,30);
  p.rows.forEach((r,i)=>{const y=604+i*79;block(109,y-43,59,59,r.light,13);draw(r.id,110,y-42,57);type((i+1)+'  '+r.name+(r.id===p.helper?' *':''),191,y,33);type(clock(r.due),481,y,34);type(clock(r.end),724,y,34,'#08765e');block(100,y+23,760,2,'#dbdfc8')});
  if(p.helper)type('* 这一单获得了打包支援',109,986,24,'#426365',600);
  if(p.rows.length<5){const y=555+p.rows.length*79+(p.rows.length===3?28:0);block(100,y,760,95,'#f7ecd1',20);type('猫厂长的留言',132,y+56,26,'#85602d');type(p.rows.length===3?'排第二的急单，也准时赶上啦！':'四箱准时发出，交给下一班！',832,y+57,30,'#214849',800,'right')}
  type(`已过 ${wins()} / 6 关　·　收集 ${stars()} / 18 颗星`,480,1051,33,'#163f46',900,'center');
  type('换你当一天厂长，你会先做哪一单？',480,1122,29,'#426365',620,'center');
  return canvas.toDataURL('image/png');
}
function makeTotalReport(){
  const summary=records();
  const {canvas,block,type,draw}=reportPaper('下班报告');
  type(summary.stamps===6?'猫爪金牌厂长':summary.complete?'六扇橱窗，全亮了！':'玩具街送货记',103,335,47,'#08765e',950);
  type(`${summary.boxes} 箱准时出厂`,848,334,29,'#163f46',800,'right');
  block(98,373,764,76,'#ffdf8d',16);
  type(`${summary.lit} / 6 关　　${summary.score} / 18 星　　${summary.stamps} / 6 章`,480,425,34,'#163f46',900,'center');
  summary.windows.forEach(item=>{
    const top=475+item.index*97;
    block(99,top,762,86,item.score?'#e3f1df':'#ede8d9',15);
    block(112,top+9,68,68,item.score?Workshop.toys[item.id].light:'#e0dcca',15);
    if(item.score)draw(item.id,116,top+12,61);
    else type(num(item.index+1),146,top+54,29,'#59706b',900,'center');
    type(item.name+' · '+Shifts[item.index].badge,196,top+34,26,'#176358',900);
    type(item.tip,196,top+68,24,'#324e49',650);
    type(item.score?item.score+' 星':'待点亮',832,top+(item.stamped?34:55),27,'#163f46',900,'right');
    if(item.stamped)type('已盖章',832,top+67,22,'#b33d24',850,'right');
  });
  const letters=saved.letters.filter(Boolean).length;
  const choice=letters===2?'两封回信 · 保住急单，还是让大家少等？':letters?saved.letters[0]?'我的选择 · 优先保住急单':'我的选择 · 让三箱合计少迟到':'急单就该排第一？换你来试试。';
  type(choice,480,1121,31,'#163f46',850,'center');
  return canvas.toDataURL('image/png');
}
function sharePanel(total=false){
  const pic=total?makeTotalReport():makeReport();
  const title=total?'下班报告':'本关战报';
  const alt=total?'猫爪玩具厂六关下班报告':`第 ${view.index+1} 关发货成绩`;
  const filename=total?'猫爪玩具厂-下班报告.png':`猫爪玩具厂-第${view.index+1}关.png`;
  openPanel(title,`<img class="savePic" alt="${alt}" src="${pic}"><a class="download mainBtn" download="${filename}" href="${pic}">${icon('save',20)}保存图片</a><p class="tiny">也可以长按图片保存。报告只在本机生成。</p>${total?outfit('total','返回下班报告','linkBtn backReport'):''}`);
}
function assist(id){
  if(view.mode!=='plan'||!canHelp(view.level,view.level.jobs.find(j=>j.id===id)))return;
  view.helper=view.helper===id?null:id;
  view.pending=Coach.follow(view.pending,view.helper,null);
  planScreen();
  const job=view.plan.rows.find(r=>r.id===id);
  status(view.helper?'已支援'+job.name+'，打包节省 '+(job.pack-job.length)+' 分钟。':'已收回支援。');sounds(525);byId('ticketBody').querySelector(`[data-act="assist"][data-id="${id}"]`)?.focus({preventScroll:true});
}
document.addEventListener('click',evt=>{
  const b=evt.target.closest('button[data-act]');if(!b||b.disabled)return;
  const {act,id,n}=b.dataset;
  switch(act){
    case 'sound':saved.sound=!saved.sound;updateTop();sounds(560,.14);persist();break;
    case 'help':helpPanel();break;
    case 'levels':levelPanel();break;
    case 'level':autoPaused=false;closePanel();changeLevel(+n);break;
    case 'close':closePanel();break;
    case 'up':case 'down':moveItem(id,view.order.indexOf(id)+(act==='up'?-1:1),evt.detail===0?act:null);break;
    case 'assist':assist(id);break;
    case 'reset':view.pending=null;view.order=view.level.jobs.map(j=>j.id);view.helper=null;planScreen();sounds(310);status('已恢复本关初始排法。');break;
    case 'run':start();break;
    case 'toggle':toggle();break;
    case 'speed':view.speed=view.speed===1?2:view.speed===2?4:1;runningActions();break;
    case 'finish':finish();break;
    case 'compare':compareRounds();break;
    case 'detail':detailsPanel();break;
    case 'hint':nudge();break;
    case 'retry':view.previous=view.plan;planScreen();sounds(320);status('已倒回开工前，保留上轮顺序。');if(compact())window.scrollTo({top:0,behavior:'instant'});break;
    case 'next':if(view.showFinal)totalPanel();else changeLevel(view.index+1);break;
    case 'total':totalPanel();break;
    case 'call':if(saved.best[0])LastCall.show({openPanel,unlocked:saved.letters,record:()=>{persist();sounds(700,.15);}});break;
    case 'quiz':quizPanel(+n,b.dataset.from==='total');break;
    case 'answer':answerQuiz(+n,Number(b.dataset.value));break;
    case 'duel':if(view.mode==='receipt')Duel.show(view,openPanel);break;
    case 'share':sharePanel(b.dataset.kind==='total');break;
  }
});
byId('chartBody').addEventListener('click',event=>{
  const bar=event.target.closest('[data-toy]');
  if(bar)inspectBar(bar);
});
byId('chartBody').addEventListener('keydown',event=>{
  if(['Enter',' '].includes(event.key)&&event.target.matches('[data-toy]')){event.preventDefault();inspectBar(event.target);}
});
const holder=byId('ticketBody');
holder.addEventListener('pointerdown',e=>{
  const row=e.target.closest('[data-job]');
  if(e.button!==0||!e.isPrimary||view.mode!=='plan'||!row||e.target.closest('button')||drag)return;
  const rows=[...holder.querySelectorAll('.ticket')], idx=rows.indexOf(row);
  const centers=rows.map(el=>{const r=el.getBoundingClientRect();return r.y+r.height/2});
  drag={row,rows,idx,centers,start:e.clientY,id:e.pointerId,target:idx,started:false};
  row.setPointerCapture(e.pointerId);
});
holder.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const d=drag,dy=e.clientY-d.start;
  if(!d.started&&Math.abs(dy)<5)return;
  d.started=true;d.row.classList.add('dragging');
  const shift=Math.max(d.centers[0]-d.centers[d.idx]-12,Math.min(d.centers.at(-1)-d.centers[d.idx]+12,dy));
  d.row.style.transform=`translateY(${shift}px) rotate(-1deg)`;
  const y=d.centers[d.idx]+shift;
  const goal=d.centers.reduce((best,v,i)=>Math.abs(v-y)<Math.abs(d.centers[best]-y)?i:best,0);
  if(goal!==d.target){d.rows[d.target].classList.remove('dropAbove','dropBelow');d.target=goal;if(d.target!==d.idx)d.rows[d.target].classList.add(d.target<d.idx?'dropAbove':'dropBelow')}
});
function stopDrag(e,accepted){
  if(!drag||e.pointerId!==drag.id)return;
  const {row,rows,id,target,started}=drag;drag=null;
  if(row.hasPointerCapture(id))row.releasePointerCapture(id);
  row.style.transform='';row.classList.remove('dragging');rows[target].classList.remove('dropAbove','dropBelow');
  if(accepted&&started)moveItem(row.dataset.job,target);
}
holder.addEventListener('pointerup',e=>stopDrag(e,true));
for(const n of ['pointercancel','lostpointercapture'])holder.addEventListener(n,e=>stopDrag(e,false));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&view.mode==='run')toggle()});
window.addEventListener('resize',()=>{if(view.plan){clearSelection();chart();if(['run','paused'].includes(view.mode)){drawTick(Math.floor(view.elapsed));positionCursor()}}});
byId('logo').innerHTML=front('smile');
byId('factory').innerHTML=Art.scene();
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
updateTop();changeLevel(0);
})();
