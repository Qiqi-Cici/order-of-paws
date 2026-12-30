const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const Workshop=global.Workshop=require('../src/schedule');
const Shifts=global.Shifts=require('../src/levels');
const Coach=global.Coach=require('../src/coach');
const Showcase=require('../src/showcase');
const Replay=require('../src/replay');
const LastCall=require('../src/call');
const original=JSON.stringify(Shifts);
const allChoices=Shifts.map(Workshop.plans);
const expected=[[0,0,1],[2,2,0],[1,1,0],[1,1,0],[0,2,3],[0,1,1]];
const limits=[40,25,10,60,10,40];
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const game=read('dist/index.html');
for(const file of fs.readdirSync(path.join(__dirname,'../src')).filter(name=>/\.(js|css)$/.test(name))){
  assert.ok(game.includes(read('src/'+file)),file+' 未进入本次构建');
}
assert.doesNotMatch(game,/\b(?:fetch|XMLHttpRequest|WebSocket)\s*\(|<(?:script|link|img)[^>]+(?:href|src)=["']https?:/i);
assert.equal(game.match(/function sharePanel\(/g).length,1);
for(const phrase of ['保存下班报告','猫爪玩具厂-下班报告.png','猫爪玩具厂-第','data-kind="total"',"case 'share':sharePanel(b.dataset.kind==='total')",'双线回放','厂长加试','改签来电','每台机器一次做一单','拖动生产时钟']){
  assert.ok(game.includes(phrase),phrase);
}
function manual(level,order,helper){
  let built=0,end=0,prior=null,miss=0,late=0;
  const shipment=[];
  for(const id of order){
    const job=level.jobs.find(item=>item.id===id);
    while(built<job.ready)built++;
    if(prior&&prior!==job.mold)built+=level.change||0;
    prior=job.mold;
    built+=job.build;
    const duration=Math.max(5,job.pack-(helper===id?level.help:0));
    while(end<built||Array.from({length:duration},(_,index)=>end+index).some(time=>level.stop&&level.stop[0]<=time&&time<level.stop[1]))end++;
    end+=duration;shipment.push(end);
    if(end>job.due){miss++;late+=end-job.due;}
  }
  return {miss,late,end,shipment};
}
let variants=0,samples=0,matchups=0,perMinute=0;
for(const [index,level] of Shifts.entries()){
  const {shop,options,answer}=Showcase.investigate(index);
  assert.equal(answer.value,limits[index]);
  assert.deepEqual(options.map(option=>option.count),expected[index]);
  for(let value=shop.times[0];value<=shop.times.at(-1);value++){
    const scenario=Showcase.explore(index,value);
    const feasible=shop.best==='min'?value>=limits[index]:value<=limits[index];
    assert.equal(scenario.count>0,feasible);
    const changed=structuredClone(level);shop.change(changed,value);
    const results=allChoices[index].map(plan=>manual(changed,plan.order,plan.helper));
    assert.equal(results.filter(plan=>!plan.miss).length,scenario.count);
    const closest=results.sort((left,right)=>left.miss-right.miss||left.late-right.late||left.end-right.end)[0];
    assert.deepEqual([scenario.best.onTime,scenario.best.late,scenario.best.finish],[level.jobs.length-closest.miss,closest.late,closest.end]);
    perMinute+=results.length;
  }
  assert.throws(()=>Showcase.explore(index,shop.times[0]-1),RangeError);
  const tooFar=limits[index]+(shop.best==='min'?-1:1);
  for(const choice of [...options,{value:tooFar,count:0}]){
    const changed=structuredClone(level);shop.change(changed,choice.value);
    let feasible=0;
    for(const plan of allChoices[index]){
      const result=manual(changed,plan.order,plan.helper);
      const direct=Workshop.run(changed,plan.order,plan.helper);
      assert.deepEqual(result.shipment,direct.rows.map(row=>row.end));
      assert.equal(result.late,direct.late);
      if(!result.miss)feasible++;
      if(choice.best)variants++;
    }
    assert.equal(feasible,choice.count);
    if(choice.best){
      assert.equal(choice.total,allChoices[index].length);
      assert.equal(choice.best.passed,feasible>0);
    }
  }
  for(const plan of allChoices[index]){
    const competitors=Replay.rivals(level,plan,allChoices[index][0]);
    const [early,fast]=competitors;
    const ranked=level.jobs.slice().sort((left,right)=>left.due-right.due);
    assert.deepEqual(early.plan.rows.map(job=>job.id),ranked.map(job=>job.id));
    const pool=allChoices[index].filter(item=>item.helper===plan.helper);
    assert.equal(fast.plan.finish,Math.min(...pool.map(item=>item.finish)));
    assert.equal(fast.plan.onTime,Math.max(...pool.filter(item=>item.finish===fast.plan.finish).map(item=>item.onTime)));
    assert.equal(early.plan.helper,plan.helper);assert.equal(fast.plan.helper,plan.helper);
    if(plan.helper){
      const solo=competitors.find(item=>item.name==='取消支援').plan;
      assert.equal(solo.helper,null);assert.deepEqual(solo.rows.map(row=>row.id),plan.order);
    }
    for(const opponent of competitors){
      const round=Replay.match(level,plan,opponent.plan);
      assert.ok(round.moments.includes(round.pivot));
      assert.equal(round.moments[0],0);assert.equal(round.moments.at(-1),Math.max(plan.finish,opponent.plan.finish));
      assert.ok(round.moments.every((time,position)=>position===0||time>round.moments[position-1]));
      assert.doesNotMatch(round.insight+round.result,/undefined|NaN|null/);
      if(round.focus)assert.ok(round.insight.includes(Workshop.toys[round.focus].name));
      matchups++;
    }
    for(let time=0;time<=plan.finish;time++){
      const current=Replay.snapshot(level,plan,time);
      const build=plan.rows.find(row=>row.start<=time&&time<row.built);
      const pack=plan.rows.find(row=>row.packStart<=time&&time<row.end);
      assert.equal(current.sent,plan.rows.filter(row=>row.end<=time).length);
      if(build)assert.equal(current.build,build.name);
      if(pack)assert.equal(current.pack,pack.name);
      if(time===plan.finish)assert.equal(current.pack,'已发完');
      if(level.stop&&time>=level.stop[0]&&time<level.stop[1])assert.equal(current.pack,'检修');
      samples++;
    }
  }
}
const open=allChoices[0][0];
const [priority,quickest]=Replay.rivals(Shifts[0],open);
assert.equal(Replay.match(Shifts[0],open,priority.plan).pivot,50);
assert.equal(Replay.match(Shifts[0],open,quickest.plan).pivot,40);
assert.equal(quickest.plan.finish,55);assert.equal(quickest.plan.late,15);assert.equal(priority.plan.late,10);
const challenge=LastCall.makeLevel();
assert.equal(challenge.jobs[0].due,35);
for(const policy of [0,1]){
  const valid=[];
  for(const plan of allChoices[0]){
    const outcome=LastCall.assess(plan.order,policy),reference=manual(challenge,plan.order,null);
    assert.equal(outcome.result.late,reference.late);
    assert.equal(outcome.title==='急单没赶上车',policy===0&&outcome.result.rows.find(row=>row.id===challenge.urgent).late>0);
    assert.ok(reference.miss>0);
    if(outcome.accepted)valid.push([plan.order,outcome.best]);
  }
  assert.deepEqual(valid,policy===0?[[['fox','duck','penguin'],10]]:[[['duck','fox','penguin'],5]]);
}
for(let mask=0;mask<64;mask++){
  const scores=Shifts.map((_,index)=>mask&(1<<index)?index%3+1:null);
  const report=Showcase.summary(scores,Shifts.map(()=>true));
  assert.equal(report.complete,mask===63);assert.equal(report.stamps,report.lit);
  assert.equal(report.boxes,Shifts.filter((_,index)=>scores[index]).flatMap(level=>level.jobs).length);
  for(const item of report.windows)assert.equal(item.tip,item.score?Shifts[item.index].concept:'等待第一批玩具');
}
assert.equal(Showcase.summary([3,3,3,3,3,3],[]).boxes,25);
assert.equal(original,JSON.stringify(Shifts));
assert.equal(variants,4194);
assert.equal(perMinute,15378);
console.log('逐分钟实验 66 个取值覆盖',perMinute,'种组合，均与独立验算一致。');
console.log('加试',variants,'种排法和 6 个相邻分钟边界通过。双线回放',matchups,'组，含收工时刻',samples,'次快照。番外 12 种选择、64 种橱窗进度及成品版本检查通过。');
