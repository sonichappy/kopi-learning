const el=id=>document.getElementById(id);
const drinks = {
 'kopi panas':'热咖啡', americano:'美式咖啡', 'es americano':'冰美式',
 latte:'拿铁', cappuccino:'卡布奇诺', 'teh panas':'热茶'
};
const orderKey = 'kopi-course-order';
function bindSpeed(audio) {
 const buttons=document.querySelectorAll('[data-rate]');
 let rate=1;
 function apply(){
   audio.defaultPlaybackRate=rate;audio.playbackRate=rate;audio.preservesPitch=true;
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.rate)===rate)));
 }
 buttons.forEach(b=>b.onclick=()=>{rate=Number(b.dataset.rate);apply()});
 audio.addEventListener('ratechange',()=>{if(audio.playbackRate!==rate)apply()});
 apply();
}
const defaults = {
 ask:'pesan', count:'satu', drink:'kopi panas', first:'here', dining:'here',
 unit:'15', cash:'20', confirm:'wait', reply:'brief', handover:'drink', thanks:'brief', farewell:'brief'
};
const fields = [
 ['询问点单','ask','问法',{pesan:'想点什么',minum:'想喝什么'}],
 ['顾客点单','count','杯数',{satu:'一杯',dua:'两杯'},'drink','饮品',drinks],
 ['询问用餐方式','first','询问顺序',{here:'先问堂食',away:'先问外带'}],
 ['选择并问价','dining','用餐方式',{here:'堂食',away:'外带'}],
 ['店员报价','unit','练习单价',null],
 ['顾客付款','cash','实付金额',null],
 ['确认收款','confirm','收款回应',null],
 ['顾客回应','reply','回应方式',{brief:'好的',thank:'好的，谢谢'}],
 ['交付饮品','handover','交付时提及',{drink:'饮品',order:'订单'}],
 ['顾客致谢','thanks','感谢程度',{brief:'谢谢',many:'非常感谢'}],
 ['店员道别','farewell','收尾方式',{brief:'回应感谢',bye:'回应并道别'}]
];
const totalOf = o => Number(o.unit) * (o.count === 'dua' ? 2 : 1);
const paidOf = o => o.cash === 'exact' ? totalOf(o) : Number(o.cash);
const rp = thousands => (1000*thousands).toLocaleString('id-ID');
function optionsFor(o, name, options) {
 if (name === 'confirm') {
   const action = paidOf(o) === totalOf(o) ? '确认金额刚好' : '报找零';
   return {brief:action, wait:action+'并请稍等'};
 }
 return options;
}
// Keep both cups, the payment and their rupiah display within exact integer arithmetic.
const maxCash=Math.floor(Number.MAX_SAFE_INTEGER/1000);
const maxUnit=Math.floor(maxCash/2);
function validAmount(value,limit){
 return /^\d+$/.test(String(value)) && Number(value)>0 && Number(value)<=limit;
}
function readOrder(){
 let saved;
 try {saved=JSON.parse(localStorage.getItem(orderKey))} catch {}
 const o={...defaults};
 for (const [,key,,options,second,,more] of fields) {
   if (options && Object.hasOwn(options,saved?.[key])) o[key]=saved[key];
   if (second && Object.hasOwn(more,saved?.[second])) o[second]=saved[second];
 }
 if(validAmount(saved?.unit,maxUnit))o.unit=String(Number(saved.unit));
 o.cash=saved?.cash ?? (o.count==='dua'?'50':'20');
 if (!validAmount(o.cash,maxCash)||Number(o.cash)<totalOf(o)) o.cash='exact';
 o.confirm=saved?.confirm==='brief'?'brief':'wait';
 if(saved?.notice && o.cash==='exact')o.notice=true;
 return o;
}
let order=readOrder();
function underThousand(n){
 const units=['','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan'];
 if(n<10)return units[n];
 if(n===10)return 'sepuluh';
 if(n===11)return 'sebelas';
 if(n<20)return units[n-10]+' belas';
 if(n<100)return (units[Math.floor(n/10)]+' puluh '+units[n%10]).trim();
 const hundreds=Math.floor(n/100);
 return ((hundreds===1?'seratus':units[hundreds]+' ratus')+' '+underThousand(n%100)).trim();
}
function money(thousands){
 const scales=['ribu','juta','miliar','triliun','kuadriliun'];
 const parts=[];
 for(let i=0;thousands>0;i++,thousands=Math.floor(thousands/1000)){
   const group=thousands%1000;
   if(group)parts.unshift(group===1&&i===0?'seribu':underThousand(group)+' '+scales[i]);
 }
 return parts.join(' ');
}
const cap=s=>s[0].toUpperCase()+s.slice(1);
const audioFile=s=>'audio/'+s.toLowerCase().match(/[a-z]+/g).join('-')+'.wav';
function makeCards(o){
 const total=totalOf(o),paid=paidOf(o),change=paid-total;
 const here='di sini',away='dibawa pulang',dine=o.dining==='here';
 const [first,last]=o.first==='here'?[here,away]:[away,here];
 const how=dine?here:away, ask=o.ask==='pesan'?'点':'喝';
 const wait=o.confirm==='wait',reply=o.reply==='thank',many=o.thanks==='many',bye=o.farewell==='bye';
 const item=o.handover==='order'?'pesanannya':o.drink==='teh panas'?'tehnya':'kopinya';
 const itemZh={pesanannya:'订单',tehnya:'茶',kopinya:'咖啡'}[item];
 const qty=o.count==='satu'?1:2;
 const card=(text,zh,parts,note)=>({text,zh,parts,note});
 return [
 card('Mau '+o.ask+' apa?','想'+ask+'什么？',[['Mau','意愿'],[o.ask,'动作'],['apa','疑问宾语']],'面对面点单可以省略主语。apa 问所点的东西。'+(o.ask==='pesan'?'pesan 分为 pe-san，第一个 e 读轻元音 /ə/。':'minum 分为 mi-num，词尾双唇合拢发 m。')),
 card('Saya mau pesan '+o.count+' '+o.drink+'.','我想点'+(qty===1?'一':'两')+'杯'+drinks[o.drink]+'。',[['Saya','主语'],['mau pesan','意愿＋动作'],[o.count,'数量'],[o.drink,'饮品']],'数量放在饮品前。点两杯也用同一个饮品名称。'),
 card(cap(first)+' atau '+last+'?',o.first==='here'?'堂食还是外带？':'外带还是堂食？',[[first,'选项一'],['atau','还是'],[last,'选项二']],'atau 连接两个选择。di sini 的 di 是地点介词，dibawa 的 di- 是被动前缀。'),
 card(cap(how)+' saja. Berapa harganya?',(dine?'堂食':'外带')+'就好。多少钱？',[[how,'选择'],['saja','限定'],['Berapa','问金额'],['harganya','这笔订单的价格']],'先回答用餐方式，再用 Berapa harganya 单独问价。'),
 card(cap(money(total))+' rupiah.',rp(total)+' 印尼盾。',[[money(total),'应付总额'],['rupiah','货币单位']],rp(o.unit)+' × '+qty+' = '+rp(total)+' 印尼盾。'),
 card('Ini '+money(paid)+'.','给您 '+rp(paid)+' 印尼盾。',[['Ini','指递出的现金'],[money(paid),'实付金额']],'递钱时用 Ini 加金额。应付 '+rp(total)+'，实付 '+rp(paid)+'。'),
 card((change?'Kembaliannya '+money(change)+'.':'Uangnya pas.')+(wait?' Silakan tunggu sebentar.':''),(change?'找您 '+rp(change)+' 印尼盾。':'金额刚好。')+(wait?'请稍等。':''),[...(change?[['Kembaliannya','找零'],[money(change),'金额']]:[['Uangnya','所付的钱'],['pas','正好']]),...(wait?[['Silakan','礼貌邀请'],['tunggu sebentar','稍等片刻']]:[])],rp(paid)+' − '+rp(total)+' = '+rp(change)+' 印尼盾。'),
 card(reply?'Baik, terima kasih.':'Baik.',reply?'好的，谢谢。':'好的。',[['Baik','应答'],...(reply?[['terima kasih','致谢']]:[])],'Baik 单独使用就能表示接受。'),
 card('Ini '+item+'.','这是您的'+itemZh+'。',[['Ini','指示'],[item,'所递物品']],(dine?'堂食时递上饮品。':'外带时递上打包好的订单。')+'-nya 指回顾客刚点的东西。'),
 card('Terima kasih'+(many?' banyak':'')+'.',many?'非常感谢。':'谢谢。',[['Terima kasih','固定致谢语'],...(many?[['banyak','加深程度']]:[])],'terima kasih 整体表示感谢。'),
 card('Sama-sama.'+(bye?' Sampai jumpa!':''),bye?'不客气。再见！':'不客气。',[['Sama-sama','回应感谢'],...(bye?[['Sampai jumpa','道别']]:[])],'sama-sama 是重叠形式，在这里用来回应感谢。')
 ];
}
const roleAt=i=>i%2===0?'店员':'顾客';
function cardIndex(){
 const n=Number(new URLSearchParams(location.search).get('card'))-1;
 return Number.isInteger(n)&&n>=0&&n<fields.length?n:0;
}
function watchOrder(refresh){
 function sync(){
   const latest=readOrder();
   if(JSON.stringify(latest)!==JSON.stringify(order)){order=latest;refresh()}
 }
 window.addEventListener('pageshow',sync);
 window.addEventListener('storage',e=>{if(!e.key||e.key===orderKey)sync()});
}
