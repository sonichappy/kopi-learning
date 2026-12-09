// Scene and vocabulary pages use the same customized sentences and recordings.
function contextRows(){
 const result=[];
 function add(scene,name,rows){
   rows.forEach((r,i)=>result.push({...r,scene,name,i}));
 }
 add('cafe','咖啡厅',makeCards(order).map((r,i)=>({...r,title:fields[i][0]})));
 for(const [id,lesson] of Object.entries(lessons)){
   let saved={};try{saved=JSON.parse(localStorage.getItem('key-scene:'+id))||{}}catch{}
   add(id,lesson.name,sceneRows(id,saved));
 }
 return result;
}
function contextUrl(row,token,mode='study'){
 const q=new URLSearchParams({card:row.i+1});
 if(Number.isInteger(token)&&token>=0)q.set('token',token);
 if(row.scene==='cafe')return (mode==='study'?'study.html':'cafe.html')+'?'+q;
 q.set('scene',row.scene);q.set('mode',mode);return 'scene.html?'+q;
}
let contextRequest=0,contextBlob='';
async function hearContext(row){
 const request=++contextRequest;player.pause();player.onended=null;
 try{
   if(row.scene==='cafe'){
     const bytes=await sentenceClip(row.text,row.i);if(request!==contextRequest)return;
     if(contextBlob)URL.revokeObjectURL(contextBlob);
     contextBlob=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));play(contextBlob);return;
   }
   const clips=audioParts(row.text,row.role);if(!clips.length)throw Error();
   let i=0;function next(){
     if(request!==contextRequest||i===clips.length)return;
     play('audio/roles/'+clips[i++]+'.mp3');
   }
   player.onended=next;next();
 }catch{if(request===contextRequest)el('msg').textContent='音频加载失败，请重试。'}
}
function hearTerm(term){
 ++contextRequest;player.onended=null;
 const clip=roleClips.find(bank=>bank[term.toLowerCase()])?.[term.toLowerCase()];
 play(clip?'audio/roles/'+clip+'.mp3':audioUrl(term));
}
const families=[
 ['pesan','memesan','pemesanan'],['kami','kita'],['belas','puluh','ribu','lima belas','lima puluh','dua puluh','rupiah'],['yang mana','yang mana saja','apa saja','di mana']
];
const drills=[
 {terms:['berapa'],prompt:'酒店前台问“住几晚？”：Untuk berapa ___?',options:['orang','malam','rupiah'],answer:'malam',example:'Untuk berapa malam?',reply:'Dua malam. 两晚。'},
 {terms:families[0],prompt:'要表达“预订确认”，konfirmasi 后面应接哪个名词？',options:['memesan','pemesanan'],answer:'pemesanan',example:'Ini konfirmasi pemesanan saya.',reply:'这是我的预订确认单。'},
 {terms:families[1],prompt:'邀请对方一起开始：“Mari ___ mulai.”',options:['kami','kita'],answer:'kita',example:'Mari kita mulai.',reply:'我们开始吧。这里包括听话人。'},
 {terms:families[2],prompt:'报价 50,000 印尼盾：“Lima ___ ribu rupiah.”',options:['belas','puluh'],answer:'puluh',example:'Lima puluh ribu rupiah.',reply:'五万印尼盾。lima belas ribu 是一万五千。'}
];
function renderWordDetail(entry){
 const [term,meaning,note]=entry,all=contextRows(),family=families.find(f=>f.includes(term))||[term];
 const sourceScene=query.get('scene')||(cardOrigin?'cafe':null);
 const source=all.find(r=>r.scene===sourceScene&&r.i+1===Number(query.get('card')||from));
 const pos=query.has('token')?Number(query.get('token')):undefined;
 const root=el('entries'),node=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
 const button=(label,fn)=>{const b=node('button',label);b.onclick=fn;return b};
 const link=(label,url)=>{const a=node('a',label);a.href=url;return a};
 el('heading').textContent=term;el('rates').hidden=false;document.title=term+' · '+group.name;
 el('back').textContent=source?'‹ 返回'+source.name+' · '+source.title:'‹ '+group.name;
 el('back').href=source?contextUrl(source,pos):wordUrl(set);
 const intro=node('section','');intro.className='numberHero';intro.append(node('strong',meaning),node('p',note),button('▶ 听单词',()=>hearTerm(term)));root.append(intro);record(term);
 function matches(row,w){
   const tokens=studyTokens(row.text);
   if((' '+tokens.join(' ')+' ').includes(' '+w.toLowerCase()+' '))return true;
   return tokens.some((_,i)=>contextualTerm(row.text,i)?.term===w);
 }
 function example(row,heading){
   const block=node('section','');block.className='usageExample';block.append(node('small',heading+' · '+row.name+' · '+row.title));
   const phrase=node('strong',row.text);phrase.lang='id';block.append(phrase,node('p',row.zh));
   if(term==='berapa'){
     const cues=[['orang','问人数。可以答 Dua orang.（两位。）'],['lama','问时长。可以答 Lima hari.（五天。）'],['harga','问价格。可以答 Lima belas ribu rupiah.（一万五千印尼盾。）'],['malam','问晚数。可以答 Dua malam.（两晚。）']];
     const cue=cues.find(([key])=>row.text.toLowerCase().includes(key));if(cue)block.append(node('p',cue[1]));
   }
   if(family===families[2])for(const amount of rupiahValues(row)){
     const thousands=amount/1000;
     block.append(node('p',thousands.toLocaleString('en-US')+' × 1,000 = '+amount.toLocaleString('en-US')+' 印尼盾'));
   }
   block.append(button('▶ 听例句',()=>hearContext(row)),link('进入完整对话 ›',contextUrl(row,null,'dialogue')));root.append(block);
 }
 if(source)example(source,'刚才学的句子');
 const candidates=all.filter(r=>r!==source&&family.some(w=>matches(r,w)));
 const scenes=new Set(source?[source.scene]:[]);
 candidates.sort((a,b)=>Number(matches(b,term))-Number(matches(a,term)));
 let shown=0;for(const r of candidates){if(scenes.has(r.scene))continue;scenes.add(r.scene);example(r,'场景用法');if(++shown===3)break}
 if(!source&&!shown&&entry[3]){
   const sample=node('section','');sample.className='usageExample';sample.append(node('strong',entry[3]),node('p',entry[4]),button('▶ 听例句',()=>hearTerm(entry[3])));root.append(sample);
 }
 const related=family.filter(w=>w!==term);
 if(related.length){
   const box=node('div','');box.className='wordRelated';box.append(node('h2','关联词'));
   for(const w of related){const found=contextualTerm(w,0);const exact=Object.keys(wordSets).find(k=>wordEntry(k,w));if(!exact&&!found)continue;
     const q=new URLSearchParams(query);q.set('set',exact||found.set);q.set('word',w);box.append(link(w,'words.html?'+q))}
   root.append(box);
 }
 const drill=drills.find(d=>d.terms.includes(term));
 if(drill){
   const box=node('details','');box.append(node('summary','换个场景试试'),node('p',drill.prompt));const feedback=node('p','');feedback.setAttribute('role','status');
   for(const choice of drill.options)box.append(button(choice,()=>{
     if(choice!==drill.answer){feedback.textContent='再试一次。'+note;return}
     feedback.textContent=drill.example+'　'+drill.reply;
     const role=roleClips.findIndex(bank=>bank[drill.example.toLowerCase()]);if(role>=0)hearContext({role,text:drill.example});else hearTerm(drill.example);
   }));box.append(feedback);root.append(box);
 }
}
function rupiahValues(row){
 if(row.scene==='cafe'&&[4,5,6].includes(row.i)){
   const total=totalOf(order),paid=paidOf(order),n=[total,paid,paid-total][row.i-4];return n?[n*1000]:[];
 }
 if(!/rupiah/i.test(row.text))return [];
 return [...row.zh.matchAll(/([\d.]+)印尼盾/g)].map(m=>Number(m[1].replaceAll('.','')));
}
