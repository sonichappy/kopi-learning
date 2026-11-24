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
 const aliases={harganya:'harga',kembaliannya:'kembalian',uangnya:'uang',belas:'lima belas',puluh:'dua puluh'};
 const term=aliases[token.toLowerCase()]||token.toLowerCase();
 for(const [set,group] of Object.entries(wordSets)){
   const found=group.items.find(w=>w[0].toLowerCase()===term);
   if(found)return {set,term:found[0]};
 }
}
