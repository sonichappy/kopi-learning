const examples={
 airport:['办理值机','句型：Saya mau + 活动 + 目的地。','我想去机场：Saya mau ke bandara.'],
 border:['询问时长','句型：Berapa lama + 主语 + 活动？','换问行程时长：Berapa lama perjalanannya?'],
 taxi:['报目的地','句型：Tolong + 动作 + 对象 + 地点。','请在这里放我下车：Tolong turunkan saya di sini.'],
 hotel:['说明预订','句型：人 + sudah / belum + 动词 + 宾语。','换到机场：Saya sudah membeli tiket. 我已经买了票。'],
 restaurant:['点主菜','句型：Saya pesan + 数量 + 量词 + 菜品。','换成饮料：Saya pesan dua gelas teh. 我要两杯茶。'],
 market:['核对商品','句型：商品 + 数量和量词 + betul?','纠正数量：Bukan dua, tapi tiga. 不是两个，是三个。'],
 greet:['说明来意','句型：Saya datang untuk + 动作。','Kami datang untuk rapat. 我们来开会。Kami 不包含听话人。'],
 discuss:['讨论安排','提议：Bagaimana kalau + 替代方案？ 承诺：Kami akan + 行动。','Bagaimana kalau besok pagi? 改到明早怎么样？']
};
const params=new URLSearchParams(location.search),id=params.get('scene'),lesson=lessons[id]||lessons.hotel;
const study=params.get('mode')==='study',key='key-scene:'+id,root=el('lesson');
let settings={};try{settings=JSON.parse(localStorage.getItem(key))||{}}catch{}
let active=Math.max(0,(Number(params.get('card'))||1)-1),run=0,playing=false,rate=1;
function index(k){return Number(settings[k])||0}
const deck=params.get('deck'),topic=Object.hasOwn(expressionTopics,deck)?expressionTopics[deck]:null;
const practice=topic?.[3].filter(item=>item[2]===id);
function rows(){
 if(!practice?.length)return sceneRows(id,settings);
 return practice.map(([term,meaning,,text,zh,role=0])=>({role,text,zh,title:topic[0],fields:'',parts:[[text,zh]],rule:term+' 在这句话中表示“'+meaning+'”。'}));
}
const make=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
function btn(text,fn){const b=make('button',text);b.onclick=fn;return b}
function href(mode,i){return 'scene.html?'+new URLSearchParams({scene:id,mode,card:practice?.length&&mode==='dialogue'?1:i+1,...(practice?.length&&mode==='study'?{deck}:{})})}
const sceneAudio=new Audio();
sceneAudio.preload='auto';
function stop(){
 run++;playing=false;sceneAudio.onended=null;sceneAudio.onerror=null;sceneAudio.pause();
 if(el('playAll'))setControl(false);
}
// Prefer one performance of the whole utterance, preserving its punctuation.
function say(text,role,next){
 const clips=audioParts(text,role),token=run;
 function fail(){if(token===run){stop();el('notice').textContent='示范音加载失败，请检查网络并再点一次播放。'}}
 if(!clips.length){fail();return}
 el('notice').textContent='';
 function playPart(i){
   if(token!==run)return;
   if(i===clips.length){next?.();return}
   sceneAudio.src='audio/roles/'+clips[i]+'.mp3';
   sceneAudio.playbackRate=rate;
   sceneAudio.preservesPitch=true;
   sceneAudio.onended=()=>playPart(i+1);sceneAudio.onerror=fail;
   sceneAudio.play().catch(e=>{if(e.name!=='AbortError')fail()});
 }
 playPart(0);
}
window.addEventListener('pagehide',stop);
function wordInfo(button,row,panel,listen=true){
 const word=button.textContent,w=word.toLowerCase();
 const group=row.parts.find(([s])=>s.toLowerCase().split(/[^a-z-]+/).includes(w));
 button.parentElement.querySelector('[aria-pressed]')?.removeAttribute('aria-pressed');
 button.setAttribute('aria-pressed','true');
 panel.replaceChildren(make('strong',word),'　'+(sceneGloss[w]||expressionGloss[w]||'专名'));
 if(group)panel.append(make('div',group.join(' · ')));
 if(w==='memesan'||w==='pemesanan')panel.append(make('div','pesan（订） → memesan（预订） / pemesanan（预订事项）。例：Ini konfirmasi pemesanan saya. 这是我的预订确认单。'));
 const match=addWordLink(panel,button,row.text,id,active);
 if(listen){stop();say(match?.length>1?match.term:word,row.role)}
}
const sceneHeaders={
 airport:['✈︎','Di bandara'],border:['▤','Di imigrasi dan bea cukai'],
 taxi:['🚕','Di taksi'],hotel:['⚿','Di hotel'],restaurant:['🍽︎','Di restoran'],
 market:['🛒','Di supermarket'],greet:['☏','Perkenalan bisnis'],discuss:['☷','Diskusi bisnis']
};
function speeds(){
 const group=make('div','');group.className='speeds';group.setAttribute('role','group');group.setAttribute('aria-label','播放速度');
 for(const n of [.5,.75,1]){
   const b=btn(n+'×',()=>{rate=n;sceneAudio.playbackRate=n;for(const item of group.children)item.setAttribute('aria-pressed',String(item===b))});
   b.setAttribute('aria-pressed',String(rate===n));group.append(b);
 }
 return group;
}
function setControl(on){
 const b=el('playAll');b.textContent=on?'Ⅱ':'▶';b.setAttribute('aria-label',on?'暂停':'播放');
}
function renderDialogue(all){
 let blindMode='both', roleplay=false;
 const bar=make('div','');bar.className='practice-bar';
 for(const [key,label] of [['both','双语'],['hide-zh','藏中文'],['blind-all','纯盲听']]){
   const b=btn(label,()=>{
     blindMode=key;
     bar.querySelectorAll('[data-blind]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.blind===key)));
     list.classList.toggle('hide-zh',key==='hide-zh');
     list.classList.toggle('blind-all',key==='blind-all');
   });
   b.dataset.blind=key;b.setAttribute('aria-pressed',String(key==='both'));bar.append(b);
 }
 const rpBtn=btn('我当顾客（留白跟读）',()=>{
   roleplay=!roleplay;rpBtn.setAttribute('aria-pressed',String(roleplay));
   el('notice').textContent=roleplay?'已开启角色扮演：轮到你的台词时会自动停顿 4 秒供开口跟读。':'';
 });
 rpBtn.className='roleplay-btn';rpBtn.setAttribute('aria-pressed','false');bar.append(rpBtn);
 const list=make('ol','');list.id='transcript';list.setAttribute('aria-label','双语对话');root.append(bar,list);
 const buttons=[];
 const player=make('div','');player.className='player';
 const seek=make('input','');seek.id='seek';seek.type='range';seek.min=1;seek.max=all.length;seek.step=1;seek.setAttribute('aria-label','选择对话句子');
 const times=make('div','');times.className='times';const position=make('span','');times.append(position,make('span','共 '+all.length+' 句'));
 const transport=make('div','');transport.className='transport';const control=btn('',()=>playing?stop():start(active));control.className='primary round';control.id='playAll';
 transport.append(control,speeds());player.append(seek,times,transport);el('controls').append(player);setControl(false);
 function select(i,scroll){
   active=i;el('studyTab').href=href('study',i);if(!practice?.length)rememberLesson(id,'dialogue',i,0);
   buttons.forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));seek.value=i+1;position.textContent='第 '+(i+1)+' 句';seek.setAttribute('aria-valuetext',position.textContent);
   if(scroll)buttons[i].parentElement.scrollIntoView({block:'nearest'});
 }
 function play(i){
   if(i>=all.length){stop();return}
   select(i,true);
   const proceed=()=>say(all[i].text,all[i].role,()=>{const token=run;const pause=all[i+1]?.role===all[i].role?190:all[i].text.endsWith('?')?380:275;setTimeout(()=>{if(run===token)play(i+1)},pause)});
   if(roleplay && all[i].role===0){
     const token=run;
     el('notice').textContent='轮到你开口说：“'+all[i].zh+'”（4 秒后播示范音）';
     setTimeout(()=>{if(run===token){el('notice').textContent='';proceed()}},4000);
   }else{
     el('notice').textContent='';
     proceed();
   }
 }
 function start(i){stop();playing=true;setControl(true);play(i)}
 seek.oninput=()=>{const i=Number(seek.value)-1;if(playing)start(i);else select(i,true)};
 all.forEach((row,i)=>{
   const li=make('li','');li.className=['guest','staff','third'][row.role];li.dataset.icon=row.role===2?'▤':el('icon').textContent;
   const b=btn('',()=>start(i)),phrase=make('span',row.text);phrase.lang='id';b.append(make('b',lesson.roles[row.role]),phrase,make('small',row.zh));
   const edit=make('a','编辑本句');edit.href=href('study',i);li.append(b,edit);buttons.push(b);list.append(li);
 });select(active,active>0);
}
function render(){
 stop();const all=rows();active=Math.max(0,Math.min(active,all.length-1));const r=all[active];root.replaceChildren();el('controls').replaceChildren();el('notice').textContent='';
 if(practice?.length){const back=document.querySelector('.catalogBack');back.href=wordUrl(deck,practice[active][0]);back.textContent='‹ '+topic[0]}
 const [icon,subtitle]=sceneHeaders[id]||sceneHeaders.hotel;el('icon').textContent=icon;el('subtitle').textContent=subtitle;
 el('title').textContent=lesson.name;document.title=(study?'逐句学习':'完整对话')+' · '+lesson.name;
 el('dialogueTab').href=href('dialogue',active);el('studyTab').href=href('study',active);el(study?'studyTab':'dialogueTab').setAttribute('aria-current','page');
 if(!practice?.length)rememberLesson(id,study?'study':'dialogue',active,0);
 if(!study){renderDialogue(all);return}
 const card=make('article','');root.append(card);
 const meta=make('div','');meta.className='meta';meta.append(make('b',lesson.roles[r.role]+' · '+r.title),make('span',(active+1)+' / '+all.length));
 const progress=make('progress','');progress.max=all.length;progress.value=active+1;progress.setAttribute('aria-label','课程进度');
 const sentence=make('div','');sentence.id='line';sentence.lang='id';
 const zh=make('p',r.zh);zh.id='zh';
 const hint=make('aside','点原句中的词，听发音、看释义。');hint.id='wordInfo';hint.setAttribute('aria-live','polite');hint.setAttribute('aria-atomic','true');
 for(const token of r.text.match(/[A-Za-z]+(?:-[A-Za-z]+)*|[^A-Za-z]+/g)){
   if(/^[a-z]/i.test(token)){
     const button=btn(token,()=>wordInfo(button,r,hint));sentence.append(button);
   }else sentence.append(document.createTextNode(token));
 }
 const playbar=make('div','');playbar.className='playbar';const listen=btn('▶　听这句',()=>{stop();say(r.text,r.role)});listen.className='primary';playbar.append(listen,speeds());
 card.append(meta,progress,sentence,zh,hint,playbar);
 restoreWord(sentence,active,b=>wordInfo(b,r,hint,false));
 const detail=make('details','');detail.append(make('summary','句子结构'));
 const chunks=make('div','');chunks.id='structure';for(const [w,z] of r.parts){const chip=make('span',w);chip.append(make('small',z));chunks.append(chip)}detail.append(chunks,make('p',r.rule));
 const example=examples[id];if(r.title===example[0])detail.append(make('p',example[1]),make('p',example[2]));
 const choices=make('div','');choices.id='choices';
 for(const k of r.fields.split(' ').filter(Boolean)){
   if(id==='discuss'&&((k==='newday'&&index('stance')!==1)||(k==='reply'&&index('stance')!==2)))continue;
   if(id==='market'&&k==='fee'&&index('bag'))continue;
   const [label,...opts]=lesson.fields[k],numeric=/^[#$+HMR]/.test(opts[0]);
   const caption=id==='taxi'&&k==='fare'&&index('dest')>=3?'车费（当地货币）':label;
   function update(val){
     settings[k]=val;try{localStorage.setItem(key,JSON.stringify(settings))}catch{}
     active=Math.max(0,rows().findIndex(row=>row.title===r.title));render();
   }
   if(!numeric&&opts.length<=5){
     const group=make('fieldset','');group.append(make('legend',caption));
     opts.forEach((option,i)=>{
       const label=make('label',''),radio=make('input','');radio.type='radio';radio.name=k;radio.checked=index(k)===i;
       radio.onchange=()=>update(i);label.append(radio,make('span',option.split('/')[1]));group.append(label);
     });
     choices.append(group);continue;
   }
   const wrap=make('label',caption),input=document.createElement(numeric?'input':'select');
   if(numeric){input.type='number';input.inputMode='numeric';input.min=opts[0][0]==='+'?0:1;input.max=opts[0][0]==='#'?999:999999;input.value=settings[k]??opts[0].slice(1)}
   if(numeric&&/^[HM]/.test(opts[0])){input.min=0;input.max=opts[0][0]==='H'?23:59}
   if(opts[0][0]==='R'){input.type='text';input.pattern='[0-9]{1,6}';input.maxLength=6}
   if(!numeric)opts.forEach((o,i)=>input.add(new Option(o.split('/')[1],i,false,index(k)===i)));
   input.onchange=()=>{if(numeric&&(!input.value||!input.reportValidity()))return;update(input.value)};
   wrap.append(input);choices.append(wrap);
 }
 if(choices.childElementCount)card.append(choices);card.append(detail);
 if(typeof renderCasualTipBlock==='function'){
   const tip=renderCasualTipBlock(r.text);
   if(tip)card.append(tip);
 }
 if(typeof kopiNotebook!=='undefined'){
   const nid=id+':'+active+':'+r.text;
   const fav=btn('',()=>{
     kopiNotebook.toggle({id:nid,text:r.text,zh:r.zh,source:lesson.name+'收藏',href:href('study',active)});
     paintFav();
   });
   fav.className='fav-pill';
   function paintFav(){const on=kopiNotebook.has(nid);fav.textContent=on?'★ 已收藏':'☆ 收藏';fav.setAttribute('aria-pressed',String(on))}
   paintFav();
   listen.after(fav);
 }
 const drill=make('section','');
 const field=r.fields.split(' ').find(Boolean);let variant;
 if(field){
   const prior=settings[field],f=lesson.fields[field],numeric=/^[#$+HMR]/.test(f[1]);
   settings[field]=numeric?Math.min(({H:23,M:59,'#':999})[f[1][0]]||999999,Number(prior??f[1].slice(1))+1):(index(field)+1)%(f.length-1);
   variant=rows().find(row=>row.title===r.title);
   if(prior===undefined)delete settings[field];else settings[field]=prior;
 }
 const target=variant||r;
 drill.append(make('h3','开口练习'),make('p','用印尼语说：“'+target.zh+'”'));
 const answer=make('details','');answer.append(make('summary','查看参考说法'),make('p',target.text),btn('听参考说法',()=>{stop();say(target.text,target.role)}));drill.append(answer);card.append(drill);
 const back=make('a','返回完整对话');back.id='backToDialogue';back.href=href('dialogue',active);card.append(back);
 const pager=make('div','');pager.className='pager';for(const [d,label] of [[-1,'上一句'],[1,'下一句']]){const b=btn(label,()=>{active+=d;history.replaceState(null,'',href('study',active));render();window.scrollTo(0,0)});if(d===1)b.className='primary';b.disabled=!all[active+d];pager.append(b)}el('controls').append(pager);
}
render();
