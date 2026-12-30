/* 文字与动画共用时间表。提示只使用界面上可以执行的动作。 */
const Coach=(()=>{
  const {clock,plans,toys}=Workshop;
  const cache=new WeakMap();
  function winners(l){
    if(!cache.has(l))cache.set(l,plans(l).filter(p=>p.passed));
    return cache.get(l);
  }
  function stops(l,p){
    if(!l.stop)return null;
    const [start,end]=l.stop;
    const before=p.rows.filter(r=>r.end<=start);
    const held=p.rows.find(r=>r.delayed>0);
    return {start,end,before,held};
  }
  function preview(l,p){
    const s=stops(l,p);
    if(s){
      const list=s.before.map(r=>r.name).join('、');
      const count=s.before.length;
      const prefix=`截至 ${clock(s.start)} 能发 ${count} 箱${list?'（'+list+'）':''}。`;
      if(l.help){
        const j=p.rows.find(r=>r.id===p.helper);
        return prefix+(j?`${j.name}打包已省 ${j.pack-j.length} 分钟。`:'可帮一箱打包，最多省 10 分钟。');
      }
      if(count<2)return prefix+'检修前怎样才能发出两箱？';
      return prefix+'再看看后两单的交期。';
    }
    if(l.jobs.some(r=>r.ready)){
      const r=p.rows.find(r=>r.ready);
      return `${r.name}的尾巴 ${clock(r.ready)} 到厂。`+(r.wait?`队伍不能跳单，组装机要等 ${r.wait} 分钟。`:'轮到它时已到料，组装机不用等。');
    }
    if(l.change)return `圆模和方模切换一次用 ${l.change} 分钟。现在要换 ${p.changes} 次，共用 ${p.changes*l.change} 分钟。`;
    if(l.help&&p.helper){const r=p.rows.find(j=>j.id===p.helper);return `${r.name}打包从 ${r.pack} 分钟减到 ${r.length} 分钟。点「已帮」可取消，点另一单可转移。`;}
    if(l.urgent&&p.rows[0].id!==l.urgent)return `${toys[l.urgent].name}排在第 ${p.rows.findIndex(r=>r.id===l.urgent)+1} 位。能赶上 ${clock(p.rows.find(r=>r.id===l.urgent).due)} 的交期吗？`;
    return l.story;
  }
  function stage(l,p,t){
    const a=p.rows.find(r=>r.start<=t&&t<r.built), b=p.rows.find(r=>r.packStart<=t&&t<r.end);
    const missing=p.rows.find(r=>t>=r.arrive-r.wait&&t<r.arrive);
    const setup=p.rows.find(r=>t>=r.arrive&&t<r.start);
    const stopped=!!l.stop&&t>=l.stop[0]&&t<l.stop[1];
    const held=p.rows.find(r=>t>=r.earliest&&t<r.packStart);
    const sent=p.rows.filter(r=>r.end<=t), last=sent.at(-1);
    const notice=last&&t-last.end<4?`${last.name} ${clock(last.end)} 发出，${last.late?'晚了 '+last.late+' 分钟':last.end===last.due?'刚好准时':'提前 '+(last.due-last.end)+' 分钟'}。`:'';
    const left=a?`${a.name}正在组装。`:setup?`组装机正在换模，${clock(setup.start)} 完成。`:missing?`组装机在等${missing.name}的零件。`:'组装已全部完成。';
    let message;
    if(stopped)message=`${notice}打包机检修中，${clock(l.stop[1])} 恢复。${notice?'':left}`;
    else if(held)message=`距检修还有 ${l.stop[0]-t} 分钟，${held.name}要连续打包 ${held.length} 分钟，需等到 ${clock(held.packStart)}。`;
    else if(notice)message=notice+(b?`现在打包${b.name}。`:t>=p.finish?'本轮已结束。':left);
    else if(missing)message=`${missing.name}的零件 ${clock(missing.ready)} 到厂，组装机还要等 ${missing.ready-t} 分钟。`;
    else if(setup)message=left+(b?`打包机正在装${b.name}。`:'打包机在等下一箱。');
    else if(a&&b)message=`组装机在做${a.name}，打包机在装${b.name}。两台机器同时开工！`;
    else if(b)message=`${b.name}正在打包，预计 ${clock(b.end)} 发出。`;
    else if(a)message=left+'打包机在等它。';
    else message='所有订单已发出。';
    return {a,b,setup,missing,held,stopped,sent,last,message,mood:notice?(last.late?'oops':'yay'):held||missing?'oops':'smile'};
  }
  // 用倒推法计算每个界面状态离通关最少还需几次操作。每条边代表一次拖动或一次支援选择。
  const routes=new WeakMap();
  const key=(ids,helper)=>ids.join(',')+'|'+(helper||'');
  function routeMap(l){
    if(routes.has(l))return routes.get(l);
    const states=plans(l),map=new Map(states.map(p=>[key(p.order,p.helper),p]));
    const choices=[null,...l.jobs.filter(j=>Workshop.canHelp(l,j)).map(j=>j.id)];
    const queue=states.filter(p=>p.passed);
    for(const p of queue){p.distance=0;p.route=[];}
    for(const p of queue){
      function offer(q,action){
        const d=p.distance+1;
        if(q.distance!==undefined&&q.distance<d)return;
        const worse=p.onTime<q.onTime;
        const cost=[Number(worse)+p.dips,-p.onTime,p.late,p.finish,action.type==='assist'?1:0,action.to??0];
        if(q.distance===d){
          const i=cost.findIndex((v,i)=>v!==q.cost[i]);
          if(i<0||cost[i]>=q.cost[i])return;
        }else queue.push(q);
        q.distance=d;q.dips=cost[0];q.cost=cost;
        q.route=[{...action,onTime:p.onTime},...p.route];
      }
      if(!p.distance)p.dips=0;
      for(let to=0;to<p.order.length;to++)for(let from=0;from<p.order.length;from++){
        if(from===to)continue;
        const ids=p.order.slice(),id=ids.splice(to,1)[0];ids.splice(from,0,id);
        offer(map.get(key(ids,p.helper)),{type:'move',id,from,to});
      }
      for(const h of choices)if(h!==p.helper)offer(map.get(key(p.order,h)),{type:'assist',id:p.helper});
    }
    routes.set(l,map);return map;
  }
  function describeStep(step){
    if(step.type==='assist')return step.id?`点${toys[step.id].name}的「支援」`:'取消支援';
    return `把${toys[step.id].name}从第 ${step.from+1} 位移到第 ${step.to+1} 位`;
  }
  function hint(l,p){
    if(p.passed)return null;
    const state=routeMap(l).get(key(p.rows.map(r=>r.id),p.helper));
    if(!state?.route.length)throw Error('关卡没有可执行的通关方案');
    const {route,distance}=state;
    const intro=distance===1&&route[0].type==='assist'?'顺序已对。':'';
    const tail=distance===1?'这样就能全部准时。':`倒回后按提示调完 ${distance} 步再开工。`;
    return {...route[0],steps:route,distance,text:intro+describeStep(route[0])+'。'+tail};
  }
  function follow(guidance,id,position){
    if(!guidance)return null;
    const step=guidance.steps[0];
    if(step.id!==id||((position===null)!==(step.type==='assist')))return null;
    if(step.type==='move'&&position!==step.to){
      if(Math.abs(position-step.to)>=Math.abs(step.from-step.to))return null;
      return {...guidance,steps:[{...step,from:position},...guidance.steps.slice(1)]};
    }
    return guidance.steps.length>1?{...guidance,steps:guidance.steps.slice(1)}:null;
  }
  function waitBreakdown(l,p,r){
    const from=r.built,to=r.packStart;
    const overlap=(a,b)=>Math.max(0,Math.min(b,to)-Math.max(a,from));
    const repair=l.stop?overlap(...l.stop):0;
    const queued=p.rows.reduce((sum,j)=>sum+overlap(j.packStart,j.end),0);
    return {queued,repair,gap:to-from-queued-repair};
  }
  function explain(l,p){
    if(p.passed){
      if(l.help){const r=p.rows.find(r=>r.id===p.helper);
        if(r)return `${r.name}打包从 ${r.pack} 分钟减到 ${r.length} 分钟。`+(l.stop?`它 ${clock(r.built)} 才组装完，刚好赶上 ${clock(r.end)} 的末班车。`:'前两箱共省了 10 分钟，小企鹅正好 15:35 发出。');
      }
      return l.lesson;
    }
    const first=p.rows.find(r=>r.late), step=hint(l,p);
    if(step.type==='assist'&&step.distance===1)return `顺序已经对了。${first.name}晚了 ${first.late} 分钟。保持顺序，只需${p.helper?'转移':'使用'}打包支援。`;
    const s=stops(l,p);
    if(s){
      const urgent=p.rows.filter(r=>r.due<s.end+r.length);
      const missed=urgent.filter(r=>!s.before.some(j=>j.id===r.id));
      if(missed.length){
        const r=s.held;
        const focus=missed.reduce((a,b)=>a.due<=b.due?a:b);
        const need=`${focus.name}交期 ${clock(focus.due)}，最迟要在 ${clock(Math.min(s.start,focus.due))} 发出。`;
        if(!r)return need;
        if(r.earliest>=s.start)return `${r.name} ${clock(r.earliest)} 轮到打包时正逢检修。`+need;
        return `${clock(r.earliest)} 轮到${r.name}，停机前只剩 ${s.start-r.earliest} 分钟，打包要 ${r.length} 分钟。`+need;
      }
      if(!l.help)return `前两箱都赶上了。${first.name}要在 ${clock(first.due)} 或更早发出，检修后先打包哪一箱？`;
    }
    if(l.urgent&&p.rows[0].id===l.urgent)return `首单组装花了 ${p.rows[0].build} 分钟，打包机一直在等。试试让组装快的订单先上。`;
    if(p.materialWait)return `组装机等料 ${p.materialWait} 分钟。先做材料齐全的订单，等配件到厂再组装小鲸鱼。`;
    if(l.change&&p.changes>Math.max(...winners(l).map(q=>q.changes)))return `换模 ${p.changes} 次共用 ${p.changes*l.change} 分钟。减少换模次数，同时留意每单交期。`;
    if(first.built>=first.due)return `${first.name}到 ${clock(first.built)} 才组装好，已到交期，还要打包 ${first.length} 分钟。`;
    if(first.packStart>first.built)return `${first.name}在 ${clock(first.built)} 组装完，等了 ${first.packStart-first.built} 分钟才开始打包。看看前一箱何时发出。`;
    return `${first.name}最迟要在 ${clock(first.due-first.length)} 开始打包，这次 ${clock(first.packStart)} 才开始。`;
  }
  function compare(l,p,q){
    const idle=r=>r.finish-r.rows.reduce((sum,j)=>sum+j.length,0)-(l.stop?Math.max(0,Math.min(r.finish,l.stop[1])-l.stop[0]):0);
    const rows=p.rows.map(r=>{const was=q.rows.find(j=>j.id===r.id);return {r,was,delta:was.end-r.end}});
    const gain=rows.filter(o=>o.was.late&&!o.r.late).map(o=>o.r.name);
    const loss=rows.filter(o=>!o.was.late&&o.r.late).map(o=>o.r.name);
    const diff=idle(q)-idle(p);
    const summary=(gain.length?gain.join('、')+'从迟到变成准时。':'')+(loss.length?loss.join('、')+'这次错过了交期。':'')||'每单是否准时都与上轮相同。';
    return {rows,diff,summary};
  }
  return {stops,preview,stage,hint,follow,describeStep,waitBreakdown,explain,compare};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Coach;
