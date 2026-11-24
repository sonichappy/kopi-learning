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
const structures = [
 [['（顾客）','省略的主语'],['mau','意愿'],['pesan','动作'],['apa','疑问宾语']],
 [['Saya','主语'],['mau pesan','意愿＋动作'],['satu kopi panas','宾语：数量＋饮品＋温度']],
 [['Di sini','选项一：在店内'],['atau','选择连词'],['dibawa pulang','选项二：打包带走']],
 [['Di sini','选定地点'],['saja.','限定：就好'],['Berapa','询问金额'],['harganya?','所问对象：本单价格']],
 [['Lima belas','15'],['ribu','× 1,000'],['rupiah','货币单位']],
[
 [
  "Ini",
  "递出的钱"
 ],
 [
  "dua puluh ribu",
  "金额"
 ]
],
[
 [
  "Kembaliannya",
  "话题：找零"
 ],
 [
  "lima ribu",
  "金额"
 ],
 [
  "Silakan",
  "礼貌标记"
 ],
 [
  "tunggu",
  "动作"
 ],
 [
  "sebentar",
  "时长"
 ]
],
[
 [
  "Baik",
  "独立应答"
 ]
],
[
 [
  "Ini",
  "指示"
 ],
 [
  "kopinya",
  "所递物品"
 ]
],
[
 [
  "Terima kasih",
  "固定致谢语"
 ]
],
[
 [
  "Sama-sama",
  "固定答谢语"
 ]
]
];
const patterns = [
 '店员省略了面对面交谈中明确的“你”。回答时，把 apa 的位置换成要点的饮品。',
 '先说谁想做什么，再说点什么。宾语内部，satu 在名词前，panas 在名词后。',
 '这是省略式选择问句。第一项用地点短语表示堂食，第二项用被动动词短语表示把饮品带走。',
 '这里有两个句子。第一句回应堂食或打包；第二句单独问价，也可以说 Harganya berapa?',
 '这是省略了“价格是”的报价。lima belas ribu＝15 × 1,000；lima puluh ribu＝50 × 1,000。',
"指着现金说 Ini＋金额；场景明确时可省略 rupiah。",
"报价句直接把金额放在找零之后。接着用 silakan＋动作礼貌地请对方稍等。",
"形容词 baik 可以独立成句，表示同意或接受安排。",
"递东西时用 Ini＋名词，如 Ini kopinya（给您咖啡）。",
"terima kasih 整体表达谢意，可以单独成句。",
"sama-sama 是重叠形式，这里整体用来回应感谢。"
];
function showWords(target, sentence, detail){
 detail.textContent='';
 const buttons=sentence.match(/[A-Za-z]+/g).map(word=>{
   const [meaning, explanation]=vocabulary[word.toLowerCase()];
   const button=document.createElement('button');
   button.textContent=word+' · '+meaning;
   button.onclick=()=>{detail.textContent=word+'：'+explanation;speak(word)};
   return button;
 });
 target.replaceChildren(...buttons);
}
function showStructure(index){
 const two = order.count === 'dua';
 let groups = structures[index];
 let pattern = patterns[index];
 if (index === 1) {
   groups = [['Saya','主语'],['mau pesan','意愿＋动作'],[order.count+' '+order.drink,'宾语：数量＋饮品']];
   pattern = 'Saya mau pesan 后接数量和饮品。这里点的是'+drinks[order.drink]+'。';
 } else if (two && index === 4) {
   groups = [['Tiga puluh','30'],['ribu','× 1,000'],['rupiah','货币单位']];
   pattern = 'tiga puluh ribu＝30 × 1,000，表示这笔订单的总金额。';
 } else if (two && index === 5) {
   groups = [['Ini','递出的钱'],['lima puluh ribu','付款金额']];
 } else if (two && index === 6) {
   groups = [['Kembaliannya','找零'],['dua puluh ribu','金额'],...groups.slice(2)];
 } else if (index === 8 && order.drink === 'teh panas') {
   groups = [['Ini','指示'],['tehnya','所递饮品']];
   pattern = '递东西时用 Ini＋名词。这里用 tehnya 指刚点的茶。';
 }
 const parts=groups.map(([phrase,role])=>{
   const part=document.createElement('span');
   const label=document.createElement('small');
   label.textContent=role;
   part.append(phrase,label);
   return part;
 });
 el('structure').replaceChildren(...parts);
 el('pattern').textContent=pattern;
}
