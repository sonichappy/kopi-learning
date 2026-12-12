function dictationInteger(raw) {
  const text=raw.trim();
  if(!/^(?:\d+|\d{1,3}(?:\.\d{3})+|\d{1,3}(?:,\d{3})+)$/.test(text))return null;
  const n=Number(text.replace(/[.,]/g,''));
  return Number.isSafeInteger(n)?n:null;
}

function numberDictation(root) {
  root.innerHTML=`
    <form class="dictSetup"><fieldset><legend>出题设置</legend>
      <label>最小值<input name="low" inputmode="numeric" value="1" required></label>
      <label>最大值<input name="high" inputmode="numeric" value="100" required></label>
      <label>题数（1–50）<input name="count" inputmode="numeric" value="10" required></label>
      <label>时限<select name="limit"><option value="60">1 分钟</option><option value="180">3 分钟</option><option value="300">5 分钟</option><option value="0">自由计时</option></select></label>
    </fieldset><p>每次听写一题，填入数字并提交后进入下一题。每题可重听。音频备齐后开始计时，限时结束自动交卷。</p>
    <button class="primary">生成并开始</button></form>
    <p class="dictClock"></p><form class="dictSheet" hidden><ol></ol><button class="primary">提交答案</button></form>
    <p class="dictResult" role="status"></p><details class="dictHistory"><summary>本机成绩记录</summary><ol></ol></details>`;
  const setup=root.querySelector('.dictSetup'),sheet=root.querySelector('.dictSheet');
  const clock=root.querySelector('.dictClock'),result=root.querySelector('.dictResult');
  const history=root.querySelector('.dictHistory ol'),prefix='kopi-number-result:';
  const button=setup.querySelector('button'),submit=sheet.querySelector('button');
  const fields=setup.querySelector('fieldset'),list=sheet.querySelector('ol');
  // Put the shared speed selector beside the quiz, before the answers.
  root.insertBefore(el('rates'),clock);
  let current=0,questions=[],started=0,limit=0,timer,urls=[],low,high;
  function showHistory(){
    history.replaceChildren();
    try{
      const keys=Object.keys(localStorage).filter(k=>k.startsWith(prefix)).sort().reverse();
      for(const key of keys){
        let r;
        try{r=JSON.parse(localStorage.getItem(key))}catch{continue}
        if(!r || !Number.isFinite(r.rate))continue;
        const li=document.createElement('li');
        li.textContent=new Date(r.date).toLocaleString('zh-CN')+' · '+r.low+'–'+r.high+' · '+(r.limit?r.limit+' 秒限时':'自由计时')+' · '+r.score+'/'+r.count+' 题 · 用时 '+r.seconds+' 秒 · '+r.rate+' 题/分钟';
        history.append(li);
      }
      if(!history.children.length)history.textContent='完成一轮后，这里会显示成绩。';
    }catch{history.textContent='浏览器存储不可用。'}
  }
  function stage(url){
    if(player.src===url && !player.error)return;
    player.preload='auto';
    player.src=url;
    player.load();
  }
  function playQuestion(url){
    stage(url);
    if(player.readyState)player.currentTime=0;
    player.playbackRate=player.defaultPlaybackRate;
    el('msg').textContent='';
    player.play().catch(e=>{
      if(e.name!=='AbortError')el('msg').textContent='播放未成功，请再点一次听音。';
    });
  }
  async function waitForFirstAudio(){
    if(player.readyState>=3)return;
    await new Promise(resolve=>{
      function done(){
        clearTimeout(timeout);
        player.removeEventListener('canplay',done);
        player.removeEventListener('error',done);
        resolve();
      }
      // Some phones wait for a playback gesture before signalling readiness.
      const timeout=setTimeout(done,1000);
      player.addEventListener('canplay',done);
      player.addEventListener('error',done);
    });
  }
  function showQuestion(){
    const q=questions[current];
    stage(q.url);
    list.replaceChildren(q.row);
    submit.textContent=current===questions.length-1?'提交并查看成绩':'提交本题';
    q.note.textContent='第 '+(current+1)+' / '+questions.length+' 题 · 空格听音';
  }
  function finish(now){
    if(!started)return;
    const elapsed=Math.max(.001,(now-started)/1000);
    const seconds=limit?Math.min(limit,elapsed):elapsed;
    started=0;clearInterval(timer);player.pause();submit.hidden=true;
    list.replaceChildren();
    let score=0;
    for(const q of questions){
      const raw=q.answer??'';
      q.input.value=raw;
      const correct=dictationInteger(raw)===q.value;
      if(correct)score++;
      else if(typeof kopiNotebook!=='undefined'){
        kopiNotebook.add({id:'num:'+q.value,text:q.value.toLocaleString('id-ID')+' · '+q.phrase,zh:'听音辨数错题',source:'听写错题',href:'words.html?set=numbers&view=listen'});
      }
      q.input.readOnly=true;
      list.append(q.row);
      q.note.textContent=(correct?'正确':raw.trim()?'错误':'未答')+' · '+q.value+' · '+q.phrase;
    }
    const rate=Number((score*60/seconds).toFixed(1));
    const r={date:Date.now(),low,high,limit,count:questions.length,score,seconds:Number(seconds.toFixed(1)),rate};
    clock.textContent='用时 '+r.seconds+' 秒';
    result.textContent='答对 '+score+' / '+r.count+' 题，平均每分钟答对 '+rate+' 题。';
    try{localStorage.setItem(prefix+r.date+'-'+Math.random().toString(36).slice(2),JSON.stringify(r));showHistory()}
    catch{result.textContent+=' 当前设备未能保存成绩。'}
    setup.hidden=false;button.disabled=false;fields.disabled=false;button.textContent='再生成一组';
    result.scrollIntoView({block:'center'});
  }
  function tick(){
    if(!started)return;
    const now=Date.now(),elapsed=Math.max(0,now-started);
    if(limit && elapsed>=limit*1000){finish(now);return}
    clock.textContent=limit?'剩余 '+Math.ceil(limit-elapsed/1000)+' 秒':'已用 '+Math.floor(elapsed/1000)+' 秒';
  }
  sheet.onsubmit=e=>{
    e.preventDefault();
    if(!started)return;
    const now=Date.now();
    if(limit && now-started>=limit*1000){finish(now);return}
    const q=questions[current];
    if(dictationInteger(q.input.value)===null){
      result.textContent='请填入有效的非负整数，再提交本题。';
      q.input.focus();return;
    }
    q.answer=q.input.value;
    current++;
    if(current===questions.length){finish(now);return}
    player.pause();
    result.textContent='';
    showQuestion();
    questions[current].input.focus();
  };
  document.addEventListener('keydown',e=>{
    if(!started || e.key!==' ' || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented)return;
    const q=questions[current];
    if(e.target!==q.input && e.target!==q.listen && e.target.closest('button, a, input, select, textarea, summary, [contenteditable]'))return;
    e.preventDefault();
    if(!e.repeat)q.listen.click();
  });
  document.addEventListener('visibilitychange',tick);
  window.addEventListener('pageshow',tick);
  setup.onsubmit=async e=>{
    e.preventDefault();
    if(button.disabled)return;
    low=dictationInteger(setup.elements.low.value);high=dictationInteger(setup.elements.high.value);
    const count=dictationInteger(setup.elements.count.value);
    if(low===null||high===null||low>high){result.textContent='请输入有效的非负整数范围，最小值不能大于最大值。';return}
    if(count===null||count<1||count>50){result.textContent='题数可设为 1 至 50。';return}
    limit=Number(setup.elements.limit.value);
    player.pause();button.disabled=true;fields.disabled=true;submit.hidden=false;sheet.hidden=true;
    result.textContent='正在准备印尼语音频…';clock.textContent='';list.replaceChildren();
    urls.forEach(url=>URL.revokeObjectURL(url));urls=[];questions=[];
    // Use the start gesture to initialise this player before asynchronous preparation.
    player.src='audio/sounds/start-silence.wav';
    player.play().catch(()=>{});
    const prepared=new Map();
    try{
      for(let i=0;i<count;i++){
        const value=low+Math.floor(Math.random()*(high-low+1));
        const phrase=integerParts(value).map(p=>p[1]).join(' ');
        if(!prepared.has(value)){
          const bytes=await numberClip(phrase);
          const url=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));
          urls.push(url);prepared.set(value,url);
        }
        const url=prepared.get(value);
        if(i===0)stage(url);
        const li=document.createElement('li'),listen=document.createElement('button');
        const input=document.createElement('input'),note=document.createElement('small');
        listen.type='button';listen.setAttribute('aria-keyshortcuts','Space');listen.textContent='▶ 听第 '+(i+1)+' 题';
        listen.onclick=()=>playQuestion(url);
        input.inputMode='numeric';input.autocomplete='off';input.placeholder='填数字';
        input.setAttribute('aria-label','第 '+(i+1)+' 题答案');
        li.append(listen,input,note);questions.push({value,phrase,input,note,listen,url,row:li});
      }
      await waitForFirstAudio();
      current=0;showQuestion();setup.hidden=true;started=Date.now();sheet.hidden=false;result.textContent='';tick();timer=setInterval(tick,250);
      clock.scrollIntoView({block:'start'});
    }catch{
      button.disabled=false;fields.disabled=false;result.textContent='音频未能备齐，请重新生成。';
    }
  };
  showHistory();
}
