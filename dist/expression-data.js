const expressionTopics={
 place:['位置与方向','⌖','di · ke · dari',[
 ['di sini','在这里','taxi','Tolong berhenti di sini.','请在这里停车。'],
 ['ke sini','到这里来','taxi','Bisa ke sini?','可以到这里来吗？'],
 ['dari sini','从这里','taxi','Berapa jauh dari sini?','离这里有多远？'],
 ['ke sana','到那里去','taxi','Saya mau ke sana.','我想去那里。'],
 ['kiri','左','taxi','Belok kiri di depan.','在前面左转。'],
 ['kanan','右','taxi','Belok kanan di depan.','在前面右转。'],
 ['lurus','直行','taxi','Lurus saja.','一直往前就好。']]],
 quantity:['数量与量词','№','orang · gelas · porsi',[
 ['orang','人、位','restaurant','Untuk dua orang.','两位用餐。'],
 ['gelas','杯','restaurant','Dua gelas teh, tolong.','请来两杯茶。'],
 ['porsi','份','restaurant','Saya pesan dua porsi nasi goreng.','我要两份炒饭。'],
 ['botol','瓶','restaurant','Dua botol air mineral, tolong.','请来两瓶矿泉水。'],
 ['kamar','房间','hotel','Saya perlu dua kamar.','我需要两个房间。']]],
 state:['状态与否定','◉','sudah · belum · masih',[
 ['sudah','已经','hotel','Saya sudah memesan kamar.','我已经订了房间。'],
 ['belum','还没','hotel','Saya belum memesan kamar.','我还没订房。'],
 ['masih','仍然、还','hotel','Apakah masih ada kamar?','还有房间吗？'],
 ['tidak','不','hotel','Saya tidak perlu sarapan.','我不需要早餐。'],
 ['bukan','不是','hotel','Ini bukan kamar saya.','这不是我的房间。'],
 ['hanya','仅、只','hotel','Saya hanya perlu satu kamar.','我只需要一个房间。']]],
 request:['意愿与请求','☏','mau · boleh · tolong',[
 ['mau','想要','restaurant','Saya mau pesan kopi.','我想点咖啡。'],
 ['bisa','能、可以','restaurant','Bisa bayar tunai?','可以付现金吗？'],
 ['boleh','可以、获准','restaurant','Boleh saya duduk di sini?','我可以坐这里吗？'],
 ['perlu','需要','restaurant','Saya perlu satu gelas lagi.','我还需要一个杯子。'],
 ['tolong','请帮忙','restaurant','Tolong bawa menunya.','请把菜单拿来。'],
 ['silakan','请（邀请对方）','restaurant','Silakan duduk.','请坐。',1]]],
 choice:['指示与选择','⇄','ini · itu · atau',[
 ['ini','这','market','Ini uangnya.','给您钱。'],['itu','那','market','Berapa harga kopi itu?','那款咖啡多少钱？'],
 ['yang ini','这个','market','Saya pilih yang ini.','我选这个。'],['yang itu','那个','market','Saya pilih yang itu.','我选那个。'],
 ['atau','或者','market','Tunai atau kartu?','现金还是刷卡？',1],['saja','就、即可','market','Yang ini saja.','就这个吧。']]],
 connect:['连接与条件','∞','dan · karena · kalau',[
 ['dan','和','discuss','Kita perlu data dan dokumen.','我们需要数据和文件。'],
 ['atau','或者','discuss','Hari Kamis atau Jumat?','周四还是周五？'],
 ['tapi','但是','discuss','Saya setuju, tapi perlu waktu.','我同意，但需要时间。'],
 ['karena','因为','discuss','Kita perlu rapat karena ada perubahan.','因为有变化，我们需要开会。'],
 ['kalau','如果','discuss','Kalau ada waktu, kita bahas besok.','如果有时间，我们明天讨论。'],
 ['jadi','所以','discuss','Datanya belum siap, jadi kita tunggu.','数据还没准备好，所以我们先等一等。']]]
};
function expressionMatch(line,pos,preferred){
 const tokens=studyTokens(line),hits=[];
 for(const [key,topic] of Object.entries(expressionTopics)){
   for(const [term,meaning] of topic[3]){
     const words=term.split(' ');
     for(let start=Math.max(0,pos-words.length+1);start<=pos;start++){
       if(words.every((w,n)=>tokens[start+n]===w))hits.push({key,term,meaning,start,length:words.length});
     }
   }
 }
 return hits.sort((a,b)=>b.length-a.length||Number(b.key===preferred)-Number(a.key===preferred))[0];
}
const expressionGloss={
 berhenti:'停下；ber- 加 henti',bisa:'能够、可以',jauh:'远',sana:'那里',belok:'转弯',kiri:'左边',depan:'前方',kanan:'右边',lurus:'直、直行',
 gelas:'杯子；也可计量饮品',teh:'茶',mineral:'矿物的；air mineral 是矿泉水',bukan:'不是，否定身份或事物',hanya:'只、仅',kopi:'咖啡',lagi:'再、另外',
 bawa:'拿、带',menunya:'菜单；menu 加 -nya',harga:'价格',itu:'那、那个',pilih:'选、选择',dan:'和',tapi:'但是',waktu:'时间',karena:'因为',
 perubahan:'变化；词根 ubah',datanya:'这些数据；data 加 -nya',siap:'准备好',jadi:'所以、因此'
};
