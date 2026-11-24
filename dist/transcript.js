const dialogue = el("dialogue");
const selection = (order.count+' '+order.drink).replaceAll(' ','-');
const dialogueStarts = orderCues[selection];
dialogue.src = selection === 'satu-kopi-panas' ? 'audio/cafe-dialogue.wav?v=checkout4' : 'audio/dialogue-'+selection+'.m4a';
bindSpeed(dialogue);
window.addEventListener("pagehide",()=>dialogue.pause());
const turns = [
 ...lines.slice(0,3),
 ['顾客','Di sini saja.','就在这里喝。'],
 ['顾客','Berapa harganya?','多少钱？'],
 ...lines.slice(4)
];
const transcriptRows = turns.map(([role, sentence, meaning], index) => {
 const row = document.createElement('li');
 const button = document.createElement('button');
 const speaker = document.createElement('b');
 const phrase = document.createElement('span');
 const translation = document.createElement('small');
 speaker.textContent = role;
 phrase.lang = 'id';
 phrase.textContent = sentence;
 translation.textContent = meaning;
 button.append(speaker, phrase, translation);
 button.onclick = () => {
   dialogue.currentTime = dialogueStarts[index];
   dialogue.play().catch(() => { el('msg').textContent = '请点播放器的播放键继续。'; });
 };
 row.append(button);
 el('transcript').append(row);
 return button;
});
function highlightSentence(){
 let current = 0;
 while(current+1 < dialogueStarts.length && dialogueStarts[current+1] <= dialogue.currentTime) current++;
 transcriptRows.forEach((button,index) => {
   button.setAttribute('aria-current', String(current === index));
 });
}
for(const event of ['play','timeupdate','pause','seeking','seeked','ended','loadedmetadata']){
 dialogue.addEventListener(event,highlightSentence);
}
highlightSentence();
