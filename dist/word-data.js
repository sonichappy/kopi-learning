const wordSets={
 numbers:{name:'数字',icon:'123',sample:'satu · dua · tiga',items:[
 ...'nol satu dua tiga empat lima enam tujuh delapan sembilan sepuluh sebelas'.split(' ').map((w,n)=>[w,String(n),n===0?'用于零值或读出号码。':n===11?'十一有专门的形式 sebelas。':'用于计数，例如数量或号码。']),
 ['lima belas','十五','五加十，belas 用于十几。'],['dua puluh','二十','dua × 10。'],['lima puluh','五十','lima × 10，注意和 lima belas 区分。'],
 ['ribu','千','前面的数乘一千。','Lima belas ribu rupiah.','一万五千印尼盾。',5],['seribu','一千','se- 表示一，和 ribu 连写。'],['seratus','一百','se- 加 ratus 表示一百。'],['juta','百万','satu juta 表示一百万。']
 ]},
 money:{name:'货币与金额',icon:'Rp',sample:'rupiah · harga · kembalian',items:[
 ['rupiah','印尼盾','货币单位放在金额后面。','Lima belas ribu rupiah.','一万五千印尼盾。',5],
 ['harga','价格','在 harganya 中，-nya 指正在谈论的商品。','Berapa harganya?','多少钱？',4],
 ['uang','钱','Uangnya pas. 表示递来的钱金额刚好。'],['bayar','付钱','口语中可直接作动词。Saya mau bayar. 意为“我想付款”。'],
 ['tunai','现金的、以现金支付','bayar tunai 表示用现金付款。'],['kembalian','找零','kembali 加后缀 -an 形成名词。','Kembaliannya lima ribu.','找您五千。',7]
 ]},
 questions:{name:'疑问词',icon:'?',sample:'apa · siapa · berapa',items:[
 ['apa','什么','询问物品、内容或事情。','Mau pesan apa?','想点什么？',1],
 ['yang mana','哪个','yang 指代要选的对象，mana 询问是哪一个。','Mau yang mana?','您要哪个？'],
 ['yang mana saja','哪些（从已有选项中挑）','在 yang mana 后加 saja，邀请对方列出选择。','Mau yang mana saja?','您想要哪些？'],
 ['apa saja','有哪些（询问种类）','apa 问内容，saja 提示可以列举多项。','Ada kopi apa saja?','有哪些咖啡？'],
 ['siapa','谁','询问人物。Siapa nama Anda? 意为“您叫什么名字？”'],
 ['berapa','多少','询问数量或金额。','Berapa harganya?','多少钱？',4],
 ['di mana','在哪里','di 表示位置，mana 用来提问。Di mana hotelnya? 意为“酒店在哪里？”'],
 ['kapan','什么时候','询问时间。Kapan kita mulai? 意为“我们什么时候开始？”'],
 ['mengapa','为什么','询问原因。'],['bagaimana','怎样、如何','询问方式或情况。Bagaimana caranya? 意为“怎么做？”']
 ]},
 people:{name:'人称代词',icon:'Aa',sample:'saya · kami · kita',items:[
 ['saya','我','礼貌、中性的自称，适合与店员或商务伙伴交流。','Saya mau pesan satu kopi panas.','我想点一杯热咖啡。',2],
 ['aku','我','常用于熟人、亲密关系。'],['Anda','您、你','正式或中性的第二人称，首字母大写。'],['kamu','你','多用于熟人或非正式场合。'],
 ['dia','他／她','第三人称单数，词形不区分性别。'],['kami','我们（不含听话人）','向对方介绍自己团队时可以用 kami。'],
 ['kita','我们（包含听话人）','邀请双方一起讨论时可以用 kita。'],['mereka','他们／她们','第三人称复数。']
 ]}
};
function wordEntry(set,term){return Object.hasOwn(wordSets,set)&&wordSets[set].items.find(w=>w[0]===term)}
function wordUrl(set,term){const q=new URLSearchParams({set});if(term)q.set('word',term);return 'words.html?'+q}
function lastWord(){
 try{const p=JSON.parse(localStorage.getItem('kopi-vocab-progress'));if(p&&wordEntry(p.set,p.term))return p}catch{}
 return null;
}
function lookupWord(token){
 const aliases={harganya:'harga',kembaliannya:'kembalian',uangnya:'uang',belas:'belas',puluh:'puluh'};
 const term=aliases[token.toLowerCase()]||token.toLowerCase();
 for(const [set,group] of Object.entries(wordSets)){
   const found=group.items.find(w=>w[0].toLowerCase()===term);
   if(found)return {set,term:found[0]};
 }
}

