const catalog=[
 {id:'cafe',name:'咖啡厅',category:'食宿',description:'选择饮品、堂食或外带、付款找零',dialogue:'cafe.html',study:'study.html',cards:['询问点单','顾客点单','询问用餐方式','选择并问价','店员报价','顾客付款','确认收款','顾客回应','交付饮品','顾客致谢','店员道别']},
 ...[['机场','出行','值机、托运行李、询问登机口'],['入境与海关','出行','说明来访目的、停留时间和申报事项'],['出租车','出行','告知目的地、确认车费'],['酒店入住','食宿','核对预订、询问早餐'],['餐厅就餐','食宿','点菜、说明忌口、结账'],['超市结账','购物','询问购物袋、确认支付方式'],['商务寒暄','商务','介绍同事、说明来意'],['商务讨论','商务','确认需求、讨论分歧、约定下一步']].map(([name,category,description])=>({name,category,description}))
];
const get=id=>document.getElementById(id);
let category='全部';
function renderCatalog(){
 const available=catalog.filter(s=>s.dialogue).map(scene=>{
   const progress=lessonProgress(scene.id);
   const saved=progress?.card<scene.cards.length?progress:null;
   const target=saved?(saved.mode==='study'?scene.study:scene.dialogue)+'?card='+(saved.card+1)+'&part='+(saved.part||0):scene.dialogue;
   return {...scene,saved,target};
 });
 const recent=available.filter(s=>s.saved).sort((a,b)=>b.saved.updated-a.saved.updated)[0];
 get('resumeLabel').hidden=!recent;
 get('bookDrawing').style.display=recent?'':'none';get('cupDrawing').style.display=recent?'none':'';
 get('featureTitle').textContent=recent?recent.name+' · '+recent.cards[recent.saved.card]:'从咖啡厅开始';
 get('featureInfo').textContent=recent?(recent.saved.mode==='study'?'上次学到':'上次听到')+'第 '+(recent.saved.card+1)+' 张卡，共 '+recent.cards.length+' 张':'点单、问价和找零';
 get('featureAction').textContent=recent?'继续学习':'开始学习';
 get('featureAction').href=recent?.target||available[0].dialogue;
 get('listTitle').textContent=available.length>1?'选择场景':'可学习';
 get('filters').replaceChildren();
 if(available.length>1){
   for(const name of ['全部',...new Set(available.map(s=>s.category))]){
     const button=document.createElement('button');button.textContent=name;button.setAttribute('aria-pressed',String(name===category));
     button.onclick=()=>{category=name;renderCatalog()};get('filters').append(button);
   }
 }
 get('courseList').replaceChildren(...available.filter(s=>category==='全部'||s.category===category).map(s=>{
   const link=document.createElement('a');link.href=s.target;link.className='courseRow';
   const icon=document.createElement('span');icon.className='courseIcon';icon.setAttribute('aria-hidden','true');icon.textContent='☕︎';
   const copy=document.createElement('span'),title=document.createElement('strong'),sub=document.createElement('small');
   title.textContent=s.name;sub.textContent=s.description;copy.append(title,sub);link.append(icon,copy);return link;
 }));
 get('previewList').replaceChildren(...catalog.filter(s=>!s.dialogue).map(s=>{
   const span=document.createElement('span');span.textContent=s.name+' · '+s.description;return span;
 }));
}
window.addEventListener('pageshow',renderCatalog);
window.addEventListener('storage',renderCatalog);
renderCatalog();
