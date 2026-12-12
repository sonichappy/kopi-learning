function numberSpeaking(root){
 const panel=document.createElement('section');
 panel.className='speaking';
 root.append(panel);
 const historyKey='kopi-speaking-history';
 const hasSpeechRec=Boolean(window.SpeechRecognition||window.webkitSpeechRecognition);
 let questions=[],index=0,misses=[],started,mode=hasSpeechRec?'自动辨数':'练习',recording='',sample='',recorder;
 let boardCleanup=()=>{};
 let low=1,high=100,count=5,generation=0;
 const own=new Audio();
 const format=n=>n.toLocaleString('id-ID');
 const reading=n=>integerParts(n).map(part=>part[1]).join(' ');
 function stopAudio(){own.pause();player.pause()}
 function clear(){
   boardCleanup();boardCleanup=()=>{};
   generation++;
   stopAudio();
   if(recorder?.state==='recording')recorder.stop();
   for(const url of [recording,sample])if(url)URL.revokeObjectURL(url);
   recording=sample='';
   el('msg').textContent='';
   el('rates').hidden=true;
 }
 window.addEventListener('pagehide',clear);
 window.addEventListener('pageshow',event=>{if(event.persisted)setup()});
 function setup(){
   clear();
   panel.innerHTML='<form><label>最小数字<input name="low" type="number" required></label><label>最大数字<input name="high" type="number" required></label><label>题数<input name="count" type="number" required></label><label>模式<select name="mode"><option>自动辨数</option><option>练习</option><option>测试</option></select></label><small>'+(hasSpeechRec?'自动辨数使用设备浏览器的印尼语识别服务；若网络或环境不便，也可切到练习模式录音自评。':'当前浏览器不支持自动语音识别，已自动为你切换到「练习（录音自评）」模式，可正常录音对照示范音练习。')+'</small><button>开始挑战</button></form>';
   const form=panel.firstElementChild,f=form.elements;
   for(const [key,value,min,max] of [['low',low,0,999999999999],['high',high,0,999999999999],['count',count,1,100]]){
     Object.assign(f[key],{value,min,max,step:1,inputMode:'numeric'});
   }
   f.mode.value=mode;
   form.onsubmit=async e=>{
     e.preventDefault();
     low=f.low.valueAsNumber;high=f.high.valueAsNumber;count=f.count.valueAsNumber;mode=f.mode.value;
     if(high<low){el('msg').textContent='最大数字应大于或等于最小数字。';return}
     if(count>high-low+1){el('msg').textContent='区间内的数字少于题数，请扩大范围或减少题数。';return}
     const values=new Set();
     while(values.size<count)values.add(low+Math.floor(Math.random()*(high-low+1)));
     if(mode==='自动辨数'){
       if(!(window.SpeechRecognition||window.webkitSpeechRecognition)){el('msg').textContent='此浏览器未提供语音识别。可切换到练习模式录音自评。';return}
       const start=form.querySelector('button'),token=generation;
       start.disabled=true;start.textContent='正在连接麦克风…';
       let stream,context;
       try{
         context=new (window.AudioContext||window.webkitAudioContext)();
         const resumed=context.resume();
         resumed.catch(()=>{});
         stream=await navigator.mediaDevices.getUserMedia({audio:true});
         await resumed;
         if(token!==generation){stream.getTracks().forEach(t=>t.stop());context.close();return}
         clear();boardCleanup=spokenBoard(panel,[...values],setup,stream,context);
       }catch(error){
         stream?.getTracks().forEach(t=>t.stop());if(context)context.close().catch(()=>{});
         el('msg').textContent=error.name==='NotAllowedError'?'麦克风权限未获准，请在浏览器的网站设置中允许麦克风。':'麦克风未能连接，请检查输入设备后重试。';
       }finally{start.disabled=false;start.textContent='开始挑战'}
       return;
     }
     begin([...values]);
   };
 }
 function begin(values){questions=values;index=0;misses=[];started=Date.now();question()}
 function question(){
   clear();
   const token=generation,n=questions[index];
   panel.innerHTML='<small>第 '+(index+1)+' / '+questions.length+' 题 · '+mode+'</small><h2 class="numeral">'+format(n)+'</h2><div class="actions"><button id="mic">开始录音</button><button id="listenOwn" hidden>试听我的录音</button><button id="submitVoice" hidden>提交录音</button></div>';
   if(mode==='练习'){
     const hint=document.createElement('details');
     hint.innerHTML='<summary>构词提示</summary><p>'+integerParts(n).map(([v,w])=>format(v)+' · '+w).join(' ＋ ')+'</p>';
     panel.append(hint);
   }
   el('mic').onclick=async()=>{
     if(recorder?.state==='recording'){el('mic').disabled=true;recorder.stop();return}
     stopAudio();
     const mic=el('mic');mic.disabled=true;
     let stream;
     try{
       if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error();
       stream=await navigator.mediaDevices.getUserMedia({audio:true});
       if(token!==generation){stream.getTracks().forEach(t=>t.stop());return}
       recorder=new MediaRecorder(stream);
       const chunks=[],r=recorder;
       r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
       r.onstop=()=>{
         stream.getTracks().forEach(t=>t.stop());
         if(token!==generation)return;
         if(chunks.length){
           if(recording)URL.revokeObjectURL(recording);
           recording=URL.createObjectURL(new Blob(chunks,{type:r.mimeType}));
         }else el('msg').textContent='没有收到录音，请重试。';
         mic.disabled=false;mic.textContent=recording?'重新录音':'开始录音';
         el('listenOwn').hidden=el('submitVoice').hidden=!recording;
       };
       r.start();mic.textContent='停止录音';mic.disabled=false;
       el('msg').textContent='正在录音…';r.addEventListener('stop',()=>{if(token===generation && chunks.length)el('msg').textContent=''});
       el('listenOwn').hidden=el('submitVoice').hidden=true;
     }catch{stream?.getTracks().forEach(t=>t.stop());mic.disabled=false;el('msg').textContent='录音未启动。请通过 HTTPS 或 localhost 打开网页，允许麦克风后重试。'}
   };
   el('listenOwn').onclick=playOwn;
   el('submitVoice').onclick=review;
 }
 function playOwn(){stopAudio();own.src=recording;own.play().catch(()=>el('msg').textContent='录音播放失败，请重试。')}
 function review(){
   stopAudio();
   const n=questions[index],words=reading(n),token=generation;
   panel.innerHTML='<small>对照自评 · '+(index+1)+' / '+questions.length+'</small><h2>'+format(n)+'</h2><p lang="id">'+words+'</p><div class="actions"><button id="demo" disabled>准备示范音…</button><button id="mine">听我的录音</button></div>';
   if(/belas|puluh/.test(words))panel.insertAdjacentHTML('beforeend','<p>易混读法<br>15.000 · lima <b>belas</b> ribu<br>50.000 · lima <b>puluh</b> ribu</p>');
   el('rates').hidden=false;el('mine').onclick=playOwn;
   const demo=el('demo');
   async function prepare(){
     demo.disabled=true;
     try{
       const bytes=await numberClip(words);
       if(token!==generation)return;
       sample=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));
       demo.textContent='听示范';demo.onclick=()=>{own.pause();play(sample)};
     }catch{demo.textContent='重新加载示范音';demo.onclick=prepare}
     demo.disabled=false;
   }
   prepare();
   const choices=document.createElement('div');choices.className='actions';panel.append(choices);
   for(const label of ['读对了','还要练','不确定']){
     const b=document.createElement('button');b.textContent=label;choices.append(b);
     b.onclick=()=>{if(label!=='读对了')misses.push(n);if(++index<questions.length)question();else finish()};
   }
 }
 function finish(){
   clear();
   const seconds=Math.max(1,Math.round((Date.now()-started)/1000)),right=index-misses.length;
   const summary=right+' / '+index+' 题自评读对 · '+seconds+' 秒 · '+(right*60/seconds).toFixed(1)+' 题/分钟';
   panel.innerHTML='<h2>本轮成绩</h2><p>'+summary+'</p><div class="actions"><button id="retry">重练这几题（'+misses.length+'）</button><button id="restart">重新设置</button></div>';
   el('retry').disabled=!misses.length;el('retry').onclick=()=>begin([...misses]);el('restart').onclick=setup;
   if(typeof kopiNotebook!=='undefined'){
     for(const missedNum of misses){
       kopiNotebook.add({id:'num:'+missedNum,text:format(missedNum)+' · '+reading(missedNum),zh:'数字朗读错题',source:'朗读错题',href:'words.html?set=numbers&view=speak'});
     }
   }
   try{
     const history=JSON.parse(localStorage.getItem(historyKey)||'[]');
     history.unshift({summary,mode,date:new Date().toLocaleDateString()});
     localStorage.setItem(historyKey,JSON.stringify(history.slice(0,50)));
     const details=document.createElement('details');details.innerHTML='<summary>成绩记录</summary>';
     for(const item of history.slice(0,50)){const p=document.createElement('p');p.textContent=[item.date,item.mode,item.summary].join(' · ');details.append(p)}
     panel.append(details);
   }catch{}
 }
 setup();
}
