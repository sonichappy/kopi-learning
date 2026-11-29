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
function directory(){
 const base=document.createElement('details'),summary=document.createElement('summary');summary.textContent='基础词集 · 数字、金额、疑问词等';base.append(summary);el('entries').append(base);
 const heading=document.createElement('h2');heading.textContent='常用表达';el('entries').append(heading);
 for(const [id,g] of [...Object.entries(wordSets),...Object.entries(expressionTopics).map(([id,[name,icon,sample]])=>[id,{name,icon,sample}])]){
   const link=document.createElement('a');link.className='courseRow hubRow';link.href=wordUrl(id);
   const icon=document.createElement('span');icon.className='courseIcon';icon.textContent=g.icon;
   const text=document.createElement('span'),title=document.createElement('strong'),sample=document.createElement('small');
   title.textContent=g.name;sample.textContent=g.sample;text.append(title,sample);link.append(icon,text);
   (Object.hasOwn(expressionTopics,id)?el('entries'):base).append(link);
 }
 const planned=document.createElement('small');planned.textContent='时间与日期 · 规划中';base.append(planned);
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
if(Object.hasOwn(expressionTopics,set))expressionLesson(expressionTopics[set]);
else if(group && wordEntry(set,query.get('word')))renderWordDetail(wordEntry(set,query.get('word')));
else if(set==='numbers' && !query.get('word'))numberLesson();
else if(group){collection();if(set==='money'){el('amountLab').hidden=false;el('amount').oninput=prepareAmount;prepareAmount()}}else directory();
