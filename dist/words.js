const query=new URLSearchParams(location.search);
const set=query.get('set'),group=Object.hasOwn(wordSets,set)?wordSets[set]:null;
const from=Number(query.get('from'));
const cardOrigin=Number.isInteger(from)&&from>=1&&from<=11;
const player=new Audio();
bindSpeed(player);
window.addEventListener('pagehide',()=>player.pause());
function audioUrl(text){return 'audio/'+text.toLowerCase().replace(/[^a-z]+/g,'-').replace(/-$/,'')+'.wav'}
function play(url){
 player.src=url;player.playbackRate=player.defaultPlaybackRate;
 el('msg').textContent='';
 player.play().catch(e=>{if(e.name!=='AbortError')el('msg').textContent='音频未能播放，请重试。'});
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
function directory(){
 const groups=[
   ['数量与计时',[['numbers','satu · dua · tiga'],['money','ribu · rupiah'],['quantity','gelas · porsi'],['time','jam · hari']]],
   ['人物与指代',[['people','kami · kita'],['choice','ini · itu · yang mana']]],
   ['行动与位置',[['actions','pesan · memesan'],['place','di · ke · dari'],['state','sudah · belum'],['request','mau · tolong']]],
   ['提问与连接',[['questions','apa · berapa'],['connect','dan · kalau']]]
 ];
 if(el('vocabSub'))el('vocabSub').hidden=false;
 for(const [name,topics] of groups){
   const section=document.createElement('section'),heading=document.createElement('h2'),grid=document.createElement('div');
   section.className='vocabGroup';heading.textContent=name;grid.className='vocabGrid';
   for(const [id,sample] of topics){
     const planned=id==='time',card=document.createElement(planned?'div':'a');
     card.className='vocabCard'+(planned?' is-planned':'');if(!planned)card.href=wordUrl(id);
     const title=document.createElement('strong');title.textContent=planned?'时间与日期':wordSets[id]?.name||expressionTopics[id][0];
     const words=document.createElement('small');words.lang='id';words.textContent=sample;
     card.append(vocabVisual(id),title,words);
     if(planned){const status=document.createElement('span');status.className='vocabStatus';status.textContent='规划中';card.append(status)}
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
     const hear=document.createElement('button');hear.textContent='听例句';hear.onclick=()=>play(audioUrl(example));
     const link=document.createElement('a');link.href='study.html?'+new URLSearchParams({card,set,word:term});
     link.textContent='去咖啡厅练'+(card===4?'这句':'这一轮')+' ›';
     panel.append(label,phrase,trans,hear);
     if(card)panel.append(link);
   }
   const usage=document.createElement('a');usage.href=wordUrl(set,term);usage.textContent='查看场景用法 ›';panel.append(usage);
   toggle.onclick=()=>select(index);listen.onclick=()=>{select(index);hearTerm(term)};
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
