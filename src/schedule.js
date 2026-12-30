/* 两台机器按同一队列生产。所有时长均为从当班开始起算的整分钟。 */
const Workshop = (() => {
  'use strict';
  const toys = {
    fox:     { name:'小狐狸', short:'狐', color:'#ff876b', light:'#ffe0d1', mold:'方' },
    duck:    { name:'小黄鸭', short:'鸭', color:'#ffcf54', light:'#fff0b6', mold:'圆' },
    penguin: { name:'小企鹅', short:'企鹅', color:'#71beee', light:'#d9edff', mold:'方' },
    whale:   { name:'小鲸鱼', short:'鲸', color:'#8cdbc7', light:'#cef5e6', mold:'圆' },
    bunny:   { name:'小白兔', short:'兔', color:'#caadf1', light:'#eee2ff', mold:'圆' },
    pig:     { name:'小粉猪', short:'猪', color:'#f5a7bf', light:'#ffdfec', mold:'方' }
  };
  const makeJob = ([id, build, pack, due, ready=0]) => ({id, ...toys[id], build, pack, due, ready});
  const clock = m => [15 + Math.floor(m / 60), Math.floor(m % 60)].map(n=>String(n).padStart(2,'0')).join(':');
  const canHelp=(l,j)=>!!l.help&&!!j&&j.pack>5;
  function run(level, order, helper=null) {
    const jobs = Object.fromEntries(level.jobs.map(j=>[j.id,j]));
    if (order.length !== level.jobs.length || new Set(order).size !== order.length || !order.every(id=>Object.hasOwn(jobs,id))) throw new Error('订单缺失或重复');
    if (helper !== null && (!order.includes(helper) || !canHelp(level,jobs[helper]))) throw new Error('支援对象无效');
    let a=0, b=0, mold=null, changes=0, materialWait=0, downtime=0;
    const rows=order.map(id=>{
      const job = jobs[id];
      const setup = level.change && mold && mold!==job.mold ? level.change : 0;
      if (setup) changes++;
      const arrive = Math.max(job.ready, a);
      const wait = arrive - a;
      materialWait += wait;
      const start = arrive + setup;
      a = start + job.build;
      mold = job.mold;
      const length = id === helper ? Math.max(5, job.pack-level.help) : job.pack;
      const earliest = Math.max(a, b);
      const stop = level.stop;
      const packStart = stop && earliest < stop[1] && earliest+length > stop[0] ? stop[1] : earliest;
      const delayed = packStart - earliest;
      const queued = earliest-a;
      // 组装后的等待分成排队、检修前空档和实际停机三段，互不重复。
      const gap = delayed ? Math.max(0,stop[0]-earliest) : 0;
      const repair = delayed-gap;
      downtime += repair;
      b = packStart + length;
      return {...job, setup, wait, arrive, start, built:a, length, earliest, queued, gap, repair, packStart, delayed, end:b, late:Math.max(0,b-job.due)};
    });
    const bad = rows.filter(r=>r.late);
    return {rows, finish:b, passed:!bad.length, onTime:rows.length-bad.length,
      late:bad.reduce((s,r)=>s+r.late,0), changes, materialWait, downtime, helper};
  }
  function permutations(ids) {
    if (ids.length<=1) return [ids.slice()];
    return ids.flatMap((id,i)=>permutations(ids.filter((_,n)=>n!==i)).map(tail=>[id,...tail]));
  }
  function plans(level) {
    const ids=level.jobs.map(j=>j.id);
    const helpers=[null,...level.jobs.filter(j=>canHelp(level,j)).map(j=>j.id)];
    return permutations(ids).flatMap(order=>helpers.map(helper=>({order,...run(level,order,helper)})))
      .sort((a,b)=> b.onTime-a.onTime || a.late-b.late || a.finish-b.finish || Number(!!a.helper)-Number(!!b.helper));
  }
  return {toys, makeJob, clock, canHelp, run, permutations, plans};
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Workshop;
