/* 关键印尼语 · 发音配对 & 句子拼图 */
(function () {
  const params = new URLSearchParams(location.search);
  const mode = params.get('mode') === 'sentence-builder' ? 'sentence-builder' : 'sound-match';
  const stage = document.getElementById('gameStage');
  const msg = document.getElementById('msg');
  const audio = new Audio();
  window.addEventListener('pagehide', () => audio.pause());

  function playFile(src) {
    msg.textContent = '';
    audio.pause();
    audio.src = src;
    audio.play().catch(err => {
      if (err.name !== 'AbortError') msg.textContent = '音频未能播放，请点播放按钮重试。';
    });
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  document.getElementById('tabSound').setAttribute('aria-current', mode === 'sound-match' ? 'page' : 'false');
  document.getElementById('tabSentence').setAttribute('aria-current', mode === 'sentence-builder' ? 'page' : 'false');

  // ==================== 1. 发音配对 ====================
  const SOUND_BANK = [
    { key: 'e-schwa', label: 'e (轻元音)', ipa: '/ə/', sample: 'enam', hint: '类似轻声“呃”，如 enam（六）', src: 'audio/enam.wav', confusable: ['e-open', 'a', 'i'] },
    { key: 'e-open', label: 'e (清晰音)', ipa: '/e/', sample: 'es', hint: '口型略扁的“诶”，如 es（冰）', src: 'audio/es.wav', confusable: ['e-schwa', 'i', 'a'] },
    { key: 'ng', label: 'ng', ipa: '/ŋ/', sample: 'ang', hint: '后鼻音，像中文 ang/eng 的韵尾', src: 'audio/sounds/ang.wav', confusable: ['n', 'ny', 'g'] },
    { key: 'ny', label: 'ny', ipa: '/ɲ/', sample: 'nya', hint: '舌面贴硬腭的鼻音，类似“娘”的声母', src: 'audio/sounds/nya.wav', confusable: ['n', 'ng', 'y'] },
    { key: 'c', label: 'c', ipa: '/tʃ/', sample: 'ca', hint: '永远读清塞擦音（接近 ch），绝不读 s 或 k', src: 'audio/sounds/ca.wav', confusable: ['s', 'j', 'k'] },
    { key: 'j', label: 'j', ipa: '/dʒ/', sample: 'ja', hint: '浊音版 c，声带振动，如 juta', src: 'audio/sounds/ja.wav', confusable: ['c', 'y', 'g'] },
    { key: 'r', label: 'r', ipa: '/r/', sample: 'ra', hint: '舌尖轻弹颤音，比中文 r 更靠前', src: 'audio/sounds/ra.wav', confusable: ['l', 'd', 'n'] },
    { key: 'l', label: 'l', ipa: '/l/', sample: 'la', hint: '清晰舌边音，如 latte / lima', src: 'audio/sounds/la.wav', confusable: ['r', 'n', 'd'] },
    { key: 'b', label: 'b', ipa: '/b/', sample: 'ba', hint: '双唇浊塞音，声带先震动，如 baik', src: 'audio/sounds/ba.wav', confusable: ['p', 'd', 'm'] },
    { key: 'p', label: 'p', ipa: '/p/', sample: 'pa', hint: '不送气清音（接近中文 b），如 panas / pesan', src: 'audio/sounds/pa.wav', confusable: ['b', 't', 'f'] },
    { key: 'd', label: 'd', ipa: '/d/', sample: 'da', hint: '舌尖浊塞音，如 dua', src: 'audio/sounds/da.wav', confusable: ['t', 'b', 'r'] },
    { key: 't', label: 't', ipa: '/t/', sample: 'ta', hint: '不送气清音（接近中文 d），如 tiga / teh', src: 'audio/sounds/ta.wav', confusable: ['d', 'p', 'k'] },
    { key: 'g', label: 'g', ipa: '/ɡ/', sample: 'ga', hint: '舌根浊塞音，如 gula', src: 'audio/sounds/ga.wav', confusable: ['k', 'ng', 'j'] },
    { key: 'k', label: 'k', ipa: '/k/', sample: 'ka', hint: '不送气清音，词首接近中文 g，如 kopi', src: 'audio/sounds/ka.wav', confusable: ['g', 'c', 't'] },
    { key: 's', label: 's', ipa: '/s/', sample: 'sa', hint: '清齿龈擦音，如 satu / saya', src: 'audio/sounds/sa.wav', confusable: ['c', 'z', 'f'] },
    { key: 'n', label: 'n', ipa: '/n/', sample: 'na', hint: '前鼻音，注意和后鼻音 ng 区分', src: 'audio/sounds/na.wav', confusable: ['ng', 'ny', 'm'] },
    { key: 'm', label: 'm', ipa: '/m/', sample: 'ma', hint: '双唇闭拢鼻音，如 mau / minum', src: 'audio/sounds/ma.wav', confusable: ['n', 'b', 'w'] },
    { key: 'a', label: 'a', ipa: '/a/', sample: 'a', hint: '开口饱满的元音 a', src: 'audio/sounds/a.wav', confusable: ['e-schwa', 'o', 'u'] },
    { key: 'i', label: 'i', ipa: '/i/', sample: 'i', hint: '清晰靠前的元音 i，如 ini', src: 'audio/sounds/i.wav', confusable: ['e-open', 'u', 'a'] },
    { key: 'u', label: 'u', ipa: '/u/', sample: 'u', hint: '圆唇元音 u，如 uang', src: 'audio/sounds/u.wav', confusable: ['o', 'i', 'a'] },
    { key: 'o', label: 'o', ipa: '/o/', sample: 'o', hint: '圆唇元音 o，如 kopi / obat', src: 'audio/sounds/o.wav', confusable: ['u', 'a', 'e-schwa'] }
  ];

  const TRICKY_KEYS = ['e-schwa', 'e-open', 'ng', 'ny', 'c', 'j', 'r', 'l', 'b', 'p', 'd', 't', 'g', 'k', 'n', 's'];

  function runSoundMatch() {
    document.title = '发音配对 · 关键印尼语';
    document.getElementById('gameHeading').textContent = '发音配对';
    document.getElementById('gameSub').textContent = '听地道发音，从 4 个音标卡中挑出正确的一项';

    let poolMode = 'tricky';
    let deck = [], idx = 0, score = 0, streak = 0, answered = false, misses = [];

    function startRound() {
      const pool = poolMode === 'tricky' ? SOUND_BANK.filter(s => TRICKY_KEYS.includes(s.key)) : SOUND_BANK;
      deck = shuffle(pool).slice(0, 8);
      idx = 0; score = 0; streak = 0; misses = [];
      renderQuestion();
    }

    function renderQuestion() {
      answered = false;
      const item = deck[idx];
      const byKey = Object.fromEntries(SOUND_BANK.map(s => [s.key, s]));
      const distractors = [];
      for (const ck of item.confusable) {
        if (byKey[ck] && ck !== item.key) distractors.push(byKey[ck]);
      }
      for (const extra of shuffle(SOUND_BANK)) {
        if (distractors.length >= 3) break;
        if (extra.key !== item.key && !distractors.some(d => d.key === extra.key)) distractors.push(extra);
      }
      const choices = shuffle([item, ...distractors.slice(0, 3)]);

      stage.innerHTML = '';
      const bar = document.createElement('div');
      bar.className = 'practice-bar';
      for (const [k, label] of [['tricky', '易混精练'], ['all', '全音随机']]) {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = label;
        b.setAttribute('aria-pressed', String(poolMode === k));
        b.onclick = () => { poolMode = k; startRound(); };
        bar.append(b);
      }

      const card = document.createElement('section');
      card.className = 'game-stage-card';
      card.innerHTML =
        '<div class="meta"><b>第 ' + (idx + 1) + ' / ' + deck.length + ' 题</b><span>答对 ' + score + (streak >= 2 ? ' · 连对 ' + streak : '') + '</span></div>' +
        '<progress max="' + deck.length + '" value="' + (idx + 1) + '"></progress>' +
        '<div class="sound-prompt"><button type="button" class="primary sound-play-big" id="playTarget">▶ 听发音</button><small>点按钮可重复听，再选出对应字母/组合</small></div>' +
        '<div class="match-grid" id="choiceGrid"></div>' +
        '<div class="game-feedback" id="gameFeedback" hidden></div>';

      stage.append(bar, card);
      const grid = card.querySelector('#choiceGrid');
      const feedback = card.querySelector('#gameFeedback');
      card.querySelector('#playTarget').onclick = () => playFile(item.src);

      for (const opt of choices) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'match-option';
        b.innerHTML = '<strong>' + opt.label + '</strong><small>' + opt.ipa + '</small>';
        b.onclick = () => {
          if (answered) return;
          answered = true;
          const ok = opt.key === item.key;
          if (ok) {
            score++; streak++;
            b.dataset.state = 'right';
          } else {
            streak = 0;
            misses.push(item);
            b.dataset.state = 'wrong';
            [...grid.children].forEach(x => {
              if (x.querySelector('strong').textContent === item.label) x.dataset.state = 'right';
            });
            if (typeof kopiNotebook !== 'undefined') {
              kopiNotebook.add({
                id: 'sound:' + item.key,
                text: item.label + ' ' + item.ipa,
                zh: item.hint,
                source: '发音配对错题',
                href: 'alphabet.html#' + (item.key.startsWith('e-') ? 'E' : item.key.length === 1 ? item.key.toUpperCase() : item.key),
                audio: item.src
              });
            }
          }
          feedback.hidden = false;
          feedback.className = 'game-feedback ' + (ok ? 'is-right' : 'is-wrong');
          feedback.innerHTML =
            '<strong>' + (ok ? '答对了！' : '正确答案：' + item.label + ' ' + item.ipa) + '</strong>' +
            '<p>示范音 <b lang="id">' + item.sample + '</b> — ' + item.hint + '</p>' +
            '<button type="button" class="primary" id="nextQ">' + (idx + 1 < deck.length ? '下一题 →' : '查看本轮成绩') + '</button>';
          feedback.querySelector('#nextQ').onclick = () => {
            if (++idx < deck.length) renderQuestion();
            else renderSummary();
          };
        };
        grid.append(b);
      }
      playFile(item.src);
    }

    function renderSummary() {
      stage.innerHTML = '';
      const card = document.createElement('section');
      card.className = 'game-stage-card';
      card.innerHTML =
        '<h2>本轮完成</h2>' +
        '<p class="summary-big">' + score + ' / ' + deck.length + '</p>' +
        '<p>' + (misses.length ? '答错的 ' + misses.length + ' 个发音已自动收进「生词与错题本」。' : '全部答对，听辨非常敏锐！') + '</p>' +
        '<div class="summary-actions"><button type="button" class="primary" id="againBtn">再来一轮</button><a class="btn-link" href="alphabet.html">去字母表精听 →</a></div>';
      stage.append(card);
      card.querySelector('#againBtn').onclick = startRound;
    }

    startRound();
  }

  // ==================== 2. 句子拼图 ====================
  const PUZZLE_BANK = [
    { id: 'p1', text: 'Mau pesan apa?', zh: '想点什么？', tokens: ['Mau', 'pesan', 'apa?'], tip: '口语点单常省略主语：Mau（想）＋ 动作 ＋ apa（什么）。', audio: 'audio/mau-pesan-apa.wav', href: 'study.html?card=1' },
    { id: 'p2', text: 'Saya mau pesan satu kopi panas.', zh: '我想点一杯热咖啡。', tokens: ['Saya', 'mau', 'pesan', 'satu', 'kopi', 'panas.'], tip: '印尼语修饰语在后：kopi（咖啡）在前，panas（热的）在后。', audio: 'audio/saya-mau-pesan-satu-kopi-panas.wav', href: 'study.html?card=2' },
    { id: 'p3', text: 'Saya mau pesan dua latte.', zh: '我想点两杯拿铁。', tokens: ['Saya', 'mau', 'pesan', 'dua', 'latte.'], tip: '数量放在名词前，且印尼语名词没有复数变化。', audio: 'audio/saya-mau-pesan-dua-latte.wav', href: 'study.html?card=2' },
    { id: 'p4', text: 'Di sini atau dibawa pulang?', zh: '堂食还是外带？', tokens: ['Di sini', 'atau', 'dibawa', 'pulang?'], tip: 'atau（或者）连接两个选项；dibawa pulang 字面是“被带回去”。', audio: 'audio/di-sini-atau-dibawa-pulang.wav', href: 'study.html?card=3' },
    { id: 'p5', text: 'Di sini saja. Berapa harganya?', zh: '堂食就好。多少钱？', tokens: ['Di sini', 'saja.', 'Berapa', 'harganya?'], tip: 'saja 放在选项后表示“就好”；Berapa harganya 是高频问价句。', audio: 'audio/di-sini-saja-berapa-harganya.wav', href: 'study.html?card=4' },
    { id: 'p6', text: 'Dibawa pulang saja.', zh: '外带就好。', tokens: ['Dibawa', 'pulang', 'saja.'], tip: '口语里本地人也常直接说 “Bungkus aja.”。', audio: 'audio/dibawa-pulang-saja.wav', href: 'study.html?card=4' },
    { id: 'p7', text: 'Dua puluh lima ribu rupiah.', zh: '两万五千印尼盾。', tokens: ['Dua', 'puluh', 'lima', 'ribu', 'rupiah.'], tip: '整十用 puluh，再整体乘 ribu（千），单位 rupiah 放最后。', audio: 'audio/dua-puluh-lima-ribu-rupiah.wav', href: 'study.html?card=5' },
    { id: 'p8', text: 'Ini lima puluh ribu.', zh: '给您五万印尼盾。', tokens: ['Ini', 'lima', 'puluh', 'ribu.'], tip: '递现金时说 Ini（这是）＋ 金额，自然地道。', audio: 'audio/ini-lima-puluh-ribu.wav', href: 'study.html?card=6' },
    { id: 'p9', text: 'Uangnya pas. Silakan tunggu sebentar.', zh: '金额刚好。请稍等一下。', tokens: ['Uangnya', 'pas.', 'Silakan', 'tunggu', 'sebentar.'], tip: 'Silakan（请）放动词前；tunggu sebentar＝稍等片刻。', audio: 'audio/uangnya-pas-silakan-tunggu-sebentar.wav', href: 'study.html?card=7' },
    { id: 'p10', text: 'Ada kopi apa saja?', zh: '都有哪些咖啡？', tokens: ['Ada', 'kopi', 'apa', 'saja?'], tip: 'apa saja 问“有哪些”，常用于看菜单或点单前询问。', audio: 'audio/ada-kopi-apa-saja.wav', href: 'words.html?set=questions' },
    { id: 'p11', text: 'Terima kasih banyak.', zh: '非常感谢。', tokens: ['Terima', 'kasih', 'banyak.'], tip: 'banyak（很多）放在 terima kasih 后面加强谢意。', audio: 'audio/terima-kasih-banyak.wav', href: 'study.html?card=10' },
    { id: 'p12', text: 'Sama-sama. Sampai jumpa!', zh: '不客气。再见！', tokens: ['Sama-sama.', 'Sampai', 'jumpa!'], tip: 'Sama-sama 回应感谢，Sampai jumpa 字面是“直到再相见”。', audio: 'audio/sama-sama-sampai-jumpa.wav', href: 'study.html?card=11' }
  ];

  function runSentenceBuilder() {
    document.title = '句子拼图 · 关键印尼语';
    document.getElementById('gameHeading').textContent = '句子拼图';
    document.getElementById('gameSub').textContent = '看中文意思，按印尼语语序点选词块拼出地道句子';

    let deck = [], idx = 0, score = 0, misses = [];

    function startRound() {
      deck = shuffle(PUZZLE_BANK).slice(0, 6);
      idx = 0; score = 0; misses = [];
      renderPuzzle();
    }

    function renderPuzzle() {
      const item = deck[idx];
      const pool = shuffle(item.tokens.map((t, i) => ({ id: i, text: t })));
      let picked = [];
      let checked = false;

      stage.innerHTML = '';
      const card = document.createElement('section');
      card.className = 'game-stage-card';
      card.innerHTML =
        '<div class="meta"><b>第 ' + (idx + 1) + ' / ' + deck.length + ' 句</b><span>答对 ' + score + ' 句</span></div>' +
        '<progress max="' + deck.length + '" value="' + (idx + 1) + '"></progress>' +
        '<div class="puzzle-zh-row"><h2 class="puzzle-zh">' + item.zh + '</h2><button type="button" class="listen" id="hintAudio">▶ 听提示音</button></div>' +
        '<div class="puzzle-slots" id="slots" aria-label="已拼句子"></div>' +
        '<div class="puzzle-bank" id="bank" aria-label="可选词块"></div>' +
        '<div class="puzzle-actions"><button type="button" id="resetBtn">清空重拼</button><button type="button" class="primary" id="checkBtn" disabled>核对语序</button></div>' +
        '<div class="game-feedback" id="puzzleFeedback" hidden></div>';
      stage.append(card);

      const slotsEl = card.querySelector('#slots');
      const bankEl = card.querySelector('#bank');
      const checkBtn = card.querySelector('#checkBtn');
      const resetBtn = card.querySelector('#resetBtn');
      const feedback = card.querySelector('#puzzleFeedback');
      card.querySelector('#hintAudio').onclick = () => playFile(item.audio);

      function sync() {
        slotsEl.replaceChildren();
        if (!picked.length) {
          const ph = document.createElement('span');
          ph.className = 'puzzle-placeholder';
          ph.textContent = '点按下方词块，按顺序拼出印尼语…';
          slotsEl.append(ph);
        } else {
          for (const tok of picked) {
            const b = document.createElement('button');
            b.type = 'button'; b.className = 'puzzle-chip is-placed'; b.lang = 'id';
            b.textContent = tok.text;
            b.onclick = () => {
              if (checked) return;
              picked = picked.filter(p => p.id !== tok.id);
              sync();
            };
            slotsEl.append(b);
          }
        }
        bankEl.replaceChildren();
        for (const tok of pool) {
          const used = picked.some(p => p.id === tok.id);
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'puzzle-chip'; b.lang = 'id';
          b.textContent = tok.text; b.disabled = used || checked;
          b.onclick = () => {
            if (checked || used) return;
            picked.push(tok);
            sync();
          };
          bankEl.append(b);
        }
        checkBtn.disabled = checked || picked.length !== item.tokens.length;
        resetBtn.disabled = checked || !picked.length;
      }

      resetBtn.onclick = () => { picked = []; sync(); };
      checkBtn.onclick = () => {
        checked = true;
        const assembled = picked.map(p => p.text).join(' ');
        const ok = assembled === item.tokens.join(' ');
        if (ok) score++;
        else {
          misses.push(item);
          if (typeof kopiNotebook !== 'undefined') {
            kopiNotebook.add({ id: 'puzzle:' + item.id, text: item.text, zh: item.zh, source: '句子拼图错题', href: item.href, audio: item.audio });
          }
        }
        playFile(item.audio);
        sync();
        feedback.hidden = false;
        feedback.className = 'game-feedback ' + (ok ? 'is-right' : 'is-wrong');
        feedback.innerHTML =
          '<strong>' + (ok ? '语序完全正确！' : '参考语序：' + item.text) + '</strong>' +
          '<p>' + item.tip + '</p>' +
          '<div class="summary-actions"><button type="button" class="primary" id="nextP">' + (idx + 1 < deck.length ? '下一句 →' : '查看本轮成绩') + '</button><a class="btn-link" href="' + item.href + '">去精学本句</a></div>';
        feedback.querySelector('#nextP').onclick = () => {
          if (++idx < deck.length) renderPuzzle();
          else renderSummary();
        };
      };

      sync();
    }

    function renderSummary() {
      stage.innerHTML = '';
      const card = document.createElement('section');
      card.className = 'game-stage-card';
      card.innerHTML =
        '<h2>本轮拼图完成</h2>' +
        '<p class="summary-big">' + score + ' / ' + deck.length + '</p>' +
        '<p>' + (misses.length ? '未拼对的 ' + misses.length + ' 句已自动收入「生词与错题本」。' : '语序掌握得太棒了！') + '</p>' +
        '<div class="summary-actions"><button type="button" class="primary" id="againP">再来一轮</button><a class="btn-link" href="cafe.html">去咖啡厅练完整对话 →</a></div>';
      stage.append(card);
      card.querySelector('#againP').onclick = startRound;
    }

    startRound();
  }

  if (mode === 'sentence-builder') runSentenceBuilder();
  else runSoundMatch();
})();
