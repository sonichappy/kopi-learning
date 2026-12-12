const catalog=[
 {id:'cafe',name:'咖啡厅',category:'食宿',description:'选择饮品、堂食或外带、付款找零',dialogue:'cafe.html',study:'study.html',cards:['询问点单','顾客点单','询问用餐方式','选择并问价','店员报价','顾客付款','确认收款','顾客回应','交付饮品','顾客致谢','店员道别']},
 ...[['机场','出行','值机、托运行李、询问登机口'],['入境与海关','出行','说明来访目的、停留时间和申报事项'],['出租车','出行','告知目的地、确认车费'],['酒店入住','食宿','核对预订、询问早餐'],['餐厅就餐','食宿','点菜、说明忌口、结账'],['超市结账','购物','询问购物袋、确认支付方式'],['商务寒暄','商务','介绍同事、说明来意'],['商务讨论','商务','确认需求、讨论分歧、约定下一步']].map(([name,category,description],i)=>{const id=['airport','border','taxi','hotel','restaurant','market','greet','discuss'][i];const base='scene.html?scene='+id+'&mode=';return {name,id,category,description,dialogue:base+'dialogue',study:base+'study',cards:lessons[id].lines.map(l=>l[1])}})
];
const get=id=>document.getElementById(id);
let category='全部';
function renderCatalog(){
 const available=catalog.filter(s=>s.dialogue).map(scene=>{
   const progress=lessonProgress(scene.id);
   const saved=progress?.card<scene.cards.length?progress:null;
   const target=saved?(saved.mode==='study'?scene.study:scene.dialogue)+(scene.id==='cafe'?'?':'&')+'card='+(saved.card+1)+'&part='+(saved.part||0):scene.dialogue;
   return {...scene,saved,target};
 });
 const recent=available.filter(s=>s.saved).sort((a,b)=>b.saved.updated-a.saved.updated)[0];
 if(get('featureAction')){
   const vocab=lastWord();
   const useWord=vocab && vocab.updated>(recent?.saved.updated||0);
   const resume=Boolean(useWord||recent);
   get('resumeLabel').hidden=false;
   get('bookDrawing').style.display=resume?'':'none';get('cupDrawing').style.display=resume?'none':'';
   get('featureTitle').textContent=useWord?wordSets[vocab.set].name+' · '+(vocab.ruleTitle||vocab.term):recent?recent.name+' · '+recent.cards[recent.saved.card]:'从咖啡厅开始';
   get('featureInfo').textContent=useWord?'词汇学习 · '+wordEntry(vocab.set,vocab.term)[1]:recent?'上次'+(recent.saved.mode==='study'?'学':'听')+'到第 '+(recent.saved.card+1)+' 张卡，共 '+recent.cards.length+' 张':'点单、问价和找零';
   get('featureAction').textContent=resume?'继续学习':'开始学习';
   get('featureAction').href=useWord&&vocab.set==='numbers'&&vocab.view?wordUrl('numbers')+'&view='+encodeURIComponent(vocab.view)+'&n='+encodeURIComponent(vocab.n??''):useWord?wordUrl(vocab.set,vocab.term):recent?.target||available[0].dialogue;
   try {
     const sound=JSON.parse(localStorage.getItem('kopi-sound-progress'));
     if(sound && /^(?:[A-Z]|ng|ny)$/.test(sound.letter) && sound.updated>Math.max(vocab?.updated||0,recent?.saved.updated||0)){
       get('featureTitle').textContent='字母与发音 · '+sound.letter;
       get('featureInfo').textContent='上次学习的读音';
       get('featureAction').textContent='继续学习';
       get('featureAction').href='alphabet.html#'+sound.letter;
       get('bookDrawing').style.display='';get('cupDrawing').style.display='none';
     }
   } catch {}
   return;
 }
 get('listTitle').textContent=available.length>1?'选择场景':'可学习';
 get('filters').replaceChildren();
 if(available.length>1){
   for(const name of ['全部',...new Set(available.map(s=>s.category))]){
     const button=document.createElement('button');button.textContent=name;button.setAttribute('aria-pressed',String(name===category));
     button.onclick=()=>{category=name;renderCatalog()};get('filters').append(button);
   }
 }
 const sceneMeta={
   cafe:{id:'Di kedai kopi',svg:'<path d="M5 10h10v4a5 5 0 0 1-5 5h0a5 5 0 0 1-5-5v-4z"/><path d="M15 11h2a2.5 2.5 0 0 1 0 5h-2.2"/><path d="M8 6.5c0-1 .7-1.5.7-2.5M12 6.5c0-1 .7-1.5.7-2.5"/><line x1="4" y1="21" x2="17" y2="21"/>'},
   airport:{id:'Di bandara',svg:'<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>'},
   border:{id:'Imigrasi',svg:'<rect x="4" y="5" width="16" height="14" rx="2.5"/><circle cx="10" cy="11" r="2"/><path d="M7.5 15.5a3 3 0 0 1 5 0"/><line x1="14.5" y1="10" x2="17.5" y2="10"/><line x1="14.5" y1="13.5" x2="17.5" y2="13.5"/>'},
   taxi:{id:'Taksi',svg:'<path d="M5 11 7 6h10l2 5"/><rect x="3.5" y="11" width="17" height="6" rx="2"/><circle cx="7.5" cy="14" r="1"/><circle cx="16.5" cy="14" r="1"/><path d="M6 17v2M18 17v2M10 4h4"/>'},
   hotel:{id:'Di hotel',svg:'<path d="M3 18v-8a1 1 0 0 1 1-1h5a2 2 0 0 1 2 2v7"/><path d="M11 13h8a2 2 0 0 1 2 2v3"/><line x1="3" y1="16" x2="21" y2="16"/><circle cx="7" cy="11.5" r="1.3"/>'},
   restaurant:{id:'Di restoran',svg:'<path d="M5 4v6a3 3 0 0 0 6 0V4M8 4v16M16 4v16M16 4c2.5 0 4 2.5 4 5.5S18.5 14 16 14"/>'},
   market:{id:'Di supermarket',svg:'<path d="M6 8h12l-1 11H7L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'},
   greet:{id:'Perkenalan',svg:'<path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-5 3V7z"/><line x1="8" y1="10" x2="16" y2="10"/><line x1="8" y1="13.5" x2="13" y2="13.5"/>'},
   discuss:{id:'Diskusi',svg:'<circle cx="9" cy="8.5" r="2.8"/><path d="M3.5 18.5a5.5 5.5 0 0 1 11 0"/><circle cx="16.5" cy="9.5" r="2.2"/><path d="M15.5 18.5a4.5 4.5 0 0 1 5.5-3.2"/>'}
 };
 get('courseList').replaceChildren(...available.filter(s=>category==='全部'||s.category===category).map(s=>{
   const link=document.createElement('a');link.href=s.target;link.className='courseRow';link.dataset.scene=s.id;
   if(s.id==='cafe'){
     link.insertAdjacentHTML('afterbegin','<svg class="kawung-wm" viewBox="0 0 120 120" fill="currentColor" aria-hidden="true"><circle cx="30" cy="30" r="18" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="30" cy="30" r="4"/><circle cx="90" cy="30" r="18" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="90" cy="30" r="4"/><circle cx="60" cy="60" r="20" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="60" r="5"/></svg>');
   }
   const info=sceneMeta[s.id]||sceneMeta.cafe;
   const icon=document.createElement('span');icon.className='courseIcon';icon.setAttribute('aria-hidden','true');
   icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+info.svg+'</svg>';
   const copy=document.createElement('div');copy.className='courseBody';
   const head=document.createElement('div');head.className='courseTitleLine';
   const title=document.createElement('strong');title.textContent=s.name;
   const idSub=document.createElement('span');idSub.className='courseIdSub';idSub.lang='id';idSub.textContent=info.id;
   head.append(title,idSub);
   const sub=document.createElement('small');sub.textContent=s.description;
   const tags=document.createElement('div');tags.className='courseTags';
   if(s.saved){
     const prog=document.createElement('span');prog.className='courseTag is-progress';prog.textContent='进行中 · '+(s.saved.card+1)+'/'+s.cards.length;
     tags.append(prog);
   }else{
     const cat=document.createElement('span');cat.className='courseTag';cat.textContent=s.category;
     tags.append(cat);
   }
   copy.append(head,sub,tags);link.append(icon,copy);return link;
 }));
 get('previewList').replaceChildren(...catalog.filter(s=>!s.dialogue).map(s=>{
   const span=document.createElement('span');span.textContent=s.name+' · '+s.description;return span;
 }));
}
window.addEventListener('pageshow',renderCatalog);
window.addEventListener('storage',renderCatalog);
renderCatalog();
