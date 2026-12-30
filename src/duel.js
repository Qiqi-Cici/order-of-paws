const Duel=(()=>{
  const {icon,toy,svg}=Art;
  const {clock}=Workshop;
  const picture=id=>svg('0 0 100 100',toy(id));
  function track(level,plan,round,title,side){
    const segment=(from,to,label,content,style='',color='transparent')=>{
      const description=label+' '+clock(from)+'–'+clock(to);
      return `<span class="strip ${style}" title="${description}" aria-label="${description}" style="left:${100*from/round.finish}%;width:${100*(to-from)/round.finish}%;--fill:${color}">${content}</span>`;
    };
    const lane=packing=>{
      const task=packing?'打包':'组装';
      const stop=packing&&level.stop?segment(...level.stop,'停机检修','修','pause'):'';
      const bars=plan.rows.map(row=>{
        const from=packing?row.packStart:row.start, to=packing?row.end:row.built;
        let before='';
        if(!packing&&row.wait)before+=segment(row.arrive-row.wait,row.arrive,'等料','等','wait');
        if(!packing&&row.setup)before+=segment(row.arrive,row.start,'换模','换','swap');
        if(packing&&row.gap)before+=segment(row.earliest,row.earliest+row.gap,'等待检修','','wait');
        const style=(row.id===round.focus?'focusJob ':'')+(packing&&row.late?'missed':'');
        return before+segment(from,to,row.name+task,picture(row.id),style,row.color);
      }).join('');
      return `<div class="reel"><b>${task}</b>${stop}${bars}</div>`;
    };
    const help=level.help?(plan.helper?'支援'+Workshop.toys[plan.helper].name:'无支援'):'';
    return `<section class="contender ${side}">
      <div class="duelTitle"><strong>${title}</strong><small>${help}</small><span>${plan.onTime}/${plan.rows.length} 准时 · ${clock(plan.finish)} 收工</span></div>
      <div class="reels">${lane(false)}${lane(true)}<div class="needle"></div></div>
      <div class="nowPlaying"></div></section>`;
  }
  function show({level,plan,previous},openPanel){
    const choices=Replay.rivals(level,plan,previous);
    const initial=Math.max(0,choices.findIndex(choice=>!choice.identical));
    const tabs=choices.map((choice,index)=>`<button data-rival="${index}">${choice.name}</button>`).join('');
    const transport=(type,label,content)=>`<button data-seek="${type}" aria-label="${label}" title="${label}">${content}</button>`;
    openPanel('双线回放',`<section id="duel">
      <div class="rivals" role="group" aria-label="选择对手">${tabs}</div><p id="rivalRule"></p>
      <div id="courts"></div>
      <div class="timelineControl"><output id="duelClock" for="seekTime" aria-live="off"></output><input id="seekTime" type="range" min="0" step="1" aria-label="拖动回放时钟"></div>
      <div class="transport">${transport('prev','上一时刻',icon('left'))}${transport('play','播放回放','播放')}
      ${transport('next','下一时刻',icon('left'))}${transport('pivot','跳到关键时刻','关键时刻')}${transport('end','跳到收工','收工')}</div>
      <div id="verdict"></div></section>`);
    const root=document.getElementById('duel');
    const element=selector=>root.querySelector(selector);
    const seek=element('#seekTime');
    const play=element('[data-seek="play"]');
    const modal=root.closest('dialog');
    const abort=new AbortController();
    const options={signal:abort.signal};
    let round,animation=null,minute,tracks;
    function draw(time){
      minute=Math.max(0,Math.min(round.finish,Math.floor(time)));
      seek.value=minute;
      seek.setAttribute('aria-valuetext',clock(minute));
      element('#duelClock').textContent=clock(minute);
      root.style.setProperty('--needle',100*minute/round.finish+'%');
      for(const line of tracks){
        const state=Replay.snapshot(level,line.plan,minute);
        line.status.innerHTML=`<span>组装 · ${state.build}</span><span>打包 · ${state.pack}</span><span>已发 ${state.sent} 箱</span>`;
      }
      element('[data-seek="prev"]').disabled=minute===0;
      element('[data-seek="next"]').disabled=minute===round.finish;
    }
    function pause(){
      if(animation!==null)cancelAnimationFrame(animation);
      animation=null;
      const label=minute===round.finish?'重播':minute===0?'播放':'从头播放';
      play.textContent=label;
      play.title=label;
      play.setAttribute('aria-label',label==='重播'?'重新播放':label);
    }
    function start(){
      if(animation!==null){stopAt(minute);return;}
      if(minute===round.finish||play.textContent==='从头播放')draw(0);
      const began=performance.now(),startMinute=minute;
      play.textContent='暂停';play.title='暂停';play.setAttribute('aria-label','暂停回放');
      function advance(now){
        if(!root.isConnected||!modal.open){dispose();return;}
        const time=startMinute+(now-began)*round.finish/10000;
        if(Math.floor(time)!==minute)draw(time);
        if(minute>=round.finish){pause();return;}
        animation=requestAnimationFrame(advance);
      }
      animation=requestAnimationFrame(advance);
    }
    function stopAt(time,fromStart=false){
      draw(time);pause();
      if(!fromStart&&minute>0&&minute<round.finish){play.textContent='继续';play.title='继续';play.setAttribute('aria-label','继续回放');}
    }
    function select(index){
      const choice=choices[index];
      round=Replay.match(level,plan,choice.plan);
      root.querySelectorAll('[data-rival]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.rival)===index)));
      element('#rivalRule').textContent=choice.rule+(level.help&&choice.plan.helper===plan.helper?' 双方支援相同。':'');
      element('#courts').innerHTML=track(level,plan,round,'你的排法','mine')+track(level,choice.plan,round,choice.name,'theirs');
      tracks=[{plan,status:element('.mine .nowPlaying')},{plan:choice.plan,status:element('.theirs .nowPlaying')}];
      seek.max=round.finish;
      element('[data-seek="pivot"]').textContent='看 '+clock(round.pivot);
      element('#verdict').innerHTML=`<strong>${round.result}</strong>${round.insight}`;
      stopAt(round.pivot,true);
    }
    function dispose(){pause();abort.abort();}
    root.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if(!button)return;
      if(button.hasAttribute('data-rival')){select(+button.dataset.rival);return;}
      switch(button.dataset.seek){
        case 'play':start();break;
        case 'prev':stopAt(round.moments.filter(time=>time<minute).at(-1)??0);break;
        case 'next':stopAt(round.moments.find(time=>time>minute)??round.finish);break;
        case 'pivot':stopAt(round.pivot);break;
        case 'end':stopAt(round.finish);break;
      }
    },options);
    seek.addEventListener('input',()=>stopAt(Number(seek.value)),options);
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&animation!==null)stopAt(minute);},options);
    modal.addEventListener('close',dispose,options);
    select(initial);
  }
  return {show};
})();
