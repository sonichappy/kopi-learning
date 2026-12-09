const recordedMoney = new Set([
 "dua-puluh-lima-ribu-rupiah",
 "dua-puluh-ribu-rupiah",
 "empat-puluh-ribu-rupiah",
 "ini-dua-puluh-lima-ribu",
 "ini-dua-puluh-ribu",
 "ini-empat-puluh-ribu",
 "ini-kopinya",
 "ini-lima-belas-ribu",
 "ini-lima-puluh-ribu",
 "ini-pesanannya",
 "ini-seratus-ribu",
 "ini-tehnya",
 "ini-tiga-puluh-ribu",
 "kembaliannya-delapan-puluh-lima-ribu",
 "kembaliannya-delapan-puluh-lima-ribu-silakan-tunggu-sebentar",
 "kembaliannya-delapan-puluh-ribu",
 "kembaliannya-delapan-puluh-ribu-silakan-tunggu-sebentar",
 "kembaliannya-dua-puluh-lima-ribu",
 "kembaliannya-dua-puluh-lima-ribu-silakan-tunggu-sebentar",
 "kembaliannya-dua-puluh-ribu",
 "kembaliannya-dua-puluh-ribu-silakan-tunggu-sebentar",
 "kembaliannya-enam-puluh-ribu",
 "kembaliannya-enam-puluh-ribu-silakan-tunggu-sebentar",
 "kembaliannya-lima-puluh-ribu",
 "kembaliannya-lima-puluh-ribu-silakan-tunggu-sebentar",
 "kembaliannya-lima-ribu",
 "kembaliannya-lima-ribu-silakan-tunggu-sebentar",
 "kembaliannya-sepuluh-ribu",
 "kembaliannya-sepuluh-ribu-silakan-tunggu-sebentar",
 "kembaliannya-tiga-puluh-lima-ribu",
 "kembaliannya-tiga-puluh-lima-ribu-silakan-tunggu-sebentar",
 "kembaliannya-tiga-puluh-ribu",
 "kembaliannya-tiga-puluh-ribu-silakan-tunggu-sebentar",
 "kembaliannya-tujuh-puluh-lima-ribu",
 "kembaliannya-tujuh-puluh-lima-ribu-silakan-tunggu-sebentar",
 "kembaliannya-tujuh-puluh-ribu",
 "kembaliannya-tujuh-puluh-ribu-silakan-tunggu-sebentar",
 "lima-belas-ribu-rupiah",
 "lima-puluh-ribu-rupiah",
 "tiga-puluh-ribu-rupiah",
 "uangnya-pas",
 "uangnya-pas-silakan-tunggu-sebentar"
]);
function dynamicMoney(text,card){
 return card>=4 && card<=6 && !recordedMoney.has(audioFile(text).slice(6,-4));
}
const clipCache=new Map();
function fetchClip(url){
 if(!clipCache.has(url)){
   clipCache.set(url,fetch(url).then(async r=>{
     if(!r.ok)throw Error('audio unavailable');
     return new Uint8Array(await r.arrayBuffer());
   }).catch(error=>{clipCache.delete(url);throw error}));
 }
 return clipCache.get(url);
}
function combineClips(clips,gaps){
 const pieces=[],header=clips[0].slice(0,44);
 let length=0;
 for(const [index,clip] of clips.entries()){
   const pcm=clip.subarray(44),gap=new Uint8Array(Math.round((gaps[index]||0)*44100)*2);
   pieces.push(pcm,gap);length+=pcm.length+gap.length;
 }
 const view=new DataView(header.buffer);
 view.setUint32(4,length+36,true);view.setUint32(40,length,true);
 const data=new Uint8Array(44+length);data.set(header);
 let offset=44;
 for(const part of pieces){data.set(part,offset);offset+=part.length}
 return data;
}
async function sentenceClip(text,card){
 if(!dynamicMoney(text,card))return fetchClip(audioFile(text)+'?v=roles33');
 const sentences=text.match(/[^.!?]+[.!?]/g);
 if(sentences.length>1){
   const parts=await Promise.all(sentences.map(s=>sentenceClip(s.trim(),card)));
   return combineClips(parts,[.24]);
 }
 if(!/ribu|seribu|juta|miliar|triliun|kuadriliun/i.test(text))return fetchClip(audioFile(text)+'?v=roles33');
 return numberClip(text,card===5?'M2':'F2');
}
async function numberClip(text,voice='F2'){
 if(text==='nol')return fetchClip(audioFile(text)+'?v=roles33');
 const words=text.toLowerCase().match(/[a-z]+/g),urls=[];
 for(let i=0;i<words.length;i++){
   let chunk=words[i];
   if(['belas','puluh'].includes(words[i+1]))chunk+='-'+words[++i];
   urls.push('audio/money/'+voice+'-'+chunk+'.wav');
 }
 return combineClips(await Promise.all(urls.map(fetchClip)),[]);
}
