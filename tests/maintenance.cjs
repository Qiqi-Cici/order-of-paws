const assert=require('node:assert/strict');
const W=global.Workshop=require('../src/schedule');
const shifts=require('../src/levels');
const l=shifts[3], current=['duck','fox','bunny','penguin'];
const actual=W.run(l,current).rows;
console.table(actual.map(r=>({订单:r.name,组装完成:W.clock(r.built),打包开始:W.clock(r.packStart),发出:W.clock(r.end),晚几分:r.late})));
assert.deepEqual(actual.map(r=>r.end),[25,70,90,105]);
assert.equal(actual[0].late,0);
assert.equal(actual[1].packStart,55);
const good=W.run(l,['penguin','duck','fox','bunny']);
assert.deepEqual(good.rows.map(r=>r.end),[25,35,70,90]);
assert.ok(good.passed);
for(const level of shifts.filter(s=>s.stop)){
 const [start,end]=level.stop;
 for(const offset of [-1,0,1]){
  const trial={stop:level.stop,jobs:[W.makeJob(['duck',start-10+offset,10,start])]};
  const r=W.run(trial,['duck']).rows[0];
  assert.equal(r.end,offset<=0?start+offset:end+10);assert.equal(r.late,offset<=0?0:end+10-start);
 }
 console.log('检修提示',level.rule);
 assert.doesNotMatch(level.rule,/刚好在.*否则/,'提前完成也能立即发货，不能只写刚好完成');
 assert.ok(level.rule.includes(W.clock(start))&&level.rule.includes(W.clock(end)),'说明必须包含实际检修时间');
 assert.match(level.rule,/不晚于|含.*整|或更早|最迟|之前.*含|及以前/,'要写清刚好到点和提前完成');
}
console.log('检修边界、截图排法、过关排法和规则提示一致');
