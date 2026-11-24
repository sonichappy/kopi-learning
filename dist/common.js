const el=id=>document.getElementById(id);
const baseLines=[
['店员','Mau pesan apa?','想点什么？','Mau /mau/ · pesan /pəsan/ · apa /apa/。pesan 分为 pe-san。第一个 e 读轻元音 /ə/。问句末尾的 apa 表示“什么”。'],
['顾客','Saya mau pesan satu kopi panas.','我想点一杯热咖啡。','satu 是数量，kopi 是饮品，panas 说明冷热。留意 panas 末尾的 s。'],
['店员','Di sini atau dibawa pulang?','在这里喝还是打包？','atau 表示“还是”，连接两个选项。pulang 末尾的 ng 是一个鼻音。'],
['顾客','Di sini saja. Berapa harganya?','在这里喝就好。多少钱？','di sini 表示“在这里”。问价时，berapa 问多少，harganya 指这份饮品的价格。'],
['店员','Lima belas ribu rupiah.','一万五千印尼盾。','lima belas 是十五，ribu 是千。把 belas 换成 puluh，金额就变成五万。'],
[
 "顾客",
 "Ini dua puluh ribu.",
 "给您两万印尼盾。",
 "递出现金时，ini 指手里的钱。把 dua puluh ribu 连成一个金额读。"
],
[
 "店员",
 "Kembaliannya lima ribu. Silakan tunggu sebentar.",
 "找您五千。请稍等。",
 "先说清找零金额，再另起一句请顾客等候。tunggu 中间的 ng 和后续的 g 都要读出来。"
],
[
 "顾客",
 "Baik.",
 "好的。",
 "回应店员时，一声简短的 Baik 就足够。"
],
[
 "店员",
 "Ini kopinya.",
 "您的咖啡好了。",
 "递杯时，kopinya 指顾客刚点的那杯咖啡。"
],
[
 "顾客",
 "Terima kasih.",
 "谢谢。",
 "把 terima kasih 当作一个完整的致谢表达来听和说。"
],
[
 "店员",
 "Sama-sama.",
 "不客气。",
 "sama-sama 两部分连贯读，回应对方的感谢。"
]];

const drinks = {
 'kopi panas':'热咖啡', americano:'美式咖啡', 'es americano':'冰美式',
 latte:'拿铁', cappuccino:'卡布奇诺', 'teh panas':'热茶'
};
const orderKey = 'kopi-course-order';
function readOrder() {
 let saved;
 try { saved = JSON.parse(localStorage.getItem(orderKey)); } catch {}
 return {
   count: saved?.count === 'dua' ? 'dua' : 'satu',
   drink: Object.hasOwn(drinks, saved?.drink) ? saved.drink : 'kopi panas'
 };
}
let order = readOrder();
function makeLines({count, drink}) {
 const rows = baseLines.map(row => row.slice());
 const two = count === 'dua';
 rows[1] = ['顾客', 'Saya mau pesan '+count+' '+drink+'.',
   '我想点'+(two?'两杯':'一杯')+drinks[drink]+'。',
   count+' 表示数量，'+drink+' 是饮品。点多杯时，饮品名称保持原形。'];
 if (two) {
   rows[4] = ['店员','Tiga puluh ribu rupiah.','三万印尼盾。','tiga puluh 是三十，再乘 ribu（一千），两杯合计三万。'];
   rows[5] = ['顾客','Ini lima puluh ribu.','给您五万印尼盾。','lima puluh ribu 是五万，ini 指递出的现金。'];
   rows[6] = ['店员','Kembaliannya dua puluh ribu. Silakan tunggu sebentar.','找您两万。请稍等。','五万减三万，找零 dua puluh ribu（两万）。'];
 }
 if (drink === 'teh panas') rows[8] = ['店员','Ini tehnya.','您的茶好了。','teh 加上 -nya，指顾客刚点的茶。'];
 return rows;
}
let lines = makeLines(order);
// Restore the current order when a mobile browser brings back a cached page.
function syncOrder() {
 const latest = readOrder();
 if (latest.count !== order.count || latest.drink !== order.drink) location.reload();
}
window.addEventListener('pageshow', syncOrder);
window.addEventListener('storage', e => { if (!e.key || e.key === orderKey) syncOrder(); });

function bindSpeed(audio) {
 const select = el('speed');
 function apply() {
   const rate = Number(select.value);
   audio.defaultPlaybackRate = rate;
   audio.playbackRate = rate;
   audio.preservesPitch = true;
 }
 select.addEventListener('change', apply);
 audio.addEventListener('ratechange', () => {
   if (audio.playbackRate !== Number(select.value)) apply();
 });
 apply();
}
