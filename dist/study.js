let at=0, question=null;
const player=new Audio();
window.addEventListener("pagehide",()=>player.pause());
function speak(sentence,rate=0.88){
 const key=sentence.toLowerCase().match(/[a-z]+/g).join('-');
 player.pause();
 player.src='audio/'+key+'.wav?v=studio2';
 player.playbackRate=rate/0.88;
 player.preservesPitch=true;
 el('msg').textContent='';
 player.play().catch(error=>{
   if(error.name!=='AbortError')el('msg').textContent='音频未能播放，请重新点按。';
 });
 return true;
}
function render(){player.pause();let [role,line,zh,tip]=lines[at];el('role').textContent=role;el('line').textContent=line;el('zh').textContent=zh;el('tip').textContent=tip;el('page').textContent=(at+1)+' / '+lines.length;el('prev').disabled=at===0;el('next').disabled=at===lines.length-1;showWords(el('words'),line,el('wordInfo'));showStructure(at); }
el('prev').onclick=()=>{at--;render()};el('next').onclick=()=>{at++;render()};el('normal').onclick=()=>speak(lines[at][1]);el('slow').onclick=()=>speak(lines[at][1],.68);el('test').onclick=()=>speak('pesan');
function order(){el('order').textContent='Saya mau pesan '+el('count').value+' '+el('drink').value+'.';showWords(el('orderWords'),el('order').textContent,el('orderInfo'))}
el('count').onchange=el('drink').onchange=order;el('readOrder').onclick=()=>speak(el('order').textContent);
el('quiz').onclick=()=>{let q=question??(Math.random()<.5?15:50);if(speak('Lima '+(q===15?'belas':'puluh')+' ribu rupiah.')){question=q;el('feedback').textContent='听完请选择金额。'}};
document.querySelectorAll('[data-price]').forEach(b=>b.onclick=()=>{if(question===null){el('feedback').textContent='请先点“出题或重听”。';return}if(Number(b.dataset.price)===question){el('feedback').textContent='答对了。点出题再练一次。';question=null}else el('feedback').textContent='再听一次，注意中间是 belas 还是 puluh。'});render();order();
