const numberTopics={
 listen:['听音辨数','自选范围 · 听写数字 · 计时成绩','nol'],
 speak:['看数读音','看数字 · 录音对照 · 自评重练','nol'],
 basic:['基础数字','0–11 · 听音认数','nol'],
 tens:['十几与几十','dua belas · dua puluh','dua puluh'],
 hundreds:['几百与几千','ratus · seratus · seribu','seratus'],
 scales:['万、亿与更大数','ribu · juta · miliar · triliun','juta'],
 split:['拆一个数字','输入整数，分段听读','ribu']
};
function integerParts(n){
 if(!n)return [[0,'nol']];
 const parts=[],scales=['','ribu','juta','miliar','triliun','kuadriliun'];
 let rest=n;
 for(let i=0;rest;i++,rest=Math.floor(rest/1000)){
   const v=rest%1000;
   if(!v)continue;
   if(i)parts.unshift([v*1000**i,i===1&&v===1?'seribu':underThousand(v)+' '+scales[i]]);
   else{
     const h=Math.floor(v/100)*100,t=v%100;
     if(t)parts.unshift([t,underThousand(t)]);
     if(h)parts.unshift([h,underThousand(h)]);
   }
 }
 return parts;
}
function chineseInteger(n){
 if(!n)return '零';
 const digits='零一二三四五六七八九',units=['','十','百','千'],large=['','万','亿','万亿'];
 const groups=[];
 for(let rest=n;rest;rest=Math.floor(rest/10000))groups.unshift(rest%10000);
 let out='',gap=false;
 groups.forEach((v,i)=>{
   if(!v){gap=true;return}
   if(out&&(gap||v<1000))out+='零';
   let chunk='',missing=false;
   for(let pos=3;pos>=0;pos--){
     const d=Math.floor(v/10**pos)%10;
     if(d){if(missing)chunk+='零';chunk+=digits[d]+units[pos];missing=false}
     else if(chunk)missing=true;
   }
   out+=chunk+large[groups.length-1-i];gap=false;
 });
 return out.replace(/^一十/,'十');
}
function numberLesson(){
 const root=el('entries'),view=query.get('view'),topic=Object.hasOwn(numberTopics,view)?numberTopics[view]:null;
 const format=n=>n.toLocaleString('en-US');
 const node=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e};
 el('heading').textContent=topic?topic[0]:'数字';document.title=el('heading').textContent+' · 关键词汇';
 el('back').href=topic?wordUrl('numbers'):'words.html';el('back').textContent=topic?'‹ 数字':'‹ 关键词汇';
 if(!topic){
   for(const [id,[title,sub]] of Object.entries(numberTopics)){
     const a=node('a','');a.className='courseRow';a.href=wordUrl('numbers')+'&view='+id;
     const box=node('span','');box.append(node('strong',title),node('small',sub));a.append(box);root.append(a);
   }
   return;
 }
 el('rates').hidden=false;
 function save(n=''){
   try{localStorage.setItem('kopi-vocab-progress',JSON.stringify({set:'numbers',term:topic[2],view,ruleTitle:topic[0],n,updated:Date.now()}))}catch{}
 }
 const recordings=new Map();
 async function prepare(b,text){
   b.disabled=true;
   try{
     if(!recordings.has(text))recordings.set(text,numberClip(text).then(bytes=>URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}))).catch(e=>{recordings.delete(text);throw e}));
     const url=await recordings.get(text);b.onclick=()=>play(url);
   }catch{b.textContent='重试听音';b.onclick=()=>prepare(b,text)}
   b.disabled=false;
 }
 function row(parent,n,text,label=''){
   const wrap=node('div','');wrap.className='numberRow';
   const copy=node('span','');copy.append(node('b',label||format(n)),node('span',text));
   const b=node('button','听音');b.setAttribute('aria-label','听 '+text);
   if(wordEntry('numbers',text)){const link=node('a','查看场景用法');link.href=wordUrl('numbers',text);copy.append(link)}
   wrap.append(copy,b);parent.append(wrap);prepare(b,text);
 }
 const full=n=>integerParts(n).map(p=>p[1]).join(' ');
 save(query.get('n')||'');
 if(view==='speak'){numberSpeaking(root);return}
 if(view==='listen'){numberDictation(root);return}
 if(view==='tens'||view==='scales'){const box=node('div','');box.className='wordRelated';for(const term of view==='tens'?['belas','puluh']:['ribu','juta']){const a=node('a',term+' 的场景用法');a.href=wordUrl('numbers',term);box.append(a)}root.append(box)}
 if(view==='tens'){
   const cta=document.createElement('a');cta.className='inline-game-cta';cta.href='number-games.html?game=defuse';
   cta.innerHTML='<span>刚学完 belas / puluh？去《声波拆弹》测一测易混听辨</span><strong>开玩 →</strong>';
   root.append(cta);
 }
 if(view==='basic'){
   for(let n=0;n<=11;n++)row(root,n,full(n));
 }else if(view==='tens'){
   root.append(node('p','11 单独读 sebelas。12–19 用个位数词加 belas；整十用数词加 puluh，个位接在最后。'));
   const label=node('label','替换数词　'),select=node('select',''),examples=node('div','');
   for(let n=2;n<=9;n++)select.add(new Option(n+' · '+underThousand(n),n));
   label.append(select);root.append(label,examples);
   function update(){const d=Number(select.value);examples.replaceChildren();for(const n of [10+d,10*d,11*d])row(examples,n,full(n));save(d)}
   if(/^[2-9]$/.test(query.get('n')))select.value=query.get('n');
   select.onchange=update;update();
 }else if(view==='hundreds'){
   const hero=node('section','');hero.className='numberHero';hero.append(node('small','一百'),node('h2','100 · seratus'),node('p','se-（一）＋ ratus（百）＝ seratus，数值是 1 × 100。'));
   root.append(hero,node('p','ratus 表示百这个数位。读 100 用连写的 seratus；读两百到九百，用数词加 ratus，分开写。'));
   for(const n of [100,200,203,1000,2000])row(root,n,full(n));
   root.append(node('p','203 的十位为零，读完 dua ratus 后直接接 tiga。千位也有 seribu（一千）和 dua ribu（两千）的区别。'));
 }else if(view==='scales'){
   root.append(node('p','中文常按万、亿分组；印尼语按千、百万、十亿、万亿，每三位换一个单位。'));
   const search=node('input','');search.type='search';search.placeholder='查万、亿、兆或数值';search.setAttribute('aria-label','查找大数单位');
   const table=node('div','');root.append(search,table);
   for(const [n,zh] of [[1000,'一千'],[10000,'一万'],[100000,'十万'],[1e6,'一百万'],[1e7,'一千万'],[1e8,'一亿'],[1e9,'十亿'],[1e12,'一万亿']])row(table,n,full(n),zh+' · '+format(n));
   search.oninput=()=>{
     const term=search.value.trim().toLowerCase().replaceAll(',','');
     for(const item of table.children){
       const text=item.textContent.toLowerCase().replaceAll(',','');
       item.hidden=term==='兆'?!['一百万 ·','一万亿 ·'].some(p=>text.startsWith(p)):!text.includes(term);
     }
   };
   root.append(node('h2','“兆”是多少？'),node('p','大数语境中的一兆可指一万亿（10¹²），读 satu triliun。计量词如“兆赫”中的兆表示百万（10⁶）。金额练习直接标明百万或万亿。'));
 }else{
   const label=node('label','普通整数　'),input=node('input',''),output=node('section','');input.inputMode='numeric';input.value=query.get('n')||'12,305';label.append(input);root.append(label,output);
   function update(){
     player.pause();output.replaceChildren();const s=input.value.trim();
     if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(s)||!Number.isSafeInteger(Number(s.replaceAll(',','')))){
       output.textContent='请输入 0 到 9,007,199,254,740,991 之间的整数。';return;
     }
     const n=Number(s.replaceAll(',',''));save(n);
     output.append(node('h2',chineseInteger(n)));
     for(const [amount,word] of integerParts(n))row(output,amount,word);
     const phrase=node('p',full(n));phrase.className='numberReading';const b=node('button','▶ 听完整读法');b.className='primary';output.append(phrase,b);prepare(b,full(n));
   }
   input.oninput=update;update();
 }
}
