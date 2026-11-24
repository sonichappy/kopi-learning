let at=cardIndex(), question=null;
const player=new Audio();
window.addEventListener("pagehide",()=>player.pause());
bindSpeed(player);
function speak(sentence){
 const key=sentence.toLowerCase().match(/[a-z]+/g).join('-');
 player.pause();
 player.src='audio/'+key+'.wav?v=checkout4';
 player.playbackRate=player.defaultPlaybackRate;
 player.preservesPitch=true;
 el('msg').textContent='';
 player.play().catch(error=>{
   if(error.name!=='AbortError')el('msg').textContent='音频未能播放，请重新点按。';
 });
 return true;
}
function renderChoices(){
 const [, ...spec]=fields[at];
 const controls=[];
 for(let i=0;i<spec.length;i+=3){
   const [key,title,values]=spec.slice(i,i+3);
   const label=document.createElement('label'),select=document.createElement('select');
   label.append(title);
   for(const [value,text] of Object.entries(optionsFor(order,key,values))){
     const option=new Option(text,value);
     if(value==='exact') select.prepend(option); else select.append(option);
   }
   select.value=order[key];
   select.onchange=()=>{
     order[key]=select.value;
     if(key==='cash')delete order.notice;
     if(key==='unit'||key==='count'){
       const insufficient=paidOf(order)<totalOf(order);
       if(paidOf(order)<=totalOf(order))order.cash='exact';
       if(insufficient)order.notice=true;
     }
     try{localStorage.setItem(orderKey,JSON.stringify(order))}catch{el('msg').textContent='浏览器未允许保存，换页后可能需要重新选择。'}
     render();
     el('choices').querySelectorAll('select')[i/3].focus({preventScroll:true});
   };
   label.append(select);controls.push(label);
 }
 el('choices').replaceChildren(...controls);
}
function render(){
 player.pause();
 const card=makeCards(order)[at];
 const returnLink='./?card='+(at+1);
 el('backToDialogue').href=returnLink;
 document.querySelector('nav a').href=returnLink;
 history.replaceState(null,'','?card='+(at+1));
 el('role').textContent=roleAt(at)+' · '+fields[at][0];
 el('line').textContent=card.text;
 el('zh').textContent=card.zh;
 el('page').textContent=(at+1)+' / '+fields.length;
 el('prev').disabled=at===0;
 el('next').disabled=at===fields.length-1;
 el('priceQuiz').hidden=at!==4;
 el('adjustment').textContent=at===5&&order.notice?'原实付金额不足，已改为付刚好。':'';
 renderChoices();
 showWords(el('words'),card.text,el('wordInfo'));
 el('structure').replaceChildren(...card.parts.map(([phrase,role])=>{
   const part=document.createElement('span'),label=document.createElement('small');
   label.textContent=role;part.append(phrase,label);return part;
 }));
 el('pattern').textContent=card.note;
}
el('prev').onclick=()=>{at--;render()};
el('next').onclick=()=>{at++;render()};
el('normal').onclick=()=>speak(makeCards(order)[at].text);
el('test').onclick=()=>speak('pesan');
watchOrder(render);
el('quiz').onclick=()=>{let q=question??(Math.random()<.5?15:50);if(speak('Lima '+(q===15?'belas':'puluh')+' ribu rupiah.')){question=q;el('feedback').textContent='听完请选择金额。'}};
document.querySelectorAll('[data-price]').forEach(b=>b.onclick=()=>{if(question===null){el('feedback').textContent='请先点“出题或重听”。';return}if(Number(b.dataset.price)===question){el('feedback').textContent='答对了。点出题再练一次。';question=null}else el('feedback').textContent='再听一次，注意中间是 belas 还是 puluh。'});render();
