// Accept a whole Indonesian numeral only. Round-tripping rejects malformed word sequences.
function parseSpokenNumber(input){
 const text=input.toLowerCase().trim().replace(/[.!?]$/,'').trim().replace(/\s+/g,' ');
 if(/^\d+$/.test(text)||/^\d{1,3}(\.\d{3})+$/.test(text)){
   const n=Number(text.replaceAll('.',''));
   return Number.isSafeInteger(n)?n:null;
 }
 const small=['nol','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan'];
 let group=0,total=0,last=0;
 for(const word of text.split(' ')){
   if(small.includes(word)){last=small.indexOf(word);group+=last}
   else if(word==='belas')group+=10;
   else if(word==='puluh')group+=last*9;
   else if(word==='ratus')group+=last*99;
   else if(word==='sepuluh')group+=10;
   else if(word==='sebelas')group+=11;
   else if(word==='seratus')group+=100;
   else if(word==='seribu'){total+=1000;group=0}
   else if(['ribu','juta','miliar'].includes(word)){
     total+=group*({ribu:1000,juta:1000000,miliar:1000000000})[word];group=0;
   }else return null;
 }
 const n=total+group;
 return Number.isSafeInteger(n)&&integerParts(n).map(p=>p[1]).join(' ')===text?n:null;
}
function spokenBoard(panel,numbers,setup,stream,context){
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 const scores=new Map(),started=Date.now(),fmt=n=>n.toLocaleString('id-ID');
 const pending=new Set(),latest=new Map();
 const source=context.createMediaStreamSource(stream),analyser=context.createAnalyser();
 analyser.fftSize=1024;source.connect(analyser);
 const samples=new Float32Array(analyser.fftSize);
 let frame=0,active=null,clipUrl='',lastAttempt=null,closed=false;
 function stopClip(a){
   if(a.recorder?.state==='recording')a.recorder.stop();
 }
 function recordClip(a){
   if(!window.MediaRecorder)return;
   try{
     const chunks=[],r=new MediaRecorder(stream);a.recorder=r;
     r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
     r.onstop=()=>{
       if(closed||!a.keepClip||lastAttempt!==a||!chunks.length)return;
       clipUrl=URL.createObjectURL(new Blob(chunks,{type:r.mimeType}));
       replay.src=clipUrl;replay.hidden=false;caption.textContent='本次朗读 · '+fmt(a.n);
     };
     r.start();
   }catch{/* Recognition remains available if the local recording format is unsupported. */}
 }
 function clearClip(){
   replay.pause();replay.removeAttribute('src');replay.hidden=true;caption.textContent='';
   if(clipUrl)URL.revokeObjectURL(clipUrl);clipUrl='';
 }
 function monitor(a){
   if(active!==a||a.released)return;
   analyser.getFloatTimeDomainData(samples);
   let sum=0;
   for(const value of samples)sum+=value*value;
   const rms=Math.sqrt(sum/samples.length);
   a.peak=Math.max(a.peak,rms);
   const level=Math.min(1,Math.max(0,(20*Math.log10(rms||1e-8)+65)/55));
   a.button.style.setProperty('--mic-level',(100*level).toFixed(1)+'%');
   frame=requestAnimationFrame(()=>monitor(a));
 }
 function stopMeter(a){
   if(active!==a)return;
   cancelAnimationFrame(frame);delete a.button.dataset.recording;
 }
 function noResult(a){
   if(stream.getAudioTracks()[0]?.muted||stream.getAudioTracks()[0]?.readyState==='ended')return '麦克风输入已中断，请检查设备或重新开始。';
   return a.peak>0.002?'已检测到声音，但识别服务未返回数字。请重试，或切换录音自评。':'输入音量很低，请检查麦克风并靠近说话。';
 }
 panel.innerHTML='<h2>按住数字朗读</h2><p>看到“录音中”后开口，松手判定，滑出取消。</p><p class="board-count"></p><div class="spoken-grid"></div><p role="status" class="board-feedback"></p><p class="clip-caption"></p><audio class="clip-review" controls hidden></audio><button class="board-end">结束本轮</button>';
 const grid=panel.querySelector('.spoken-grid'),count=panel.querySelector('.board-count'),feedback=panel.querySelector('.board-feedback');
 const replay=panel.querySelector('.clip-review'),caption=panel.querySelector('.clip-caption');
 function status(){count.textContent='已评 '+scores.size+' / '+numbers.length+' · 读对 '+[...scores.values()].filter(Boolean).length}
 status();
 function complete(a,message,heard=null){
   if(!pending.delete(a))return;
   clearTimeout(a.timer);clearTimeout(a.stopTimer);stopClip(a);stopMeter(a);if(active===a)active=null;
   try{a.engine.abort()}catch{}
   if(latest.get(a.n)!==a)return;
   if(heard!==null)scores.set(a.n,heard===a.n);
   a.button.dataset.grade=scores.has(a.n)?(scores.get(a.n)?'right':'wrong'):'';
   a.label.textContent=scores.has(a.n)?(scores.get(a.n)?'数字正确':'数字有误'):'待练习';
   if(message && heard===null)a.label.textContent=message;
   feedback.textContent=message;status();
 }
 function release(button,cancel){
   const a=active;
   if(!a||a.button!==button||a.released)return;
   if(cancel){complete(a,'已取消。');return}
   a.keepClip=true;stopClip(a);
   if(a.failure){complete(a,a.failure);return}
   if(!a.ready){complete(a,'识别尚未就绪，本次未判定。');return}
   stopMeter(a);a.released=true;active=null;a.label.textContent='判定中…';
   if(a.ended){judge(a);return}
   a.stopTimer=setTimeout(()=>{
     if(!pending.has(a)||a.ended)return;
     try{a.engine.stop()}catch{complete(a,'识别中断，本次未判定。')}
   },250);
   clearTimeout(a.timer);a.timer=setTimeout(()=>a.transcript||a.partial?judge(a):complete(a,'识别超时，请重读。'),8000);
 }
 function judge(a){
   const text=a.transcript||a.partial||'';
   const heard=parseSpokenNumber(text);
   complete(a,heard===null?(text?'识别到“'+text+'”，无法解析为完整数字。':noResult(a)):(a.transcript?'听到 ':'临时识别 ')+fmt(heard)+' · '+text,heard);
 }
 function press(n,button,label){
   if(active)return;
   const engine=new Recognition(),a={engine,n,button,label,peak:0,transcript:'',ready:false,released:false};
   lastAttempt=a;clearClip();recordClip(a);latest.set(n,a);pending.add(a);active=a;player.pause();feedback.textContent='';label.textContent='正在启动识别…';button.dataset.recording='true';monitor(a);
   engine.lang='id-ID';engine.interimResults=true;
   engine.onstart=()=>{if(active===a){a.ready=true;label.textContent='● 录音中 · 松手提交'}};
   engine.onresult=e=>{
     if(!pending.has(a))return;
     const results=Array.from(e.results);
     const text=results.map(r=>r[0].transcript).join(' ').trim();
     if(!text)return;
     a.partial=text;
     if(results.every(r=>r.isFinal))a.transcript=text;
     else a.transcript='';
     if(active===a&&a.partial)label.textContent='听到：'+a.partial;
   };
   engine.onerror=e=>{if(!pending.has(a))return;if(e.error==='no-speech'&&(a.transcript||a.partial)){a.ended=true;if(a.released)judge(a);else label.textContent='松手判定';return}a.failure=({'not-allowed':'请允许语音识别或切换录音自评。','language-not-supported':'设备未提供印尼语识别，可切换录音自评。','network':'语音识别服务连接失败，请检查网络后重试。','audio-capture':'识别服务无法使用麦克风，请检查输入设备。','service-not-allowed':'系统语音识别服务不可用，请切换录音自评。','no-speech':noResult(a)})[e.error]||('语音识别中断（'+e.error+'），请重试。');if(a.released)complete(a,a.failure);else label.textContent='识别失败 · 松手结束录音'};
   engine.onend=()=>{if(!pending.has(a))return;a.ended=true;if(a.released)judge(a);else{label.textContent=a.failure?'识别失败 · 松手结束录音':'识别结束 · 松手判定'}};
   a.timer=setTimeout(()=>complete(a,'录音超时，请重试。'),30000);
   try{engine.start()}catch{complete(a,'识别未启动，请重试。')}
 }
 for(const n of numbers){
   const b=document.createElement('button'),v=document.createElement('strong'),label=document.createElement('small');
   b.type='button';v.textContent=fmt(n);label.textContent='待练习';b.append(v,label);grid.append(b);
   const meter=document.createElement('span');meter.className='mic-level';meter.setAttribute('aria-hidden','true');b.append(meter);
   b.oncontextmenu=e=>e.preventDefault();
   b.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;e.preventDefault();b.setPointerCapture(e.pointerId);press(n,b,label)};
   b.onpointerup=e=>{if(e.isPrimary)release(b,!b.contains(document.elementFromPoint(e.clientX,e.clientY)))};
   b.onpointercancel=()=>release(b,true);
   b.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)press(n,b,label)}};
   b.onkeyup=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();release(b,false)}};
 }
 const leave=()=>{
   if(document.hidden)for(const a of pending)complete(a,'页面切到后台，本次识别已取消。');
   for(const track of stream.getAudioTracks())track.enabled=!document.hidden;
 };
 function cleanup(){
   closed=true;clearClip();
   document.removeEventListener('visibilitychange',leave);
   for(const a of pending)complete(a,'');
   stream.getTracks().forEach(t=>t.stop());
   if(context.state!=='closed')context.close().catch(()=>{});
 }
 document.addEventListener('visibilitychange',leave);
 panel.querySelector('.board-end').onclick=()=>{
   cleanup();
   const seconds=Math.max(1,Math.round((Date.now()-started)/1000)),right=[...scores.values()].filter(Boolean).length;
   const summary='已评 '+scores.size+' / '+numbers.length+' · 读对 '+right+' · '+seconds+' 秒 · '+(right*60/seconds).toFixed(1)+' 题/分钟';
   try{const key='kopi-speaking-history',history=JSON.parse(localStorage.getItem(key)||'[]');history.unshift({summary,mode:'自动辨数',date:new Date().toLocaleDateString()});localStorage.setItem(key,JSON.stringify(history.slice(0,50)))}catch{}
   panel.innerHTML='<h2>本轮成绩</h2><p></p><button>重新设置</button>';panel.querySelector('p').textContent=summary;panel.querySelector('button').onclick=setup;
 };
 return cleanup;
}
