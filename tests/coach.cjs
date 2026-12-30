const assert=require('node:assert/strict');
const W=global.Workshop=require('../src/schedule');
const levels=require('../src/levels');
const C=require('../src/coach');
const screenshot=['duck','fox','bunny','penguin'];
const l4=levels[3],l6=levels[5],shot=W.run(l4,screenshot);
assert.match(C.preview(l4,shot),/1 箱.*小黄鸭/);
assert.match(C.explain(l4,shot),/小企鹅/);
assert.match(C.explain(l4,shot),/15:35/);
assert.match(C.stage(l4,shot,35).message,/检修/);
assert.equal(C.stage(l4,shot,55).b.id,'fox');
assert.deepEqual(C.waitBreakdown(l4,shot,shot.rows[2]),{queued:15,gap:0,repair:5});
assert.deepEqual(C.waitBreakdown(l4,shot,shot.rows[3]),{queued:30,gap:0,repair:0});
const pair=W.run(l4,['duck','penguin','fox','bunny']);
assert.equal(pair.rows[1].gap,10);assert.equal(pair.rows[1].repair,20);
assert.match(C.stage(l4,pair,25).message,/10 分钟.*小企鹅.*15 分钟/);
assert.match(C.explain(l4,pair),/10 分钟.*15 分钟/);
const two=W.run(l4,['penguin','duck','bunny','fox']);
assert.match(C.preview(l4,two),/2 箱.*小企鹅.*小黄鸭/);
assert.match(C.explain(l4,two),/小狐狸/);
const l6order=['fox','penguin','whale','duck','pig'];
const onlyAid=W.run(l6,l6order,'whale'), good6=W.run(l6,l6order,'pig');
assert.equal(onlyAid.changes,2);assert.equal(onlyAid.late,10);
assert.match(C.explain(l6,onlyAid),/顺序已经对了.*支援/);
assert.doesNotMatch(C.explain(l6,onlyAid),/减少|同模具/);
assert.equal(C.hint(l6,onlyAid).id,'pig');assert.equal(good6.passed,true);
assert.equal(good6.finish,95);assert.equal(C.compare(l6,good6,onlyAid).summary,'小粉猪从迟到变成准时。');
// 独立验算：保持相对顺序的最长子序列不必拖动，其余各移一次，再按需选择一次支援。
function minActions(p,wins){
  return Math.min(...wins.map(win=>{
    const seq=p.order.map(id=>win.order.indexOf(id)),len=[];
    for(let i=0;i<seq.length;i++){
      len[i]=1;
      for(let j=0;j<i;j++)if(seq[j]<seq[i])len[i]=Math.max(len[i],1+len[j]);
    }
    return seq.length-Math.max(...len)+Number(p.helper!==win.helper);
  }));
}
let count=0,minutes=0,failed=0,steps=0,pass=0,oneStep=0,arrowPresses=0;
for(const [idx,l] of levels.entries()){
  const choices=W.plans(l);const good=choices.filter(o=>o.passed);let maxSteps=0;
  for(const p of choices){
    count++;
    if(p.passed){pass++;assert.equal(C.hint(l,p),null)}else failed++;
    for(const msg of [C.preview(l,p),C.explain(l,p)]){assert.ok(msg);assert.doesNotMatch(msg,/undefined|NaN|null|刚好在.*否则/);}
    if(l.stop){
      const before=p.rows.filter(r=>r.end<=l.stop[0]);
      assert.equal(C.stops(l,p).before.length,before.length);
      assert.ok(C.preview(l,p).includes(before.length+' 箱'));
      for(const job of before)assert.ok(C.preview(l,p).includes(job.name));
      const due=C.explain(l,p).match(/交期 (\d\d:\d\d)，最迟要在 (\d\d:\d\d)/);
      if(due)assert.ok(due[2]<=due[1]&&due[2]<=W.clock(l.stop[0]));
    }
    for(const r of p.rows){
      const expected={queued:0,repair:0,gap:0};
      for(let t=r.built;t<r.packStart;t++){
        if(l.stop&&l.stop[0]<=t&&t<l.stop[1])expected.repair++;
        else if(p.rows.some(x=>x.packStart<=t&&t<x.end))expected.queued++;
        else expected.gap++;
      }
      assert.deepEqual(C.waitBreakdown(l,p,r),expected);
    }
    // 每个工作分钟的字幕与设备面板必须一致，包括检修前来不及开箱的空档。
    for(let t=0;t<p.finish;t++){
      const s=C.stage(l,p,t);minutes++;
      assert.equal(s.stopped,!!l.stop&&t>=l.stop[0]&&t<l.stop[1]);
      assert.equal(s.sent.length,p.rows.filter(r=>r.end<=t).length);
      assert.ok(s.message&&!/undefined|NaN|null/.test(s.message));
      if(s.stopped){assert.equal(s.b,undefined);assert.match(s.message,/检修/);assert.ok(s.message.includes(W.clock(l.stop[1])));}
      if(s.held){assert.equal(s.b,undefined);assert.ok(s.held.built<=t);assert.ok(s.held.packStart>t);assert.ok(s.stopped||s.message.includes(s.held.name));}
      if(s.a&&s.b)assert.notEqual(s.a.id,s.b.id);
    }
    // 跟随屏幕指引，同时检验一次拖动与连续按箭头的走法。
    let round=p,n=0;const seen=new Set();
    let guide=C.hint(l,p),distance=minActions(p,good);
    if(distance===1)oneStep++;
    assert.equal(guide?.distance||0,distance);
    while(!round.passed){
      const order=round.rows.map(r=>r.id),key=order.join('/')+'#'+round.helper;
      assert.ok(!seen.has(key));seen.add(key);
      assert.ok(guide);assert.equal(guide.steps.length,distance-n);
      const advice=guide.steps[0];const text=C.describeStep(advice);
      assert.ok(text.includes(W.toys[advice.id].name));
      assert.equal(C.hint(l,round).distance,distance-n);
      assert.ok(++n<=l.jobs.length);steps++;
      if(advice.type==='assist'){
        assert.ok(W.canHelp(l,l.jobs.find(j=>j.id===advice.id)));
        assert.notEqual(round.helper,advice.id);
        guide=C.follow(guide,advice.id,null);
        round=W.run(l,order,advice.id);
      }else{
        assert.equal(order[advice.from],advice.id);assert.notEqual(advice.from,advice.to);
        assert.ok(text.includes('第 '+(advice.from+1)+' 位'));assert.ok(text.includes('第 '+(advice.to+1)+' 位'));
        const drag=C.follow(guide,advice.id,advice.to);
        for(let pos=advice.from;pos!==advice.to;){
          assert.equal(guide.steps[0].from,pos);
          pos+=Math.sign(advice.to-pos);arrowPresses++;
          guide=C.follow(guide,advice.id,pos);
        }
        assert.deepEqual(guide,drag);
        order.splice(advice.to,0,...order.splice(advice.from,1));
        round=W.run(l,order,round.helper);
      }
      assert.equal(round.passed,!guide);
    }
    assert.equal(distance,n);
    maxSteps=Math.max(maxSteps,n);
    // 双向和原样重跑都要给出正确的发货时间变化，比较依据是订单 ID 而非队列位置。
    for(const prev of [good[0],p]){
      const d=C.compare(l,p,prev);
      for(const {r,was,delta} of d.rows){assert.equal(r.id,was.id);assert.equal(delta,was.end-r.end)}
      const idle=q=>{let m=0;for(let t=0;t<q.finish;t++)if(!(l.stop&&t>=l.stop[0]&&t<l.stop[1])&&!q.rows.some(r=>r.packStart<=t&&t<r.end))m++;return m};
      assert.equal(d.diff,idle(prev)-idle(p));
    }
  }
  console.log('第',idx+1,'关',choices.length,'种排法，可通关',good.length,'种，最多',maxSteps,'步提示');
}
assert.equal(count,1398);assert.equal(pass,8);assert.equal(failed,1390);
console.log({count,pass,failed,steps,minutes,oneStep,arrowPresses});
