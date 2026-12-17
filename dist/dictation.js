function dictationInteger(raw) {
  const text=raw.trim();
  if(!/^(?:\d+|\d{1,3}(?:\.\d{3})+|\d{1,3}(?:,\d{3})+)$/.test(text))return null;
  const n=Number(text.replace(/[.,]/g,''));
  return Number.isSafeInteger(n)?n:null;
}

function numberDictation(root) {
  const startFree = new URLSearchParams(location.search).get('mode') === 'free';
  let best = {};
  try { best = JSON.parse(localStorage.getItem('kopi-arcade-best') || '{}') || {}; } catch {}
  const numMisses = typeof kopiNotebook !== 'undefined'
    ? kopiNotebook.list().filter(it => String(it.id).startsWith('num:')).length
    : 0;

  const fmtId = n => Number(n).toLocaleString('id-ID');
  const arcadeCards = [
    {
      key: 'mole', lv: 'Lv.1 · 入门热身 ★☆☆☆', tone: 'is-mint', title: 'Kopi Pop · 印尼数字打地鼠',
      desc: '3×3 洞口限时拍打，零打字秒上手',
      stat: best.mole ? '最高 ' + fmtId(best.mole) + ' 分' : '60 秒限时冲榜',
      cta: '开玩 →', ctaClass: 'primary',
      icon: '<ellipse cx="7" cy="10" rx="3" ry="2.5"/><ellipse cx="17" cy="10" rx="3" ry="2.5"/><ellipse cx="12" cy="13" rx="6.5" ry="5.5"/><circle cx="9.8" cy="12.5" r="1.3" fill="currentColor"/><circle cx="14.2" cy="12.5" r="1.3" fill="currentColor"/>'
    },
    {
      key: 'defuse', lv: 'Lv.2 · 易混排雷 ★★☆☆', tone: 'is-amber', title: 'Kode Merah · 声波拆弹剪线',
      desc: '2 秒剪断正确引线，专治 belas / puluh',
      stat: best.defuse ? '最高 ×' + best.defuse + ' 连剪' : '魔鬼易混陷阱',
      cta: '开玩 →', ctaClass: '',
      icon: '<circle cx="6" cy="6" r="2.8"/><circle cx="6" cy="18" r="2.8"/><line x1="20" y1="4" x2="8.1" y2="15.9"/><line x1="14.5" y1="14.5" x2="20" y2="20"/><line x1="8.1" y1="8.1" x2="12" y2="12"/>'
    },
    {
      key: 'pasar', lv: 'Lv.3 · 实战博弈 ★★★☆', tone: 'is-terra', title: 'Pasar Malam · 巴厘岛夜市砍价',
      desc: '听清摊主喊价，对比市价决定砍多少',
      stat: best.pasar ? '最高已省 Rp ' + fmtId(best.pasar) : '8 个夜市摊位',
      cta: '开玩 →', ctaClass: '',
      icon: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5" fill="currentColor"/>'
    },
    {
      key: 'rush', lv: 'Lv.4 · 硬核盲敲 ★★★★', tone: 'is-deep', title: 'Kopi Rush · 咖啡馆极速收银',
      desc: '无选项盲敲印尼盾，赢取热敏结算小票',
      stat: best.rush ? '最高 Rp ' + fmtId(best.rush) : '内置 000 收银键盘',
      cta: '挑战 →', ctaClass: 'is-terra-btn', kawung: true,
      icon: '<path d="M5 10h10v4a5 5 0 0 1-5 5h0a5 5 0 0 1-5-5v-4z"/><path d="M15 11h2a2.5 2.5 0 0 1 0 5h-2.2"/><path d="M8 6.5c0-1 .7-1.5.7-2.5M12 6.5c0-1 .7-1.5.7-2.5"/><line x1="4" y1="21" x2="17" y2="21"/>'
    }
  ];

  root.innerHTML = `
    <p class="page-sub" style="margin-top:-2px">从零门槛打地鼠到盲敲收银，4 档练出数字条件反射</p>
    <div class="listen-hub-tabs" role="tablist" aria-label="听音辨数模式">
      <button type="button" id="tabArcade" role="tab" aria-pressed="${!startFree}">趣味闯关</button>
      <button type="button" id="tabFree" role="tab" aria-pressed="${startFree}">自由听写</button>
    </div>
    <section id="arcadeHubPanel" ${startFree ? 'hidden' : ''}>
      <div class="arcade-ladder">
        ${arcadeCards.map(c => `
          <a class="ladder-card" href="number-games.html?game=${c.key}">
            ${c.kawung ? '<svg class="kawung-wm" viewBox="0 0 120 120" fill="currentColor" aria-hidden="true"><circle cx="30" cy="30" r="18" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="30" cy="30" r="4"/><circle cx="90" cy="30" r="18" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="90" cy="30" r="4"/><circle cx="60" cy="60" r="20" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="60" r="5"/></svg>' : ''}
            <span class="ladder-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${c.icon}</svg></span>
            <div class="ladder-body">
              <span class="ladder-badge ${c.tone}">${c.lv}</span>
              <strong>${c.title}</strong>
              <p>${c.desc}</p>
              <div class="ladder-foot">
                <span class="ladder-stat">${c.stat}</span>
                <span class="ladder-cta ${c.ctaClass}">${c.cta}</span>
              </div>
            </div>
          </a>
        `).join('')}
      </div>
      <a class="hub-notebook-bar" href="words.html#notebook">
        <span>数字错题本：${numMisses ? numMisses + ' 个易混数字待巩固' : '答错数字会自动沉淀到这里'}</span>
        <strong>去复习 ›</strong>
      </a>
    </section>
    <section id="freeDictPanel" ${startFree ? '' : 'hidden'}>
      <form class="dictSetup"><fieldset><legend>出题设置</legend>
        <label>最小值<input name="low" inputmode="numeric" value="1" required></label>
        <label>最大值<input name="high" inputmode="numeric" value="100" required></label>
        <label>题数（1–50）<input name="count" inputmode="numeric" value="10" required></label>
        <label>时限<select name="limit"><option value="60">1 分钟</option><option value="180">3 分钟</option><option value="300">5 分钟</option><option value="0">自由计时</option></select></label>
      </fieldset><p>每次听写一题，填入数字并提交后进入下一题。每题可重听。音频备齐后开始计时，限时结束自动交卷。</p>
      <button class="primary">生成并开始</button></form>
      <p class="dictClock"></p><form class="dictSheet" hidden><ol></ol><button class="primary">提交答案</button></form>
      <p class="dictResult" role="status"></p><details class="dictHistory"><summary>本机成绩记录</summary><ol></ol></details>
    </section>`;

  const arcadePanel = root.querySelector('#arcadeHubPanel');
  const freePanel = root.querySelector('#freeDictPanel');
  const tabArcade = root.querySelector('#tabArcade');
  const tabFree = root.querySelector('#tabFree');

  function setHubMode(mode) {
    const isFree = mode === 'free';
    arcadePanel.hidden = isFree;
    freePanel.hidden = !isFree;
    tabArcade.setAttribute('aria-pressed', String(!isFree));
    tabFree.setAttribute('aria-pressed', String(isFree));
    el('rates').hidden = !isFree;
    const u = new URL(location.href);
    if (isFree) u.searchParams.set('mode', 'free'); else u.searchParams.delete('mode');
    window.history.replaceState(null, '', u.search + u.hash);
  }
  tabArcade.onclick = () => setHubMode('arcade');
  tabFree.onclick = () => setHubMode('free');

  const setup=freePanel.querySelector('.dictSetup'),sheet=freePanel.querySelector('.dictSheet');
  const clock=freePanel.querySelector('.dictClock'),result=freePanel.querySelector('.dictResult');
  const history=freePanel.querySelector('.dictHistory ol'),prefix='kopi-number-result:';
  const button=setup.querySelector('button'),submit=sheet.querySelector('button');
  const fields=setup.querySelector('fieldset'),list=sheet.querySelector('ol');
  // Put the shared speed selector inside the free dictation panel, before the answers.
  freePanel.insertBefore(el('rates'),clock);
  el('rates').hidden = !startFree;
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
