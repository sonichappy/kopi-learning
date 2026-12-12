const query=new URLSearchParams(location.search);
const set=query.get('set'),group=Object.hasOwn(wordSets,set)?wordSets[set]:null;
const from=Number(query.get('from'));
const cardOrigin=Number.isInteger(from)&&from>=1&&from<=11;
const player=new Audio();
bindSpeed(player);
window.addEventListener('pagehide',()=>player.pause());
function audioUrl(text){return 'audio/'+text.toLowerCase().replace(/[^a-z]+/g,'-').replace(/-$/,'')+'.wav'}
function play(url, fallbackText){
 player.src=url;player.playbackRate=player.defaultPlaybackRate;
 el('msg').textContent='';
 player.play().catch(e=>{
   if(e.name==='AbortError')return;
   if(fallbackText && typeof speakIdFallback==='function' && speakIdFallback(fallbackText, player.defaultPlaybackRate)){
     el('msg').textContent='已使用设备印尼语朗读示范。';
     return;
   }
   el('msg').textContent='音频未能播放，请重试。';
 });
}
function record(term){
 try{localStorage.setItem('kopi-vocab-progress',JSON.stringify({set,term,updated:Date.now()}))}catch{}
}
function vocabVisual(id){
 const tile=document.createElement('div');
 tile.className='vocabTile'+(['money','choice','place','request','connect'].includes(id)?' is-terra':'');
 tile.setAttribute('aria-hidden','true');
 if(id==='numbers'){tile.textContent='1 · 2 · 3';return tile}
 if(id==='money'){tile.textContent='Rp 25.000';return tile}
 const icons={
   quantity:'<path d="M5 4v6a3 3 0 0 0 6 0V4M8 4v16M16 4v16M16 4c2.5 0 4 2.5 4 5.5S18.5 14 16 14"/>',
   time:'<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
   people:'<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="16.5" cy="9.5" r="2.2"/><path d="M15.5 19a4.5 4.5 0 0 1 5.5-3.2"/>',
   choice:'<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10"/><path d="M12 9.5a1.5 1.5 0 0 1 3 0V11"/><path d="M15 10.5a1.5 1.5 0 0 1 3 0V15a5 5 0 0 1-5 5h-2a5 5 0 0 1-4.5-2.8l-2-4a1.5 1.5 0 0 1 2.6-1.5L9 14"/>',
   actions:'<circle cx="14" cy="5.5" r="2"/><path d="m7 12 3.5-2.5 3 1.5 2.5-2"/><path d="m10.5 9.5-1.5 5 3.5 2.5-1 3.5M9 14.5 5.5 17"/>',
   place:'<circle cx="12" cy="12" r="8.5"/><polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5"/>',
   state:'<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.4 2.4 4.8-5"/>',
   request:'<path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-5 3V7z"/><path d="M9 10h6M9 13.5h4"/>',
   questions:'<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.9 2.1c-.9.6-1.5 1.1-1.5 2"/><circle cx="12" cy="16.8" r=".7" fill="currentColor"/>',
   connect:'<path d="M10 13a4 4 0 0 0 5.7 0l2-2a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path d="M14 11a4 4 0 0 0-5.7 0l-2 2a4 4 0 0 0 5.7 5.7l1.2-1.2"/>'
 };
 tile.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(icons[id]||icons.questions)+'</svg>';
 return tile;
}
function buildSearchIndex(){
 const rows=[];
 for(const [sid,ws] of Object.entries(wordSets)){
   for(const item of ws.items||[]){
     rows.push({text:item[0],zh:item[1]+(item[2]?' · '+item[2]:''),badge:ws.name,href:wordUrl(sid,item[0]),play:()=>play(audioUrl(item[0]),item[0])});
   }
 }
 for(const [eid,et] of Object.entries(expressionTopics||{})){
   for(const item of et[3]||[]){
     rows.push({text:item[3]||item[0],zh:item[4]||item[1],badge:et[0],href:'words.html?set='+encodeURIComponent(eid),play:()=>play(audioUrl(item[3]||item[0]),item[3]||item[0])});
   }
 }
 if(typeof makeCards==='function'){
   makeCards(order).forEach((c,i)=>{
     rows.push({text:c.text,zh:c.zh,badge:'咖啡厅',href:'study.html?card='+(i+1),play:()=>play(audioUrl(c.text),c.text)});
   });
 }
 if(typeof lessons==='object'){
   for(const [lid,l] of Object.entries(lessons)){
     const srows=sceneRows(lid,{});
     srows.forEach((r,i)=>{
       rows.push({text:r.text,zh:r.zh,badge:l.name,href:'scene.html?scene='+lid+'&mode=study&card='+(i+1),play:()=>{
         const clips=typeof audioParts==='function'?audioParts(r.text,r.role):[];
         if(clips.length)play('audio/roles/'+clips[0]+'.mp3',r.text);
         else play(audioUrl(r.text),r.text);
       }});
     });
   }
 }
 return rows;
}
function mountSearchAndNotebook(){
 const tools=document.createElement('section');tools.className='vocab-tools';
 tools.innerHTML=
   '<div class="search-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.65" y2="16.65"/></svg><input id="globalSearch" type="search" placeholder="搜中/印尼语短语（如 冰、找零、机场、jam）" autocomplete="off"></div>'+
   '<div id="searchResults" class="search-results" hidden></div>';
 el('entries').append(tools);

 const input=tools.querySelector('#globalSearch');
 const resBox=tools.querySelector('#searchResults');
 let index=null;
 input.oninput=()=>{
   const q=input.value.trim().toLowerCase();
   if(!q){resBox.hidden=true;resBox.replaceChildren();return}
   if(!index)index=buildSearchIndex();
   const hits=index.filter(r=>r.text.toLowerCase().includes(q)||r.zh.toLowerCase().includes(q)||r.badge.toLowerCase().includes(q)).slice(0,12);
   resBox.hidden=false;
   resBox.replaceChildren();
   if(!hits.length){
     const empty=document.createElement('p');empty.className='search-empty';empty.textContent='没找到匹配词条，试试更短的关键词（如 kopi、多少、机场）。';
     resBox.append(empty);return;
   }
   for(const h of hits){
     const row=document.createElement('div');row.className='search-hit';
     const body=document.createElement('a');body.href=h.href;body.className='search-hit-copy';
     const t=document.createElement('strong');t.lang='id';t.textContent=h.text;
     const z=document.createElement('small');z.textContent=h.badge+' · '+h.zh;
     body.append(t,z);
     const hear=document.createElement('button');hear.type='button';hear.className='listen';hear.textContent='▶ 听';
     hear.onclick=h.play;
     row.append(body,hear);resBox.append(row);
   }
 };

 if(typeof kopiNotebook!=='undefined'){
   const nb=document.createElement('details');nb.id='notebook';nb.className='notebook-panel';
   if(location.hash==='#notebook')nb.open=true;
   const sum=document.createElement('summary');
   const listWrap=document.createElement('div');listWrap.className='notebook-list';
   function renderNb(){
     const items=kopiNotebook.list();
     sum.textContent='我的生词与错题本（'+items.length+'）';
     listWrap.replaceChildren();
     if(!items.length){
       const p=document.createElement('p');p.className='search-empty';p.textContent='练习中答错的数字/发音，或在学习页点「☆ 收藏」的句子会自动收集到这里。';
       listWrap.append(p);return;
     }
     for(const item of items){
       const row=document.createElement('div');row.className='notebook-item';
       const info=document.createElement('a');info.href=item.href||'words.html';info.className='search-hit-copy';
       const strong=document.createElement('strong');strong.lang='id';strong.textContent=item.text;
       const sm=document.createElement('small');sm.textContent=item.source+(item.zh?' · '+item.zh:'');
       info.append(strong,sm);
       const acts=document.createElement('div');acts.className='notebook-acts';
       const hear=document.createElement('button');hear.type='button';hear.className='listen';hear.textContent='听';
       hear.onclick=()=>play(item.audio||audioUrl(item.text),item.text);
       const del=document.createElement('button');del.type='button';del.className='listen';del.textContent='已掌握';
       del.onclick=()=>{kopiNotebook.remove(item.id);renderNb()};
       acts.append(hear,del);row.append(info,acts);listWrap.append(row);
     }
   }
   nb.append(sum,listWrap);
   el('entries').append(nb);
   renderNb();
 }
}
function directory(){
 const groups=[
   ['数量与计时',[['numbers','satu · dua · tiga'],['money','ribu · rupiah'],['quantity','gelas · porsi'],['time','jam · hari · besok']]],
   ['人物与指代',[['people','kami · kita'],['choice','ini · itu · yang mana']]],
   ['行动与位置',[['actions','pesan · memesan'],['place','di · ke · dari'],['state','sudah · belum'],['request','mau · tolong']]],
   ['提问与连接',[['questions','apa · berapa'],['connect','dan · kalau']]]
 ];
 if(el('vocabSub'))el('vocabSub').hidden=false;
 mountSearchAndNotebook();
 for(const [name,topics] of groups){
   const section=document.createElement('section'),heading=document.createElement('h2'),grid=document.createElement('div');
   section.className='vocabGroup';heading.textContent=name;grid.className='vocabGrid';
   for(const [id,sample] of topics){
     const card=document.createElement('a');
     card.className='vocabCard';card.href=wordUrl(id);
     const title=document.createElement('strong');title.textContent=wordSets[id]?.name||expressionTopics[id][0];
     const words=document.createElement('small');words.lang='id';words.textContent=sample;
     card.append(vocabVisual(id),title,words);
     grid.append(card);
   }
   section.append(heading,grid);el('entries').append(section);
 }

}
function questionPractice(){
 const box=document.createElement('section');box.className='numberHero';
 const title=document.createElement('h2');title.textContent='哪个，还是哪些？';
 const task=document.createElement('p'),feedback=document.createElement('p');
 feedback.setAttribute('role','status');
 const items=group.items.filter(w=>['yang mana','yang mana saja','apa saja'].includes(w[0]));
 const prompts=['面前摆着两杯咖啡，请客人选一杯。','桌上有几种咖啡，问客人想要其中哪些。','看到咖啡店的招牌，想问店里有哪些咖啡。'];
 let index=0;
 const next=document.createElement('button');next.textContent='换一题';
 next.onclick=()=>{index=(index+1)%items.length;task.textContent=prompts[index];feedback.textContent=''};
 task.textContent=prompts[0];box.append(title,task);
 for(const item of items){
   const button=document.createElement('button');button.textContent=item[0];
   button.onclick=()=>{
     if(item!==items[index]){feedback.textContent=item[2]+' 再试一次。';return}
     feedback.textContent=item[3]+' '+item[4];record(item[0]);play(audioUrl(item[3]));
   };
   box.append(button);
 }
 box.append(feedback,next);el('entries').append(box);
}
function collection(){
 document.title=group.name+' · 关键词汇';el('heading').textContent=group.name;
 el('back').href=cardOrigin?'study.html?card='+from:'words.html';
 el('back').textContent=cardOrigin?'‹ 返回原学习卡':'‹ 关键词汇';
 el('rates').hidden=false;
 if(set==='numbers'&&!cardOrigin){el('back').href=wordUrl('numbers');el('back').textContent='‹ 数字'}
 if(set==='questions')questionPractice();
 const entries=[];
 function select(index){
   const term=group.items[index][0];
   entries.forEach(({toggle,panel},i)=>{toggle.setAttribute('aria-expanded',String(i===index));panel.hidden=i!==index});
   query.set('word',term);history.replaceState(null,'','?'+query);record(term);
 }
 group.items.forEach(([term,meaning,note,example,translation,card],index)=>{
   const row=document.createElement('section');row.className='termRow';
   const toggle=document.createElement('button');toggle.className='termToggle';toggle.setAttribute('aria-expanded','false');
   const name=document.createElement('b'),zh=document.createElement('span');name.lang='id';name.textContent=term;zh.textContent=meaning;toggle.append(name,zh);
   const listen=document.createElement('button');listen.className='listen';listen.textContent='听音';listen.setAttribute('aria-label','听 '+term);
   const panel=document.createElement('div');panel.className='termPanel';panel.hidden=true;
   const info=document.createElement('p');info.textContent=note;panel.append(info);
   if(example){
     const label=document.createElement('small');label.textContent='咖啡厅例句';
     const phrase=document.createElement('strong');phrase.lang='id';phrase.textContent=example;
     const trans=document.createElement('p');trans.textContent=translation;
     const hear=document.createElement('button');hear.textContent='听例句';hear.onclick=()=>play(audioUrl(example),example);
     const link=document.createElement('a');link.href='study.html?'+new URLSearchParams({card,set,word:term});
     link.textContent='去咖啡厅练'+(card===4?'这句':'这一轮')+' ›';
     panel.append(label,phrase,trans,hear);
     if(card)panel.append(link);
   }
   if(typeof kopiNotebook!=='undefined'){
     const fav=document.createElement('button');fav.type='button';fav.className='fav-pill';
     const nid='word:'+set+':'+term;
     const paint=()=>{const on=kopiNotebook.has(nid);fav.textContent=on?'★ 已收藏':'☆ 收藏';fav.setAttribute('aria-pressed',String(on))};
     paint();
     fav.onclick=()=>{kopiNotebook.toggle({id:nid,text:term,zh:meaning,source:group.name,href:wordUrl(set,term)});paint()};
     panel.append(fav);
   }
   const usage=document.createElement('a');usage.href=wordUrl(set,term);usage.textContent='查看场景用法 ›';panel.append(usage);
   toggle.onclick=()=>select(index);listen.onclick=()=>{select(index);play(audioUrl(term),term)};
   row.append(toggle,listen,panel);entries.push({toggle,panel,row});el('entries').append(row);
 });
 const prior=group.items.findIndex(w=>w[0]===query.get('word'));
 if(prior>=0){select(prior);entries[prior].row.scrollIntoView({block:'nearest'})}
}
let amountRequest=0,amountUrl='';
async function prepareAmount(){
 const input=el('amount'),button=el('readAmount'),version=++amountRequest;
 button.disabled=true;
 if(amountUrl){URL.revokeObjectURL(amountUrl);amountUrl=''}
 if(!validAmount(input.value,maxCash)){el('reading').textContent='请输入有效的正整数。';return}
 const n=Number(input.value),text=cap(money(n))+' rupiah.';
 el('reading').textContent=rp(n)+' 印尼盾 · '+text;
 try{
   const clip=await sentenceClip(text,4);
   if(amountRequest!==version)return;
   amountUrl=URL.createObjectURL(new Blob([clip],{type:'audio/wav'}));button.disabled=false;
   button.onclick=()=>{record('rupiah');play(amountUrl)};
 }catch{if(version===amountRequest){button.disabled=false;button.onclick=prepareAmount;el('msg').textContent='点听金额重试加载。'}}
}
if(el('vocabSub') && set)el('vocabSub').hidden=true;
if(Object.hasOwn(expressionTopics,set))expressionLesson(expressionTopics[set]);
else if(group && wordEntry(set,query.get('word')))renderWordDetail(wordEntry(set,query.get('word')));
else if(set==='numbers' && !query.get('word'))numberLesson();
else if(group){collection();if(set==='money'){el('amountLab').hidden=false;el('amount').oninput=prepareAmount;prepareAmount()}}else directory();