wordSets.actions={name:'常用动作',icon:'Aa',sample:'pesan · memesan · pemesanan',items:[
 ['pesan','点、订','在餐厅常用 pesan 点餐。酒店预订常用同词根的 memesan。'],
 ['memesan','预订、点单','meN- 加 pesan，词首 p 脱落，成为 memesan。'],
 ['pemesanan','预订事项','由 pesan 派生的名词，常用于 konfirmasi pemesanan（预订确认）。']
]};
wordSets.time={name:'时间与日期',icon:'◷',sample:'jam · hari · besok',items:[
 ['waktu','时间','泛指时间，如 Ada waktu?（有时间吗？）。','Ada waktu sebentar?','有一小会儿时间吗？',0],
 ['sebentar','片刻、一会儿','常用在 tunggu sebentar（稍等一下）。','Silakan tunggu sebentar.','请稍等一下。',7],
 ['kapan','什么时候','询问时间的疑问词，可放句首。','Kapan pesawatnya berangkat?','飞机什么时候起飞？',0],
 ['jam','点钟、小时','报整点用 jam＋数字，如 jam delapan（八点）。','Sekarang jam berapa?','现在几点了？',0],
 ['hari','天、日子','与数字连用表示几天，如 tiga hari（三天）。','Saya tinggal tiga hari.','我待三天。',0],
 ['hari ini','今天','hari（天）＋ ini（这）＝今天。','Hari ini panas sekali.','今天很热。',0],
 ['besok','明天','约时间或确认次日安排极高频，常搭 pagi（明早）。','Bagaimana kalau besok pagi?','改到明天早上怎么样？',0],
 ['kemarin','昨天','说明过去发生的事情，无需动词变位。','Saya tiba kemarin malam.','我昨晚到的。',0],
 ['pagi','早上（约 5–10 点）','打招呼说 Selamat pagi!（早上好）。','Selamat pagi, mau pesan kopi?','早上好，想点咖啡吗？',0],
 ['siang','中午/午后（约 11–14 点）','打招呼说 Selamat siang!（下午好/午安）。','Selamat siang, meja untuk dua orang.','午安，两位用餐。',0],
 ['sore','傍晚（约 15–18 点）','印尼下午茶与下班高峰时段问候 Selamat sore!。','Kita ketemu sore ini ya.','我们今天傍晚见吧。',0],
 ['malam','晚上（约 19 点后）','打招呼与晚安都可用 Selamat malam!。','Selamat malam, saya mau check-in.','晚上好，我要办理入住。',0]
]};
wordSets.numbers.items.push(['belas','十几','dua 至 sembilan 加 belas，组成十二至十九。十一读 sebelas。'],['puluh','整十','dua puluh 是二十，lima puluh 是五十。']);
function studyTokens(line){return line.toLowerCase().match(/[a-z]+(?:-[a-z]+)*/g)||[]}
function contextualTerm(line,i){
 const tokens=studyTokens(line),token=tokens[i];
 for(const phrase of ['yang mana saja','yang mana','apa saja','di mana']){
   const parts=phrase.split(' ');
   for(let j=Math.max(0,i-parts.length+1);j<=i;j++){
     if(parts.every((w,n)=>w===tokens[j+n]))return {set:'questions',term:phrase};
   }
 }
 if(token==='pesanannya')return {set:'actions',term:'pesan'};
 return token&&lookupWord(token);
}
function addWordLink(panel,button,line,scene,card){
 const tokens=studyTokens(line),word=button.textContent.toLowerCase();
 const same=[...button.parentElement.querySelectorAll('button')].filter(b=>b.textContent.toLowerCase()===word);
 const pos=tokens.map((w,i)=>w===word?i:-1).filter(i=>i>=0)[same.indexOf(button)];
 const deck=new URLSearchParams(location.search).get('deck');
 const match=expressionMatch(line,pos,deck);
 for(const prev of button.parentElement.querySelectorAll('[data-group]'))prev.removeAttribute('data-group');
 if(match){
   const words=[...button.parentElement.querySelectorAll('button')];
   if(match.length>1){
     const first=words.indexOf(button)-(pos-match.start);
     for(const b of words.slice(first,first+match.length))b.dataset.group='true';
     const phrase=document.createElement('strong');phrase.textContent=match.term+'　'+match.meaning;panel.prepend(phrase,document.createElement('br'));
   }
 }
 const entry=contextualTerm(line,pos);
 for(const ref of [entry,match&&{set:match.key,term:match.term}].filter(Boolean)){
   const q=new URLSearchParams({set:ref.set,word:ref.term,scene,card:card+1,token:pos});if(deck)q.set('deck',deck);
   const link=document.createElement('a');link.href='words.html?'+q;
   link.textContent=Object.hasOwn(expressionTopics,ref.set)?'查看「'+expressionTopics[ref.set][0]+'」 ›':'查看 '+ref.term+' 的场景用法 ›';panel.append(link);
 }
 return match;
}
function restoreWord(line,card,select){
 const q=new URLSearchParams(location.search);
 if(!q.has('token')||Number(q.get('card'))!==card+1)return;
 const i=Number(q.get('token')),word=studyTokens(line.textContent)[i];
 const nth=studyTokens(line.textContent).slice(0,i).filter(t=>t===word).length;
 const b=[...line.querySelectorAll('button')].filter(b=>b.textContent.toLowerCase()===word)[nth];
 if(b)select(b);
}
