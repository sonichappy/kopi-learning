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
function spokenBoard(panel,numbers,setup){
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 const scores=new Map(),started=Date.now(),fmt=n=>n.toLocaleString('id-ID');
 const pending=new Set(),latest=new Map();
 let active=null;
 panel.innerHTML='<h2>按住数字朗读</h2><p>看到“请朗读”后开口，松手判定，滑出取消。</p><p class="board-count"></p><div class="spoken-grid"></div><p role="status" class="board-feedback"></p><button class="board-end">结束本轮</button>';
 const grid=panel.querySelector('.spoken-grid'),count=panel.querySelector('.board-count'),feedback=panel.querySelector('.board-feedback');
 function status(){count.textContent='已评 '+scores.size+' / '+numbers.length+' · 读对 '+[...scores.values()].filter(Boolean).length}
 status();
 function complete(a,message,heard=null){
   if(!pending.delete(a))return;
   clearTimeout(a.timer);if(active===a)active=null;
   try{a.engine.abort()}catch{}
   if(latest.get(a.n)!==a)return;
   if(heard!==null)scores.set(a.n,heard===a.n);
   a.button.dataset.grade=scores.has(a.n)?(scores.get(a.n)?'right':'wrong'):'';
   a.label.textContent=scores.has(a.n)?(scores.get(a.n)?'数字正确':'数字有误'):'待练习';
   feedback.textContent=message;status();
 }
 function release(button,cancel){
   const a=active;
   if(!a||a.button!==button||a.released)return;
   if(cancel||!a.ready){complete(a,cancel?'已取消。':'识别尚未就绪，请再按住一次。');return}
   a.released=true;active=null;a.label.textContent='判定中…';
   if(a.ended){judge(a);return}
   try{a.engine.stop()}catch{complete(a,'识别中断，请重试。');return}
   clearTimeout(a.timer);a.timer=setTimeout(()=>complete(a,'识别超时，请重读。'),8000);
 }
 function judge(a){
   const heard=parseSpokenNumber(a.transcript);
   complete(a,heard===null?'没听清完整数字，请重读。':'听到 '+fmt(heard)+' · '+a.transcript,heard);
 }
 function press(n,button,label){
   if(active)return;
   const engine=new Recognition(),a={engine,n,button,label,transcript:'',ready:false,released:false};
   latest.set(n,a);pending.add(a);active=a;player.pause();feedback.textContent='';label.textContent='准备麦克风…';
   engine.lang='id-ID';engine.interimResults=false;
   engine.onstart=()=>{if(active===a){a.ready=true;label.textContent='请朗读…'}};
   engine.onresult=e=>{if(pending.has(a))a.transcript=Array.from(e.results,r=>r[0].transcript).join(' ')};
   engine.onerror=e=>complete(a,({'not-allowed':'请允许语音识别或切换录音自评。','language-not-supported':'设备未提供印尼语识别，可切换录音自评。','network':'语音服务连接失败，请重试。'})[e.error]||'未收到有效语音，请重读。');
   engine.onend=()=>{if(!pending.has(a))return;a.ended=true;if(a.released)judge(a);else label.textContent='松手判定'};
   a.timer=setTimeout(()=>complete(a,'录音超时，请重试。'),30000);
   try{engine.start()}catch{complete(a,'识别未启动，请重试。')}
 }
 for(const n of numbers){
   const b=document.createElement('button'),v=document.createElement('strong'),label=document.createElement('small');
   b.type='button';v.textContent=fmt(n);label.textContent='待练习';b.append(v,label);grid.append(b);
   b.oncontextmenu=e=>e.preventDefault();
   b.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;b.setPointerCapture(e.pointerId);press(n,b,label)};
   b.onpointerup=e=>{if(e.isPrimary)release(b,!b.contains(document.elementFromPoint(e.clientX,e.clientY)))};
   b.onpointercancel=()=>release(b,true);
   b.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)press(n,b,label)}};
   b.onkeyup=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();release(b,false)}};
 }
 const cleanup=()=>{for(const a of pending)complete(a,'')};
 panel.querySelector('.board-end').onclick=()=>{
   cleanup();
   const seconds=Math.max(1,Math.round((Date.now()-started)/1000)),right=[...scores.values()].filter(Boolean).length;
   const summary='已评 '+scores.size+' / '+numbers.length+' · 读对 '+right+' · '+seconds+' 秒 · '+(right*60/seconds).toFixed(1)+' 题/分钟';
   try{const key='kopi-speaking-history',history=JSON.parse(localStorage.getItem(key)||'[]');history.unshift({summary,mode:'自动辨数',date:new Date().toLocaleDateString()});localStorage.setItem(key,JSON.stringify(history.slice(0,50)))}catch{}
   panel.innerHTML='<h2>本轮成绩</h2><p></p><button>重新设置</button>';panel.querySelector('p').textContent=summary;panel.querySelector('button').onclick=setup;
 };
 return cleanup;
}
