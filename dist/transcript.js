const dialogue=el('dialogue');
bindSpeed(dialogue);
let request=0, trackUrl='', starts=[], rows=[], currentCard=cardIndex();
let currentPart=Math.max(0,Number(new URLSearchParams(location.search).get('part'))||0);
let blindMode='both', roleplay=false, rpTimer=0, rpDoneIdx=-1;
const gaps=[.4,.45,.45,.45,.65,.5,.55,1.65,.45,.45,0];
function clearRoleplayTimer(){if(rpTimer){clearTimeout(rpTimer);rpTimer=0}}
function mountDialogueTools(){
 if(el('dialogueTools'))return;
 const bar=document.createElement('div');bar.id='dialogueTools';bar.className='practice-bar';
 const modes=[['both','双语'],['hide-zh','藏中文'],['blind-all','纯盲听']];
 for(const [key,label] of modes){
   const b=document.createElement('button');b.type='button';b.textContent=label;
   b.setAttribute('aria-pressed',String(blindMode===key));
   b.onclick=()=>{
     blindMode=key;
     bar.querySelectorAll('[data-blind]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.blind===key)));
     const list=el('transcript');
     list.classList.toggle('hide-zh',key==='hide-zh');
     list.classList.toggle('blind-all',key==='blind-all');
   };
   b.dataset.blind=key;bar.append(b);
 }
 const rpBtn=document.createElement('button');rpBtn.type='button';rpBtn.className='roleplay-btn';
 rpBtn.textContent='我当顾客（留白跟读）';rpBtn.setAttribute('aria-pressed','false');
 rpBtn.onclick=()=>{
   roleplay=!roleplay;rpDoneIdx=-1;clearRoleplayTimer();
   rpBtn.setAttribute('aria-pressed',String(roleplay));
   el('msg').textContent=roleplay?'已开启角色扮演：轮到顾客台词时会自动暂停 4 秒给你开口。':'';
 };
 bar.append(rpBtn);
 el('transcript').before(bar);
}
function highlight(index){
 rows.forEach(({button},i)=>button.setAttribute('aria-current',String(i===index)));
 if(rows[index]){
   currentCard=rows[index].card;currentPart=rows[index].part;
   rememberLesson('cafe','dialogue',currentCard,currentPart);
 }
}
function seek(index){
 clearRoleplayTimer();rpDoneIdx=index;
 dialogue.currentTime=starts[index];
 highlight(index);
}
function showPosition(){
 if(!starts.length||dialogue.readyState===0)return;
 let i=0;
 while(i+1<starts.length && starts[i+1]<=dialogue.currentTime)i++;
 highlight(i);
 if(roleplay && !dialogue.paused && rows[i]?.row.classList.contains('guest') && rpDoneIdx!==i){
   rpDoneIdx=i;
   dialogue.pause();
   el('msg').textContent='轮到你开口说这一句…（4 秒后播示范音，或点播放键立刻对照）';
   rpTimer=setTimeout(()=>{
     rpTimer=0;
     el('msg').textContent='';
     dialogue.play().catch(()=>{});
   },4000);
 }
}
for(const event of ['timeupdate','seeking','seeked','ended']) dialogue.addEventListener(event,showPosition);
function transcript(cards){
 const turns=[];
 cards.forEach((card,i)=>{
   const sentences=card.text.match(/[^.?!]+[.?!]/g);
   const translations=card.zh.match(/[^。？！]+[。？！]/g);
   sentences.forEach((text,j)=>turns.push({
     card:i,part:j,text:text.trim(),zh:translations.length===sentences.length?translations[j]:card.zh,
     gap:j+1<sentences.length?.24:gaps[i]
   }));
 });
 return turns;
}
// The course ships uniform mono 44.1 kHz PCM files with a 44-byte WAV header.
async function assemble(turns){
 const clips=await Promise.all(turns.map(({text,card})=>sentenceClip(text,card)));
 const pieces=[],times=[];
 let bytes=0;
 clips.forEach((clip,i)=>{
   times.push(bytes/88200);
   const samples=clip.subarray(44),pause=new Uint8Array(Math.round(turns[i].gap*44100)*2);
   pieces.push(samples,pause);
   bytes+=samples.length+pause.length;
 });
 const header=clips[0].slice(0,44),view=new DataView(header.buffer);
 view.setUint32(4,bytes+36,true);view.setUint32(40,bytes,true);
 return {times,blob:new Blob([header,...pieces],{type:'audio/wav'})};
}
async function render(){
 const id=++request;
 dialogue.pause();dialogue.removeAttribute('src');dialogue.load();
 if(trackUrl){URL.revokeObjectURL(trackUrl);trackUrl=''}
 starts=[];
 const turns=transcript(makeCards(order));
 const match=turns.findIndex(t=>t.card===currentCard && t.part===currentPart);
 const initial=match>=0?match:Math.max(0,turns.findIndex(t=>t.card===currentCard));
 rows=turns.map(({card,part,text,zh},i)=>{
   const row=document.createElement('li'),button=document.createElement('button');
   const speaker=document.createElement('b'),phrase=document.createElement('span'),translation=document.createElement('small');
   speaker.textContent=roleAt(card);phrase.lang='id';phrase.textContent=text;translation.textContent=zh;
   button.append(speaker,phrase,translation);button.disabled=true;
   button.onclick=()=>{seek(i);dialogue.play().catch(()=>el('msg').textContent='请点播放器继续。')};
   const edit=document.createElement('a');edit.href='study.html?card='+(card+1);edit.textContent='编辑本句';
   edit.setAttribute('aria-label','编辑'+text);
   row.className=card%2?'guest':'staff';
   row.append(button,edit);
   return {card,part,button,row};
 });
 el('transcript').replaceChildren(...rows.map(r=>r.row));
 mountDialogueTools();
 highlight(initial);
 if(location.search)rows[initial].row.scrollIntoView({block:'nearest'});
 el('msg').textContent='正在准备对话音频…';
 try{
   const result=await assemble(turns);
   if(id!==request)return;
   starts=result.times;
   dialogue.onloadedmetadata=()=>{
     if(id!==request)return;
     seek(initial);rows.forEach(r=>r.button.disabled=false);
     el('msg').textContent='';
   };
   trackUrl=URL.createObjectURL(result.blob);dialogue.src=trackUrl;
 }catch{
   if(id===request){el('msg').textContent='音频加载失败。';const retry=document.createElement('button');retry.textContent='重试';retry.onclick=render;el('msg').append(retry)}
 }
}
window.addEventListener('pagehide',()=>dialogue.pause());
watchOrder(render);
render();
function clock(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function updateControls(){
 const ready=Number.isFinite(dialogue.duration)&&dialogue.duration>0;
 el('toggle').disabled=el('seek').disabled=!ready;
 const playing=!dialogue.paused&&!dialogue.ended;
 el('toggle').textContent=playing?'Ⅱ':'▶';
 el('toggle').setAttribute('aria-label',playing?'暂停':'播放');
 el('seek').max=ready?dialogue.duration:0;
 el('seek').value=dialogue.currentTime;
 el('elapsed').textContent=clock(dialogue.currentTime||0);
 el('duration').textContent=clock(ready?dialogue.duration:0);
}
el('toggle').onclick=()=>{
 clearRoleplayTimer();
 if(dialogue.paused){el('msg').textContent='';dialogue.play().catch(()=>el('msg').textContent='未能播放，请重试。');}else dialogue.pause();
};
el('seek').oninput=e=>{dialogue.currentTime=Number(e.target.value)};
for(const event of ['loadedmetadata','timeupdate','play','pause','ended','emptied'])dialogue.addEventListener(event,updateControls);
