const assert=require('node:assert/strict');
const W=global.Workshop=require('../src/schedule.js');
const levels=require('../src/levels.js');
assert.throws(()=>W.run(levels[4],levels[4].jobs.map(j=>j.id),'pig'),/支援对象无效/);
let total=0, playable=0;
for(const [index,l] of levels.entries()){
  const choices=W.plans(l), legal=choices.filter(p=>!p.helper||p.rows.find(j=>j.id===p.helper).pack>5);
  const good=legal.filter(p=>p.passed);
  assert.equal(good.length,[1,2,1,1,2,1][index]);
  assert.equal(new Set(choices.map(p=>p.order.join(',')+'+'+p.helper)).size,choices.length);
  assert.equal(choices.length,[6,24,24,24,600,720][index]);
  assert.equal(W.run(l,l.jobs.map(j=>j.id)).passed,false);
  for(const p of choices){
    let made=0,wrapped=0,prev=null,over=0,tardy=0;
    for(const r of p.rows){
      // 与游戏直接计算法独立，按分钟推进，并逐分钟检查是否有连续的打包窗口。
      while(made<r.ready)made++;
      if(l.change&&prev&&prev.mold!==r.mold)made+=l.change;
      assert.equal(r.start,made);made+=r.build;assert.equal(r.built,made);
      const duration=r.id===p.helper?Math.max(5,r.pack-l.help):r.pack;
      while(wrapped<made||Array.from({length:duration},(_,offset)=>wrapped+offset).some(t=>l.stop&&t>=l.stop[0]&&t<l.stop[1]))wrapped++;
      assert.equal(r.queued+r.gap+r.repair,wrapped-made);
      assert.equal(r.earliest,made+r.queued);
      assert.equal(r.gap+r.repair,r.delayed);
      assert.equal(r.packStart,wrapped);wrapped+=duration;assert.equal(r.end,wrapped);
      if(wrapped>r.due){over++;tardy+=wrapped-r.due}
      prev=r;
    }
    assert.equal(wrapped,p.finish);assert.equal(p.late,tardy);assert.equal(p.onTime,l.jobs.length-over);assert.equal(!over,p.passed);
  }
  total+=choices.length;playable+=legal.length;
  console.log(index+1,l.badge,'可操作组合',legal.length,'通关',good.length,'示例',good[0].rows.map(r=>r.name).join('→'),good[0].helper||'',W.clock(good[0].finish));
}
assert.throws(()=>W.run(levels[0],['duck','duck','penguin']));assert.throws(()=>W.run(levels[0],['duck','fox','penguin'],'duck'));
assert.deepEqual(W.run(levels[0],['fox','duck','penguin']).rows.map(r=>r.late),[0,10,0]);
assert.deepEqual(W.run(levels[0],['duck','fox','penguin']).rows.map(r=>r.end),[35,40,60]);
assert.equal(total,1398);assert.equal(playable,1398);
console.log('通过逐分钟复核',total,'个模拟组合，其中界面可操作',playable,'个。');
