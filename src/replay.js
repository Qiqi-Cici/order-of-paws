const Replay = (()=>{
  const benchCache=new WeakMap();
  const orderOf=plan=>plan.rows.map(row=>row.id);
  const same=(left,right)=>left.helper===right.helper&&left.rows.every((row,index)=>row.id===right.rows[index].id);
  function rivals(level,plan,previous){
    if(!benchCache.has(level))benchCache.set(level,new Map());
    const cache=benchCache.get(level);
    if(!cache.has(plan.helper)){
      const sorted=field=>level.jobs.slice().sort((left,right)=>left[field]-right[field]).map(job=>job.id);
      const compare=order=>Workshop.run(level,order,plan.helper);
      const earliest=Workshop.permutations(level.jobs.map(job=>job.id)).map(compare)
        .sort((left,right)=>left.finish-right.finish||right.onTime-left.onTime||left.late-right.late)[0];
      cache.set(plan.helper,[
        {name:'交期优先',rule:'交期越早越靠前，同一交期按原顺序。',plan:compare(sorted('due'))},
        {name:'最早收工',rule:'先选收工最早的排法，若并列，优先保住更多订单。',plan:earliest},
        {name:'短单优先',rule:'按组装时间从短到长排列。',plan:compare(sorted('build'))}
      ]);
    }
    const [urgent,fast,short]=cache.get(plan.helper);
    const choices=[urgent,fast];
    if(choices.every(option=>same(plan,option.plan)))choices.push(short);
    if(plan.helper)choices.push({name:'取消支援',rule:'保持本轮顺序，让打包机独自完成所有订单。',plan:Workshop.run(level,orderOf(plan))});
    if(previous&&!same(plan,previous))choices.push({name:'上轮排法',rule:'回看上轮实际采用的顺序和支援。',plan:previous});
    return choices.map(choice=>({...choice,identical:same(plan,choice.plan)}));
  }
  function match(level,player,opponent){
    const finish=Math.max(player.finish,opponent.finish);
    const moments=new Set([0,finish,...(level.stop||[])]);
    for(const plan of [player,opponent]){
      for(const row of plan.rows){
        for(const time of [row.arrive,row.start,row.built,row.packStart,row.end,row.due])if(time<=finish)moments.add(time);
      }
    }
    const changes=player.rows.map(row=>({row,other:opponent.rows.find(job=>job.id===row.id)}));
    const turning=changes.filter(({row,other})=>!!row.late!==!!other.late).sort((left,right)=>left.row.due-right.row.due)[0];
    const shifted=changes.filter(({row,other})=>row.end!==other.end)
      .sort((left,right)=>Math.abs(right.row.end-right.other.end)-Math.abs(left.row.end-left.other.end))[0];
    const focus=turning||shifted;
    const pivot=turning?turning.row.due:shifted?Math.min(shifted.row.end,shifted.other.end):finish;
    let insight='两条线每箱的发货时间都相同。';
    if(same(player,opponent))insight='你的顺序和支援与这套排法一致。切换另一种排法试试。';
    else if(focus){
      const {row,other}=focus;
      const when=job=>Workshop.clock(job.end)+(job.late?' 发，晚 '+job.late+' 分钟':job.end===job.due?' 压线发出':' 提前发出');
      insight=`${row.name}要赶 ${Workshop.clock(row.due)} 的车。你 ${when(row)}，对方 ${when(other)}。`;
    }
    const gap=player.onTime-opponent.onTime;
    const delta=opponent.finish-player.finish;
    const result=(gap?'你'+(gap>0?'多':'少')+' '+Math.abs(gap)+' 单准时':'准时单数相同')+'，'+(delta?(gap?'':'你')+(delta>0?'早':'晚')+' '+Math.abs(delta)+' 分钟收工':'同时收工')+'。';
    return {player,opponent,finish,pivot,focus:focus?.row.id,insight,result,moments:[...moments].sort((left,right)=>left-right)};
  }
  function snapshot(level,plan,time){
    const state=Coach.stage(level,plan,Math.min(time,plan.finish));
    const build=state.a?.name||(state.missing?'等料':state.setup?'换模':'已完成');
    const pack=state.b?.name||(time>=plan.finish?'已发完':state.stopped?'检修':state.held?'等检修结束':'等来件');
    const late=plan.rows.filter(row=>row.late&&time>=row.due).length;
    return {build,pack,late,sent:state.sent.length};
  }
  return {rivals,match,snapshot};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Replay;
