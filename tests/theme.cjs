const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const W=global.Workshop=require('../src/schedule.js'),A=require('../src/art.js'),L=require('../src/levels.js'),C=require('../src/coach.js');
const html=fs.readFileSync(path.resolve(__dirname,'../dist/index.html'),'utf8');
const instructions=html.slice(html.indexOf('function helpPanel()'),html.indexOf('function totalPanel()'));
for(const phrase of ['打包支援 · 第 5、6 关','开工前','每轮只能帮一单','最多省 10 分钟','最少要 5 分钟','「已最短」','「支援」可转移','「已帮」可取消','不扣星']){
  assert.ok(instructions.includes(phrase),'玩法说明缺少 '+phrase);
}
assert.deepEqual(L.flatMap((l,i)=>l.help?[i+1]:[]),[5,6]);
for(const level of L.filter(l=>l.help)){
  const order=level.jobs.map(j=>j.id);
  for(const job of level.jobs){
    assert.equal(W.canHelp(level,job),job.pack>5);
    if(!W.canHelp(level,job))continue;
    const p=W.run(level,order,job.id);
    for(const r of p.rows){
      assert.equal(r.length,r.id===job.id?Math.max(5,r.pack-10):r.pack);
      assert.equal(r.built-r.start,r.build);
    }
  }
}
const legacy=/小?火箭|机器人|小?火车|急单来了|跳跳兔|\brocket\b|\bbot\b|\btrain\b|undefined\/|\[object Object\]/;
assert.doesNotMatch(html,legacy);
assert.ok(html.includes('<title>猫爪玩具厂</title>')&&html.includes('猫爪玩具厂-第')&&html.includes('先做哪一单？'));
assert.equal(new Set(Object.values(W.toys).map(j=>j.name)).size,6);
assert.deepEqual(Object.values(W.toys).map(j=>j.name),['小狐狸','小黄鸭','小企鹅','小鲸鱼','小白兔','小粉猪']);
const used=new Set();let n=0;
for(const [index,l] of L.entries()){
 for(const job of l.jobs){
   used.add(job.id);assert.ok(W.toys[job.id]);assert.equal(job.name,W.toys[job.id].name);
   assert.ok(A.toy(job.id).includes('<path'));assert.doesNotMatch(A.toy(job.id),/undefined|NaN/);
 }
 for(const p of W.plans(l)){
    n++;
    const strings=[C.preview(l,p),C.explain(l,p)];
    const hints=C.hint(l,p);if(hints)strings.push(hints.text,...hints.steps.map(C.describeStep));
    for(const t of strings){assert.doesNotMatch(t,legacy);assert.doesNotMatch(t,/undefined|NaN/);}
    if(index>0)assert.doesNotMatch(strings.join(''),/急单/);
 }
}
assert.equal(used.size,6);assert.equal(n,1398);
console.log('动物名称、关卡、图形、标题、战报文件名和提示检查通过。',n,'种排法。');
