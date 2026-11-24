const vocabulary = {
 tiga:['三','tiga puluh 是三十。'],tehnya:['这份茶','teh（茶）＋ -nya，指点过的茶。'],
 mau:['想要','放在动词前表示意愿。'],pesan:['点、订','点餐口语常用词根 pesan。较正式的 memesan 加上主动动词前缀 meN-，词首 p 在这个形式中脱落。'],apa:['什么','此处询问所点的东西，占据宾语位置。'],
 saya:['我','礼貌、中性的第一人称，在本句作主语。'],satu:['一','放在饮品名称前，点单时可省略表示杯子的量词。'],dua:['二','替换 satu，饮品名称保持原形。'],kopi:['咖啡','名词，后面可接 panas 说明温度。'],panas:['热的','形容词，在 kopi panas 中修饰前面的 kopi。'],
 di:['在','地点介词，与后面的地点分写，如 di sini。'],sini:['这里','指靠近说话人的地方。di sini＝在这里，ke sini＝到这里。ini 表示“这、这个”，如 kopi ini＝这杯咖啡。现代用法中把 sini 整体作为地点词学习，无须拆成 s- 和 ini。'],atau:['或者','连接两个可选项。'],dibawa:['被带走','di-（被动前缀）＋ bawa（带）。前缀与动词连写；对照 di sini 中分写的地点介词 di。'],pulang:['回家、回去','跟在 dibawa 后面说明带回去；dibawa pulang 在点单时指打包。'],
 saja:['就、即可','放在所选项之后，di sini saja 表示“就在这儿”。'],berapa:['多少','询问数量或金额。'],harganya:['它的价格','harga（价格）＋ -nya（附着在词尾，指回双方正在谈的饮品）。'],
 lima:['五','数词。'],belas:['十几的构词成分','lima belas＝10＋5；dua belas＝10＋2。'],ribu:['千','前面的整个数乘以 1,000。'],rupiah:['印尼盾','货币单位，放在金额之后。'],
 teh:['茶','teh panas＝热茶。'],americano:['美式咖啡','菜单饮品名，可直接放在数量后。'],es:['冰','es americano 指冰美式，es 放在饮品名前。'],latte:['拿铁','菜单借词，作为一个完整饮品名使用。'],cappuccino:['卡布奇诺','菜单常见的意大利语拼写，作为完整饮品名使用。'],

 "ini": [
  "这、这个",
  "指眼前递出的东西。"
 ],
 "puluh": [
  "十（整十构词）",
  "dua puluh＝二十，再乘 ribu 得两万。"
 ],
 "kembaliannya": [
  "找给您的零钱",
  "kembali（返回）→ kembalian（找零，后缀 -an）→ kembaliannya（这笔找零，附着成分 -nya）。"
 ],
 "silakan": [
  "请",
  "置于动词前，表示礼貌邀请或指引。"
 ],
 "tunggu": [
  "等",
  "动词词根，此处直接用来请人等候。"
 ],
 "sebentar": [
  "片刻",
  "表示持续时间，tunggu sebentar＝稍等一下。"
 ],
 "baik": [
  "好、好的",
  "单独回应表示接受。"
 ],
 "kopinya": [
  "这杯咖啡",
  "kopi（咖啡）＋ -nya，指双方知道的那杯。"
 ],
 "terima": [
  "接收",
  "和 kasih 搭配构成固定致谢语。"
 ],
 "kasih": [
  "关爱",
  "在 terima kasih 中随整个表达理解为“谢谢”。"
 ],
 "sama": [
  "同样的",
  "重叠成 sama-sama，在回应感谢时表示“不客气”。"
 ]

};
function showWords(target, sentence, detail){
 detail.textContent='点原句中的词，听发音、看释义。';
 let selected;
 target.replaceChildren(...sentence.match(/[a-z]+|[^a-z]+/gi).map(token=>{
   const entry=vocabulary[token.toLowerCase()];
   if(!entry)return document.createTextNode(token);
   const button=document.createElement('button');
   button.textContent=token;
   button.onclick=()=>{
     selected?.removeAttribute('aria-pressed');selected=button;
     button.setAttribute('aria-pressed','true');
     detail.textContent=token+'　'+entry[0]+'。'+entry[1];speak(token);
     if(token.toLowerCase()==='pulang'){
       const rule=document.createElement('a');
       rule.href='alphabet.html?from='+(at+1)+'#ng';rule.textContent='学习 ng 的读音';detail.append(rule);
     }
     const found=lookupWord(token);
     if(found){
       const link=document.createElement('a');link.href=wordUrl(found.set,found.term)+'&from='+(at+1);
       link.textContent='查看「'+wordSets[found.set].name+'」词集 ›';detail.append(link);
     }
   };
   return button;
 }));
}
Object.assign(vocabulary,{
 minum:['喝','动词，此处接疑问宾语 apa。'],pesanannya:['这份订单','pesan（订）＋ -an → pesanan（订单），再加 -nya 指这份订单。'],
 uangnya:['所付的钱','uang（钱）＋ -nya，指刚递来的钱。'],pas:['正好','在 Uangnya pas 中作谓语，表示金额刚好。'],
 banyak:['很多','位于 terima kasih 后加强谢意。'],sampai:['直到','sampai jumpa 整体表示再见。'],jumpa:['相见','与 sampai 组成道别语。'],
 empat:['四','empat puluh＝四十。'],enam:['六','enam puluh＝六十。'],tujuh:['七','tujuh puluh＝七十。'],delapan:['八','delapan puluh＝八十。'],
 sepuluh:['十','se- 表示一，sepuluh 是十。'],seratus:['一百','se-（一）＋ ratus（百）。']
});

Object.assign(vocabulary,{
 sembilan:['九','sembilan belas＝十九。'],sebelas:['十一','sebelas ribu＝一万一千。'],
 ratus:['百','dua ratus＝二百。'],seribu:['一千','se-（一）＋ ribu（千），表示一千。'],
 juta:['百万','satu juta＝一百万。'],miliar:['十亿','satu miliar＝十亿。'],
 triliun:['万亿','satu triliun＝一万亿。'],kuadriliun:['千万亿','表示 10 的 15 次方。']
});
