const LastCall=(()=>{
  const choices=[
    {title:'保住急单',goal:'狐狸必须准时，在此前提下让总迟到最少。',
      ending:'开场的狐狸',story:'小狐狸赶上了开幕表演。小黄鸭晚了 10 分钟，店员把它的合影挪到了第二场。'},
    {title:'总迟到最少',goal:'把三箱各自晚的分钟数加起来，让这个数最小。',
      ending:'迟到五分钟',story:'小黄鸭和小企鹅都按时发走了。小狐狸晚了 5 分钟，赶上了谢幕时的合影。'}
  ];
  const makeLevel=()=>{
    const original=Shifts[0];
    return {jobs:original.jobs.map(job=>job.id===original.urgent?{...job,due:job.due-5}:{...job}),urgent:original.urgent};
  };
  function assess(order,policy){
    const level=makeLevel();
    const result=Workshop.run(level,order);
    const meets=plan=>policy===1||!plan.rows.find(row=>row.id===level.urgent).late;
    const possible=Workshop.plans(level).filter(meets);
    const best=Math.min(...possible.map(plan=>plan.late));
    const kept=meets(result);
    const accepted=kept&&result.late===best;
    const title=accepted?choices[policy].ending:kept?'还能再省点时间':'急单没赶上车';
    const feedback=!kept?'你答应先保住狐狸。它要组装 25 分钟、打包 5 分钟，15:35 发车，留给它等的时间只有 5 分钟。':
      result.late>best?`还可以少等 ${result.late-best} 分钟。${policy===0?'狐狸后面，谁的车更早开？':'打包时间长的那箱，能不能先上？'}`:choices[policy].story;
    return {result,best,accepted,feedback,title};
  }
  function show({openPanel,record,unlocked}){
    const level=makeLevel();
    let selected=unlocked[0]&&!unlocked[1]?1:0, order=[];
    const face=id=>Art.svg('0 0 100 100',Art.toy(id));
    const icon=Art.icon;
    const toy=id=>level.jobs.find(job=>job.id===id);
    openPanel('番外 · 改签来电','<section id="call"></section>');
    const root=document.getElementById('call');
    function render(){
      const chosen=choices[selected];
      const tabs=choices.map((choice,index)=>`<button data-policy="${index}" aria-pressed="${selected===index}">${choice.title}${unlocked[index]?icon('check',15):''}</button>`).join('');
      const toys=level.jobs.map(job=>{
        const rank=order.indexOf(job.id)+1;
        return `<button class="pickToy" data-pick="${job.id}" style="--paint:${job.light}" aria-label="选择${job.name}" ${rank?'disabled':''}>
          ${rank?'<span>'+rank+'</span>':''}${face(job.id)}<b>${job.name}</b><strong>最晚 ${Workshop.clock(job.due)}</strong><small>组装 ${job.build} 分<br>打包 ${job.pack} 分</small></button>`;
      }).join('');
      const line=level.jobs.map((job,index)=>order[index]?toy(order[index]).name:'第 '+(index+1)+' 箱').join(' → ');
      root.innerHTML=`<div class="phone"><b>风车小铺　·　14:59</b><p>“狐狸的车从 15:40 改到了 <strong>15:35</strong>，还保得住吗？”</p></div>
        <p class="brief">15:00 开工，六种顺序都有人迟到。你要先守住哪个承诺？</p>
        <div class="policies">${tabs}</div><p class="goal">${chosen.goal}</p>
        <div class="toyChoice">${toys}</div><div class="placed" aria-live="polite">${line}</div>
        <div class="callActions"><button data-step="undo" class="minor" ${order.length?'':'disabled'}>撤回</button><button data-step="send" class="mainBtn" ${order.length===3?'':'disabled'}>${order.length===3?'按承诺发货':'点选第 '+(order.length+1)+' 箱'}</button></div>`;
    }
    function reveal(){
      if(order.length!==3)return;
      const {result,accepted,feedback,title}=assess(order,selected);
      const chosen=choices[selected];
      if(accepted){unlocked[selected]=true;record();}
      const rows=result.rows.map(row=>`<div class="slipLine"><div class="footerName">${face(row.id)}${row.name}</div><time>${Workshop.clock(row.due)}</time><time>${Workshop.clock(row.end)}</time><span class="${row.late?'badText':'good'}">${row.late?'晚 '+row.late+' 分':'准时'}</span></div>`).join('');
      const both=unlocked.every(Boolean);
      const next=accepted?choices[1-selected]:chosen;
      root.innerHTML=`<div class="callReceipt"><div class="phone"><b>目标 · ${chosen.title}　${result.onTime}/3 单准时</b><h3>${title} · 合计晚 ${result.late} 分钟</h3></div>
        <div class="slip"><div class="slipHead"><span>订单</span><span>最晚</span><span>发出</span><span>结果</span></div>${rows}</div>
        <div class="finding ${accepted?'solved':''}"><h4>${accepted?'承诺兑现 · 收到回信':'再排一次'}</h4><p>${feedback}</p></div>
        <p class="brief">${both&&accepted?'两封回信都收到了。保住狐狸，黄鸭就晚 10 分钟。让狐狸晚 5 分钟，三箱合计能少晚 5 分钟。':accepted?'同一批玩具，换个承诺会发生什么？':'番外可以反复尝试，不影响六关成绩。'}</p>
        <div class="callActions"><button data-act="total" class="minor">回玩具街</button><button data-step="again" class="mainBtn" data-next="${accepted?1-selected:selected}">${accepted?'试试'+next.title:'重新排单'}</button></div></div>`;
      root.querySelector('[data-step="again"]').focus({preventScroll:true});
    }
    root.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if(!button||button.disabled||button.dataset.act)return;
      if(button.dataset.step==='send'){reveal();return;}
      if(button.hasAttribute('data-policy'))selected=Number(button.dataset.policy);
      else if(button.dataset.step==='again'){selected=Number(button.dataset.next);order=[];}
      else if(button.dataset.step==='undo')order.pop();
      else if(button.dataset.pick&&!order.includes(button.dataset.pick))order.push(button.dataset.pick);
      render();
      const focus=button.hasAttribute('data-policy')?root.querySelector('[aria-pressed="true"]'):root.querySelector('.pickToy:enabled, [data-step="send"]:enabled');
      focus?.focus({preventScroll:true});
    });
    render();
  }
  return {assess,show,makeLevel};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=LastCall;
