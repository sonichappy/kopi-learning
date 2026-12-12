/* 关键印尼语 · 共享增强模块（PWA / 生词与错题本 / 口语贴士 / 进度备份） */
(function () {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }
})();

const kopiNotebook = (() => {
  const KEY = 'kopi-notebook-v1';
  function read() {
    try {
      const parsed = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  function write(items) {
    try {
      localStorage.setItem(KEY, JSON.stringify(items.slice(0, 120)));
    } catch {}
  }
  function add({ id, text, zh = '', source = '收藏', href = '', audio = '' }) {
    if (!id || !text) return;
    const list = read();
    const idx = list.findIndex(item => item.id === id);
    const entry = { id, text, zh, source, href, audio, updated: Date.now(), misses: 1 };
    if (idx >= 0) {
      entry.misses = (list[idx].misses || 1) + (source === '收藏' ? 0 : 1);
      list.splice(idx, 1);
    }
    list.unshift(entry);
    write(list);
  }
  function remove(id) {
    write(read().filter(item => item.id !== id));
  }
  function has(id) {
    return read().some(item => item.id === id);
  }
  function toggle(item) {
    if (has(item.id)) {
      remove(item.id);
      return false;
    }
    add(item);
    return true;
  }
  function exportBackup() {
    const dump = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('kopi-') || k.startsWith('lesson-progress:') || k.startsWith('key-scene:'))) {
          dump[k] = localStorage.getItem(k);
        }
      }
    } catch {}
    return JSON.stringify({ app: 'kopi-learning', exportedAt: new Date().toISOString(), data: dump }, null, 2);
  }
  function importBackup(rawText) {
    const parsed = JSON.parse(rawText);
    const data = parsed?.data && typeof parsed.data === 'object' ? parsed.data : null;
    if (!data) throw new Error('无效的备份文件格式');
    let count = 0;
    for (const [k, v] of Object.entries(data)) {
      if ((k.startsWith('kopi-') || k.startsWith('lesson-progress:') || k.startsWith('key-scene:')) && typeof v === 'string') {
        localStorage.setItem(k, v);
        count++;
      }
    }
    return count;
  }
  return { list: read, add, remove, has, toggle, exportBackup, importBackup };
})();

const JAKARTA_CASUAL_RULES = [
  [/\bdibawa pulang\b/i, 'bungkus / takeaway', '本地咖啡馆和街边小馆打包最常直接说 “bungkus”（包起来）或 “takeaway”。'],
  [/\bdi sini saja\b/i, 'di sini aja / minum sini', '口语中 saja 几乎总省读为 aja，“在这儿喝”常说 di sini aja。'],
  [/\bberapa harganya\b/i, 'berapaan? / jadi berapa?', '熟人或日常结账时常把 Berapa harganya? 简化成 “Jadi berapa?”（一共多少？）。'],
  [/\bterima kasih banyak\b/i, 'makasih banyak ya!', '日常口语常把 terima kasih 缩成 makasih，句尾加个 ya 更亲切自然。'],
  [/\bterima kasih\b/i, 'makasih / makasih ya', '在咖啡厅、打车时说 makasih（多谢）非常地道友好。'],
  [/\btidak\b/i, 'nggak / gak', '雅加达及爪哇日常口语几乎都把书面否定词 tidak 说成 nggak 或 gak。'],
  [/\bsudah\b/i, 'udah', '日常口语常省略词首 s-，把 sudah 说成 udah（已经/好了）。'],
  [/\bbelum\b/i, 'belom', '口语里未完成常读得偏圆润：belom（还没）。'],
  [/\bbagaimana\b/i, 'gimana', '日常交流几乎把 bagaimana（怎么样）全说成 gimana。'],
  [/\bsaya\b/i, 'aku（熟人）/ saya（礼貌）', '对店员/陌生人用 saya 很得体；和同龄朋友聊天常换用更亲近的 aku。'],
  [/\bsaja\b/i, 'aja', '口语中 saja（就/而已）常缩读为 aja，如 satu aja（只要一杯）。'],
  [/\bmau pesan apa\b/i, 'mau pesen apa, Kak?', '本地店员常加称呼 Kak（不分男女，类似“亲/哥姐”）并把 pesan 读成 pesen。'],
  [/\bsilakan tunggu sebentar\b/i, 'ditunggu sebentar ya', '印尼咖啡师递完小票最常说的一句就是 “Ditunggu sebentar ya!”（稍等一下哈）。'],
  [/\buangnya pas\b/i, 'pas ya, makasih', '收银员确认零钱正好时，口语里常简短回一句 “Pas ya!”。']
];

function casualTipsFor(sentence) {
  if (!sentence) return [];
  const hits = [];
  const seen = new Set();
  for (const [pattern, casual, note] of JAKARTA_CASUAL_RULES) {
    if (pattern.test(sentence) && !seen.has(casual)) {
      seen.add(casual);
      hits.push({ casual, note });
      if (hits.length >= 2) break;
    }
  }
  return hits;
}

function renderCasualTipBlock(sentence) {
  const tips = casualTipsFor(sentence);
  if (!tips.length) return null;
  const details = document.createElement('details');
  details.className = 'casualTip';
  const summary = document.createElement('summary');
  summary.textContent = '本地人常这么说（雅加达口语版）';
  details.append(summary);
  for (const t of tips) {
    const row = document.createElement('div');
    row.className = 'casualRow';
    const badge = document.createElement('strong');
    badge.lang = 'id';
    badge.textContent = t.casual;
    const desc = document.createElement('p');
    desc.textContent = t.note;
    row.append(badge, desc);
    details.append(row);
  }
  return details;
}

function speakIdFallback(text, rate = 1) {
  if (!('speechSynthesis' in window)) return false;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'id-ID';
    u.rate = rate;
    const voices = window.speechSynthesis.getVoices?.() || [];
    const idVoice = voices.find(v => /^id/i.test(v.lang));
    if (idVoice) u.voice = idVoice;
    window.speechSynthesis.speak(u);
    return true;
  } catch {
    return false;
  }
}
