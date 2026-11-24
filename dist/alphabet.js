const player = new Audio();
bindSpeed(player);
window.addEventListener('pagehide', () => player.pause());
function play(slug) {
  el('msg').textContent = '';
  player.src = 'audio/' + slug + '.wav';
  player.playbackRate = player.defaultPlaybackRate;
  player.play().catch(error => {
    if (error.name !== 'AbortError') el('msg').textContent = '音频未能播放，请重试。';
  });
}
const keys = [];
function addKey(container, value, label) {
  const button = document.createElement('button');
  button.textContent = label;
  button.onclick = () => {
    history.replaceState(null, '', location.search + '#' + value);
    displaySound();
    el('sound').scrollIntoView({block:'start'});
  };
  keys.push([value, button]);
  el(container).append(button);
}
for (const [letter] of alphabet.slice(0,26)) addKey('letters',letter,letter);
for (const [key,label] of [['E','e 的读音'],['ng','ng 鼻音'],['ny','ny 鼻音']]) addKey('rules',key,label);
function displaySound() {
  player.pause();
  const [letter,name,word,meaning,note] = alphabet.find(row => row[0] === location.hash.slice(1)) || alphabet[0];
  const single = letter.length === 1;
  el('soundTitle').textContent = single ? letter + ' · ' + name : letter;
  el('soundNote').textContent = note;
  el('example').replaceChildren();
  const start = word.indexOf(letter.toLowerCase());
  const mark = document.createElement('mark');
  mark.textContent = word.slice(start, start + letter.length);
  el('example').append(word.slice(0,start), mark, word.slice(start + letter.length) + '　' + meaning);
  el('exampleAudio').onclick = () => play(word);
  el('nameAudio').hidden = !single;
  el('nameAudio').onclick = () => play('letter-' + letter.toLowerCase());
  el('context').hidden = letter !== 'ng';
  el('sentenceAudio').onclick = () => play('di-sini-atau-dibawa-pulang');
  const from = Number(new URLSearchParams(location.search).get('from'));
  if (Number.isInteger(from) && from >= 1 && from <= 11) {
    el('scene').href = 'study.html?card=' + from;
    el('scene').textContent = '回到原句';
  }
  for (const [value, button] of keys) button.setAttribute('aria-pressed',String(value === letter));
  try {localStorage.setItem('kopi-sound-progress', JSON.stringify({letter,updated:Date.now()}))} catch {}
}
window.addEventListener('hashchange', displaySound);
displaySound();
