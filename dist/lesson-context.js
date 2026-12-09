function sceneRows(id,settings){
 const lesson=lessons[id]||lessons.hotel;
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
 const vars=slots();
 return lesson.lines.filter(row=>{if(!row[5])return true;const [k,allowed]=row[5].split('=');return allowed.split(',').includes(String(index(k)))}).map(([role,title,body,rule,fields=''])=>{
   const parts=body.split('|').map(p=>p.split('/').map((s,i)=>s.replace(/\{(\w+)\}/g,(_,k)=>vars[k][i]).replace(/([?？])\./g,'$1')));
   const line=parts.map(p=>p[0]).join(' ');return {role,title,parts,rule,fields,text:line[0].toUpperCase()+line.slice(1),zh:parts.map(p=>p[1]).join('')};
 });
}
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
