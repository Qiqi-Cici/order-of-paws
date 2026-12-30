const Showcase=(()=>{
  const shops=[
    {id:'fox',name:'风车小铺',reply:'风车小铺来信「狐狸压线赶上了！小黄鸭还早走了 15 分钟。」',
     question:'小狐狸想改签更早一班车。三箱都准时的前提下，它最早能赶上哪一班？',
     field:'狐狸发车',times:[30,35,40],best:'min',clock:true,
     change:(level,value)=>{level.jobs.find(job=>job.id==='fox').due=value;},
     reason:'狐狸排第一，最快 15:30 能走，但黄鸭就迟到了。让黄鸭先打包，狐狸最早能在 15:40 走，三箱全保住。'},
    {id:'whale',name:'海风书店',reply:'海风书店来信「鲸鱼尾巴装上啦！今晚的海底故事会，可以开场了。」',
     question:'尾巴配件的车堵在路上。配件最晚几点到厂，四箱还能全部准时发出？',
     field:'配件到厂',times:[20,25,30],best:'max',clock:true,
     change:(level,value)=>{level.jobs.find(job=>job.id==='whale').ready=value;},
     reason:'前两单组装刚好用完 25 分钟。配件晚到 5 分钟，最后的小狐狸就会错过 16:10 的车。'},
    {id:'duck',name:'池塘商店',reply:'池塘商店来信「同模具的黄鸭和鲸鱼都赶上了。我们把它们摆在同一扇窗里。」',
     question:'换模师傅想多留点时间校准。每次换模最多能用几分钟，还能让四箱都准时？',
     field:'换模用时',times:[5,10,15],best:'max',
     change:(level,value)=>{level.change=value;},
     reason:'圆模两单先连着做，方模两单再连着做。只换一次模也只有 10 分钟余量，再多 5 分钟，小企鹅就晚了。'},
    {id:'penguin',name:'雪花屋',reply:'雪花屋来信「小企鹅先出发，小黄鸭正好踩着检修铃声走。」',
     question:'打包机仍在 15:35 停机检修。最晚几点复工，四箱还能全部准时发出？',
     field:'打包机复工',times:[55,60,65],best:'max',clock:true,
     change:(level,value)=>{level.stop[1]=value;},
     reason:'检修前送走两箱，狐狸和白兔还要连续打包 35 分钟。从 16:35 往前算，16:00 复工恰好够用。'},
    {id:'bunny',name:'月亮邮局',reply:'月亮邮局来信「你替前面的订单省了时间，排在后面的信使也赶上车了。」',
     question:'帮手只能帮一箱，打包至少要 5 分钟。他至少得能省几分钟，五箱才有机会都准时？',
     field:'支援上限',times:[5,10,15],best:'min',
     change:(level,value)=>{level.help=value;},
     reason:'白兔要赶 15:30 的车，企鹅要赶 15:35 的车。第一箱最早 15:10 组装好，两箱共有 25 分钟可打包，比原本所需的 35 分钟少 10 分钟。'},
    {id:'pig',name:'星光剧场',reply:'星光剧场来信「16:35，最后一箱上了车。小粉猪今晚能登台啦！」',
     question:'打包机要提前停机，仍在 16:00 恢复。最早几点允许停机，五箱还能都准时？',
     field:'打包机停机',times:[35,40,45],best:'min',clock:true,
     change:(level,value)=>{level.stop[0]=value;},
     reason:'狐狸和企鹅要在检修前发出。帮手留给末班车上的小粉猪，前两箱恰好在 15:40 发完，这一刻就能停机。'}
  ];
  const scenarios=new Map(),trials=new Map();
  function explore(index,value){
    const shop=shops[index],source=Shifts[index];
    if(!shop||!Number.isInteger(value)||value<shop.times[0]||value>shop.times.at(-1))throw new RangeError('超出本关实验范围');
    const key=index+'-'+value;
    if(!trials.has(key)){
      const level={...source,jobs:source.jobs.map(job=>({...job})),stop:source.stop?.slice()};
      shop.change(level,value);
      const plans=Workshop.plans(level);
      trials.set(key,{value,label:shop.clock?Workshop.clock(value):value+' 分钟',best:plans[0],count:plans.filter(plan=>plan.passed).length,total:plans.length});
    }
    return trials.get(key);
  }
  function investigate(index){
    if(scenarios.has(index))return scenarios.get(index);
    const shop=shops[index];
    const options=shop.times.map(value=>explore(index,value));
    const feasible=options.filter(choice=>choice.count);
    const answer=shop.best==='min'?feasible[0]:feasible.at(-1);
    const result={shop,options,answer};
    scenarios.set(index,result);
    return result;
  }
  function summary(best,seals){
    const windows=shops.map((shop,index)=>{
      const score=best[index]||0;
      const stamped=score>0&&seals[index]===true;
      return {...shop,index,score,stamped,tip:score?Shifts[index].concept:'等待第一批玩具'};
    });
    return {windows,complete:windows.every(item=>item.score),lit:windows.filter(item=>item.score).length,
      boxes:windows.reduce((sum,item)=>sum+(item.score?Shifts[item.index].jobs.length:0),0),
      score:windows.reduce((sum,item)=>sum+item.score,0),stamps:windows.filter(item=>item.stamped).length};
  }
  return {shops,explore,investigate,summary};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Showcase;
