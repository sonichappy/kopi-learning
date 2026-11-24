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
 for(const [id,g] of Object.entries(wordSets)){
   const link=document.createElement('a');link.className='courseRow hubRow';link.href=wordUrl(id);
   const icon=document.createElement('span');icon.className='courseIcon';icon.textContent=g.icon;
   const text=document.createElement('span'),title=document.createElement('strong'),sample=document.createElement('small');
   title.textContent=g.name;sample.textContent=g.sample;text.append(title,sample);link.append(icon,text);
   el('entries').append(link);
 }
}
function collection(){
 document.title=group.name+' · 词汇库';el('heading').textContent=group.name;
 el('back').href=cardOrigin?'study.html?card='+from:'words.html';
 el('back').textContent=cardOrigin?'‹ 返回原学习卡':'‹ 词汇库';
 el('rates').hidden=false;
 if(set==='numbers'&&!cardOrigin){el('back').href=wordUrl('numbers');el('back').textContent='‹ 数字'}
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
     panel.append(label,phrase,trans,hear,link);
   }
   toggle.onclick=()=>select(index);listen.onclick=()=>{select(index);play(audioUrl(term))};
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
if(set==='numbers' && !query.get('word'))numberLesson();
else if(group){collection();if(set==='money'){el('amountLab').hidden=false;el('amount').oninput=prepareAmount;prepareAmount()}}else directory();
