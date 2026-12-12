const wordOrigin=new URLSearchParams(location.search);
const originSet=wordOrigin.get('set'),originTerm=wordOrigin.get('word');
if(wordEntry(originSet,originTerm)){
 const back=document.querySelector('.catalogBack');back.href=wordUrl(originSet,originTerm);back.textContent='‹ 返回词条';
}
let at=cardIndex(), question=null;
const player=new Audio();
window.addEventListener("pagehide",()=>player.pause());
bindSpeed(player);
function speak(sentence){
 const key=sentence.toLowerCase().match(/[a-z]+/g).join('-');
 return playSource('audio/'+key+'.wav?v=roles33');
}
function playSource(url){
 player.pause();
 player.src=url;
 player.playbackRate=player.defaultPlaybackRate;
 player.preservesPitch=true;
 el('msg').textContent='';
 player.play().catch(error=>{
   if(error.name!=='AbortError')el('msg').textContent='音频未能播放，请重新点按。';
 });
 return true;
}
let activeUrl='', clipRequest=0;
async function prepareClip(text,card,button){
 const id=++clipRequest;
 if(activeUrl)URL.revokeObjectURL(activeUrl);
 activeUrl='';
 button.disabled=false;
 if(!dynamicMoney(text,card)){button.onclick=()=>speak(text);return}
 button.disabled=true;
 try{
   const clip=await sentenceClip(text,card);
   if(id!==clipRequest)return;
   activeUrl=URL.createObjectURL(new Blob([clip],{type:'audio/wav'}));
   button.onclick=()=>playSource(activeUrl);
 }catch{
   if(id!==clipRequest)return;
   el('msg').textContent='金额朗读未载入，点朗读按钮重试。';
   button.onclick=()=>prepareClip(text,card,button);
 }
 button.disabled=false;
}
function saveChoice(key,value,keepInput=false){
 order[key]=value;
 if(key==='cash')delete order.notice;
 if(key==='unit'||key==='count'){
   const insufficient=paidOf(order)<totalOf(order);
   if(paidOf(order)<=totalOf(order))order.cash='exact';
   if(insufficient)order.notice=true;
 }
 try{localStorage.setItem(orderKey,JSON.stringify(order))}catch{el('msg').textContent='浏览器未允许保存，换页后可能需要重新选择。'}
 render(keepInput);
}
function amountControl(key,title){
 const label=document.createElement('label'),input=document.createElement('input');
 const hint=document.createElement('small');
 hint.setAttribute('role','status');hint.id='amountHint';
 input.type='text';input.inputMode='numeric';input.autocomplete='off';
 input.setAttribute('aria-describedby',hint.id);
 input.value=key==='unit'?order.unit:String(paidOf(order));
 const box=document.createElement('span'),suffix=document.createElement('span');
 box.className='amount';suffix.textContent='千印尼盾';box.append(input,suffix);
 label.append(key==='unit'?'每杯单价':title,box);
 hint.textContent='输入 1 表示 1,000 印尼盾。';
 input.oninput=()=>{
   const value=input.value.trim(),min=key==='unit'?1:totalOf(order);
   const limit=key==='unit'?maxUnit:maxCash;
   const ok=validAmount(value,limit)&&Number(value)>=min;
   input.setAttribute('aria-invalid',String(!ok));
   if(!ok){
     hint.textContent=Number(value)>limit?'金额超出精确计算范围。上一次有效金额仍生效。':'请输入至少 '+min.toLocaleString('en-US')+' 的整数。上一次有效金额仍生效。';
     return;
   }
   hint.textContent='已应用 '+rp(Number(value))+' 印尼盾。';
   saveChoice(key,String(Number(value)),true);
 };
 const controls=[label];
 if(key==='cash'){
   const exact=document.createElement('button');exact.textContent='付刚好';
   exact.onclick=()=>saveChoice('cash','exact');controls.push(exact);
 }
 controls.push(hint);return controls;
}
function renderChoices(){
 const [, ...spec]=fields[at];
 const controls=[];
 for(let i=0;i<spec.length;i+=3){
   const [key,title,values]=spec.slice(i,i+3);
   if(key==='unit'||key==='cash'){
     controls.push(...amountControl(key,title));
     continue;
   }
   const group=document.createElement('fieldset'),legend=document.createElement('legend');
   legend.textContent=title;group.append(legend);
   for(const [value,text] of Object.entries(optionsFor(order,key,values))){
     const label=document.createElement('label'),radio=document.createElement('input'),caption=document.createElement('span');
     radio.type='radio';radio.name=key;radio.value=value;radio.checked=value===order[key];
     radio.onchange=()=>saveChoice(key,value,true);
     caption.textContent=text;label.append(radio,caption);group.append(label);
   }
   controls.push(group);
 }
 el('choices').replaceChildren(...controls);
}
function render(keepInput=false){
 player.pause();
 const card=makeCards(order)[at];
 rememberLesson('cafe','study',at,0);
 const returnLink='cafe.html?card='+(at+1);
 el('backToDialogue').href=returnLink;
 document.querySelector('nav a').href=returnLink;
 wordOrigin.set('card',at+1);history.replaceState(null,'','?'+wordOrigin);
 el('role').textContent=fields[at][0];
 el('progress').value=at+1;
 el('formula').textContent=at===4?card.note:'';
 el('zh').textContent=card.zh;
 el('page').textContent=(at+1)+' / '+fields.length;
 el('prev').disabled=at===0;
 el('next').disabled=at===fields.length-1;
 el('priceQuiz').hidden=at!==4;
 if(at===4)prepareQuiz();
 el('adjustment').textContent=at===5&&order.notice?'原实付金额不足，已改为付刚好。':'';
 if(!keepInput)renderChoices();
 prepareClip(card.text,at,el('normal'));
 showWords(el('line'),card.text,el('wordInfo'));
 el('structure').replaceChildren(...card.parts.map(([phrase,role])=>{
   const part=document.createElement('span'),label=document.createElement('small');
   label.textContent=role;part.append(phrase,label);return part;
 }));
 el('pattern').textContent=card.note;
 // Casual Jakarta speech tip + Bookmark button
 document.querySelectorAll('.casualTip').forEach(n=>n.remove());
 if(typeof renderCasualTipBlock==='function'){
   const tip=renderCasualTipBlock(card.text);
   if(tip)el('structure').parentElement.after(tip);
 }
 if(typeof kopiNotebook!=='undefined'){
   let fav=el('favSentence');
   if(!fav){
     fav=document.createElement('button');fav.id='favSentence';fav.type='button';fav.className='fav-pill';
     el('normal').after(fav);
   }
   const nid='cafe:'+at+':'+card.text;
   const paint=()=>{const on=kopiNotebook.has(nid);fav.textContent=on?'★ 已收藏':'☆ 收藏';fav.setAttribute('aria-pressed',String(on))};
   paint();
   fav.onclick=()=>{kopiNotebook.toggle({id:nid,text:card.text,zh:card.zh,source:'咖啡厅收藏',href:'study.html?card='+(at+1)});paint()};
 }
}
el('prev').onclick=()=>{at--;render();scrollTo(0,0)};
el('next').onclick=()=>{at++;render();scrollTo(0,0)};
el('normal').onclick=()=>speak(makeCards(order)[at].text);
el('test').onclick=()=>speak('pesan');
watchOrder(render);
let quizUrl='',quizLoading=false;
async function prepareQuiz(){
 if(quizUrl||quizLoading)return;
 quizLoading=true;
 const button=el('quiz');
 button.disabled=true;
 const amount=1+Math.floor(Math.random()*100);
 try{
   const clip=await sentenceClip(cap(money(amount))+' rupiah.',4);
   quizUrl=URL.createObjectURL(new Blob([clip],{type:'audio/wav'}));
   button.onclick=()=>{
     question=amount;playSource(quizUrl);
     el('feedback').textContent='听完请输入金额，以千印尼盾为单位。';
   };
 }catch{
   button.onclick=prepareQuiz;
   el('feedback').textContent='音频未能载入，点出题按钮重试。';
 }finally{quizLoading=false;button.disabled=false}
}
el('quizAnswer').onsubmit=e=>{
 e.preventDefault();
 if(question===null){el('feedback').textContent='请先点出题。';return}
 if(Number(el('heard').value)===question){
   el('feedback').textContent='答对了，金额是 '+rp(question)+' 印尼盾。';
   question=null;el('heard').value='';URL.revokeObjectURL(quizUrl);quizUrl='';prepareQuiz();
 }else el('feedback').textContent='金额不同，再听一次。';
};
render();
