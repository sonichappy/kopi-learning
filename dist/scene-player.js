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
function value(k){
 const [,first,...rest]=lesson.fields[k],options=[first,...rest];
 if(first.startsWith('R')){const digits=String(settings[k]||first.slice(1));return [[...digits].map(d=>underThousand(+d)||'nol').join(' '),digits]}
 if(/^[HM]/.test(first)){const n=Number(settings[k]??first.slice(1));return [underThousand(n)||'nol',String(n).padStart(2,'0')]}
 if(/^[#$+]/.test(first)){
   const min=first.startsWith('+')?0:1;
   const n=Math.max(min,Math.min(first.startsWith('#')?999:999999,Math.floor(Number(settings[k]??first.slice(1)))||min));
   return first.startsWith('#')?[underThousand(n),String(n)]:[money(n)||'nol',(n*1000).toLocaleString('id-ID')];
 }
 return (options[Number(settings[k])||0]||first).split('/');
}
function index(k){return Number(settings[k])||0}
function integerText(n){return [money(Math.floor(n/1000)),underThousand(n%1000)].filter(Boolean).join(' ')}
function slots(){
 const v=Object.fromEntries(Object.keys(lesson.fields).map(k=>[k,value(k)]));
 if(id==='taxi'){
   const d=index('dest'),foreign=d>=3;
   const currency=d<5?['yuan','元']:(d===5||d===8)?['dolar Singapura','新加坡元']:['ringgit','林吉特'];
   const amount=Number(settings.fare??80);
   v.tripPrice=foreign?[(amount<1000?underThousand(amount):integerText(amount))+' '+currency[0],amount+currency[1]]:[v.fare[0]+' rupiah',v.fare[1]+'印尼盾'];
 }
 if(id==='airport')v.clock=[v.hour[0]+(Number(v.minute[1])?' '+(Number(v.minute[1])<10?'nol ':'')+v.minute[0]:''),v.hour[1]+':'+v.minute[1]];
 const num=k=>Number(v[k][1].replaceAll('.',''));
 if(id==='market'||id==='restaurant'){
   v.unit=index('item')?['kotak','盒']:['botol','瓶'];
   const total=num('qty')*num('price')+(id==='market'&&!index('bag')?num('fee'):0);
   const cash=n=>[money(n/1000)||'nol',n.toLocaleString('id-ID')];
   v.total=cash(total);
   if(id==='market'){const extra=num('extra');v.paid=cash(total+extra);v.changeLine=extra?['Kembaliannya '+money(extra/1000)+' rupiah','找零'+v.extra[1]+'印尼盾']:['Uangnya pas','金额正好']}
 }
 if(id==='discuss'){
   const day=index('stance')===1?v.newday:v.day;
   v.answer=[['Setuju, kami akan mengirim '+v.work[0]+' hari '+day[0],'同意，我们会在'+day[1]+'发送'+v.work[1]],['Hari '+v.day[0]+' terlalu cepat. Bagaimana kalau hari '+day[0]+'?','原定'+v.day[1]+'太赶，改到'+day[1]+'怎么样？'],['Kami perlu periksa dulu. Kami akan mengirim kabar '+v.reply[0],'我们需要先核对，会在'+v.reply[1]+'回复']][index('stance')]||['Setuju','同意'];
   v.confirm=index('stance')===2?['Baik, kami tunggu kabar '+v.reply[0],'好的，我们等'+v.reply[1]+'的回复']:['Baik, kami tunggu '+v.work[0]+' hari '+day[0],'好的，我们等贵方'+day[1]+'发送'+v.work[1]];
 }
 return v;
}
function rows(){
 const vars=slots();
 return lesson.lines.filter(row=>{if(!row[5])return true;const [k,allowed]=row[5].split('=');return allowed.split(',').includes(String(index(k)))}).map(([role,title,body,rule,fields=''])=>{
   const parts=body.split('|').map(p=>p.split('/').map((s,i)=>s.replace(/\{(\w+)\}/g,(_,k)=>vars[k][i]).replace(/([?？])\./g,'$1')));
   const line=parts.map(p=>p[0]).join(' ');return {role,title,parts,rule,fields,text:line[0].toUpperCase()+line.slice(1),zh:parts.map(p=>p[1]).join('')};
 });
}
const make=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
function btn(text,fn){const b=make('button',text);b.onclick=fn;return b}
function href(mode,i){return 'scene.html?'+new URLSearchParams({scene:id,mode,card:i+1})}
const sceneAudio=new Audio();
sceneAudio.preload='auto';
function stop(){
 run++;playing=false;sceneAudio.onended=null;sceneAudio.onerror=null;sceneAudio.pause();
 if(el('playAll'))el('playAll').textContent='播放对话';
}
// Prefer one performance of the whole utterance, preserving its punctuation.
function audioParts(text,role){
 const bank=roleClips[role],line=text.toLowerCase().trim();
 if(bank[line])return [bank[line]];
 const tokens=line.split(/\s+/),clips=[];
 for(let start=0;start<tokens.length;){
   let end=tokens.length,clip;
   while(end>start){
     const group=tokens.slice(start,end).join(' ');
     clip=bank[group]||bank[group.replace(/[.,!?]+$/,'')];
     if(clip)break;
     end--;
   }
   if(!clip)return [];
   clips.push(clip);start=end;
 }
 return clips;
}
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
function wordInfo(word,row){
 const dialog=el('word');dialog.replaceChildren();const w=word.toLowerCase(),group=row.parts.find(([s])=>s.toLowerCase().split(/[^a-z-]+/).includes(w));
 dialog.append(make('h2',word),make('p',sceneGloss[w]||'专名'),btn('听单词',()=>{stop();say(word,row.role)}));
 if(group)dialog.append(make('h3','本句用法'),make('p',group.join(' · ')));
 if(w==='memesan'||w==='pemesanan')dialog.append(make('p','pesan（订） → memesan（预订） / pemesanan（预订事项）。例：Ini konfirmasi pemesanan saya. 这是我的预订确认单。'));
 dialog.append(btn('关闭',()=>dialog.close()));dialog.showModal();
}
function render(){
 stop();const all=rows();active=Math.max(0,Math.min(active,all.length-1));const r=all[active];root.replaceChildren();el('notice').textContent='';
 el('title').textContent=lesson.name+' · '+(study?'逐句学习':'完整对话');document.title=el('title').textContent+' · 关键印尼语';
 const link=el('switch');link.textContent=study?'听完整对话':'学习当前句';link.href=href(study?'dialogue':'study',active);
 rememberLesson(id,study?'study':'dialogue',active,0);
 if(!study){
   const buttons=[];
   const play=i=>{if(i>=all.length){stop();return}active=i;link.href=href('study',i);rememberLesson(id,'dialogue',i,0);buttons.forEach((b,j)=>b.classList.toggle('current',i===j));buttons[i].scrollIntoView({block:'nearest'});say(all[i].text,all[i].role,()=>{const token=run;const pause=all[i+1]?.role===all[i].role?190:all[i].text.endsWith('?')?380:275;setTimeout(()=>{if(run===token)play(i+1)},pause)})};
   all.forEach((row,i)=>{const b=btn('',()=>{stop();playing=true;control.textContent='暂停';play(i)});b.className='turn';b.append(make('small',lesson.roles[row.role]),make('strong',row.text),make('span',row.zh));buttons.push(b);root.append(b)});
   const control=el('playAll');control.onclick=()=>{if(playing){stop();return}playing=true;control.textContent='暂停';play(active)};return;
 }
 el('playAll').hidden=true;
 root.append(make('small',(active+1)+' / '+all.length+'　'+lesson.roles[r.role]+' · '+r.title));
 const sentence=make('h2','');for(const token of r.text.match(/[A-Za-z]+(?:-[A-Za-z]+)*|[^A-Za-z]+/g)){sentence.append(/^[a-z]/i.test(token)?btn(token,()=>wordInfo(token,r)):document.createTextNode(token))}
 root.append(sentence,make('p',r.zh),btn('听本句',()=>{stop();say(r.text,r.role)}));
 const chunks=make('div','');chunks.className='chunks';for(const [w,z] of r.parts){const chip=make('span',w);chip.append(make('small',z));chunks.append(chip)}root.append(chunks);
 const detail=make('details','');detail.append(make('summary','句型与结构'),make('p',r.rule));const model=make('ol','');for(const [w,z] of r.parts)model.append(make('li',w+'　'+z));detail.append(model);
 const example=examples[id];if(r.title===example[0])detail.append(make('p',example[1]),make('p',example[2]));
 root.append(detail);
 for(const k of r.fields.split(' ').filter(Boolean)){
   if(id==='discuss'&&((k==='newday'&&index('stance')!==1)||(k==='reply'&&index('stance')!==2)))continue;
   if(id==='market'&&k==='fee'&&index('bag'))continue;
   const [label,...opts]=lesson.fields[k],numeric=/^[#$+HMR]/.test(opts[0]);const wrap=make('label',id==='taxi'&&k==='fare'&&index('dest')>=3?'车费（当地货币）':label),input=document.createElement(numeric?'input':'select');
   if(numeric){input.type='number';input.inputMode='numeric';input.min=opts[0][0]==='+'?0:1;input.max=opts[0][0]==='#'?999:999999;input.value=settings[k]??opts[0].slice(1)}
   if(numeric&&/^[HM]/.test(opts[0])){input.min=0;input.max=opts[0][0]==='H'?23:59}
   if(opts[0][0]==='R'){input.type='text';input.pattern='[0-9]{1,6}';input.maxLength=6}
   if(!numeric)opts.forEach((o,i)=>input.add(new Option(o.split('/')[1],i,false,index(k)===i)));
   input.onchange=()=>{if(numeric&&(!input.value||!input.reportValidity()))return;settings[k]=input.value;try{localStorage.setItem(key,JSON.stringify(settings))}catch{}active=Math.max(0,rows().findIndex(row=>row.title===r.title));render()};wrap.append(input);root.append(wrap);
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
 const answer=make('details','');answer.append(make('summary','查看参考说法'),make('p',target.text),btn('听参考说法',()=>{stop();say(target.text,target.role)}));drill.append(answer);root.append(drill);
 const pager=make('div','');pager.className='pager';for(const [d,label] of [[-1,'上一句'],[1,'下一句']]){const b=btn(label,()=>{active+=d;history.replaceState(null,'',href('study',active));render();window.scrollTo(0,0)});b.disabled=!all[active+d];pager.append(b)}root.append(pager);
}
el('rate').onchange=e=>{rate=Number(e.target.value);stop()};render();
