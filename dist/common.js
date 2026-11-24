const el=id=>document.getElementById(id);
const lines=[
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
