/* 听音辨数 4 大闯关引擎：Kopi Pop / Kode Merah / Pasar Malam / Kopi Rush */
(function () {
  const root = document.getElementById('arcadeRoot');
  const params = new URLSearchParams(location.search);
  const gameKey = ['mole', 'defuse', 'pasar', 'rush'].includes(params.get('game')) ? params.get('game') : 'mole';
  const backUrl = params.get('from') === 'home' ? 'index.html' : 'words.html?set=numbers&view=listen';

  const BEST_KEY = 'kopi-arcade-best';
  const audio = new Audio();
  const urlCache = new Map();
  let activeCleanups = [];

  function registerCleanup(fn) { activeCleanups.push(fn); }
  function cleanupAll() {
    for (const fn of activeCleanups) { try { fn(); } catch {} }
    activeCleanups = [];
    audio.pause();
  }
  window.addEventListener('pagehide', cleanupAll);

  // ==================== Shared Helpers ====================
  const fmtId = n => Number(n).toLocaleString('id-ID');
  const fmtRp = n => 'Rp ' + fmtId(n);
  const phraseOf = n => integerParts(n).map(p => p[1]).join(' ');
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const randInt = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function readBest() {
    try { return JSON.parse(localStorage.getItem(BEST_KEY) || '{}') || {}; } catch { return {}; }
  }
  function saveBest(key, val) {
    const b = readBest();
    if (!b[key] || val > b[key]) {
      b[key] = val;
      try { localStorage.setItem(BEST_KEY, JSON.stringify(b)); } catch {}
      return true;
    }
    return false;
  }

  function confusableHint(target, wrong) {
    const tPhrase = phraseOf(target);
    const wPhrase = wrong !== null && wrong !== undefined ? phraseOf(wrong) : '';
    if ((/belas/.test(tPhrase) && /puluh/.test(wPhrase)) || (/puluh/.test(tPhrase) && /belas/.test(wPhrase))) {
      return '注意区分 belas（十几）与 puluh（几十）';
    }
    if ((/ratus/.test(tPhrase) && /ribu/.test(wPhrase)) || (/ribu/.test(tPhrase) && /ratus/.test(wPhrase))) {
      return '注意区分 ratus（百）与 ribu（千）';
    }
    return tPhrase;
  }

  function logMiss(n, source, reason, isMoney) {
    if (typeof kopiNotebook === 'undefined') return;
    kopiNotebook.add({
      id: 'num:' + n,
      text: (isMoney ? fmtRp(n) : fmtId(n)) + ' · ' + phraseOf(n),
      zh: reason || source,
      source,
      href: 'number-games.html?game=' + gameKey
    });
  }

  // Generate smart confusable distractors (e.g. 15 -> 50, 51, 14, 150)
  function makeTraps(n, isMoney, count = 3) {
    const scale = isMoney ? 1000 : 1;
    const base = isMoney ? Math.round(n / 1000) : n;
    const cands = new Set();
    const add = v => {
      if (v > 0 && v !== base && v <= (isMoney ? 999 : 999)) cands.add(v * scale);
    };
    if (base >= 12 && base <= 19) {
      const d = base - 10;
      add(d * 10);
      add(d * 10 + 1);
      add(base + 1);
      add(base - 1);
      add(d * 10 + d);
    } else if (base >= 20 && base <= 99) {
      const tens = Math.floor(base / 10), ones = base % 10;
      if (ones === 0 && tens >= 2 && tens <= 9) {
        add(10 + tens);
        add(tens * 10 + 1);
        add(tens * 10 + 5);
        add((tens === 9 ? 8 : tens + 1) * 10);
      } else {
        add(ones * 10 + tens);
        add(tens * 10);
        add(base + 10);
        add(base - 10);
        add(base + 1);
      }
      if (!isMoney && base <= 90) add(base * 10);
    } else {
      add(base + 10);
      add(base - 10);
      add(base + 5);
      add(base - 5);
      add(base + 1);
    }
    const pool = [...cands];
    while (pool.length < count) {
      const delta = pick([-20, -15, -10, -5, -2, -1, 1, 2, 5, 10, 15, 20]);
      const v = Math.max(1, base + delta) * scale;
      if (v !== n && !pool.includes(v)) pool.push(v);
    }
    return shuffle(pool).slice(0, count);
  }

  // ==================== Audio & Web Audio SFX ====================
  let sfxCtx = null;
  function getCtx() {
    if (!sfxCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) sfxCtx = new AC();
    }
    if (sfxCtx && sfxCtx.state === 'suspended') sfxCtx.resume().catch(() => {});
    return sfxCtx;
  }

  const sfx = {
    tone(freq, dur, type = 'sine', vol = 0.08, delay = 0) {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now); osc.stop(now + dur + 0.02);
    },
    click() { this.tone(620, 0.04, 'triangle', 0.05); },
    pop(combo = 1) {
      const base = Math.min(880, 440 + combo * 36);
      this.tone(base, 0.09, 'sine', 0.09, 0);
      this.tone(base * 1.35, 0.14, 'triangle', 0.09, 0.05);
      if (navigator.vibrate) navigator.vibrate(14);
    },
    chaching(combo = 1) {
      const shift = Math.min(260, combo * 28);
      this.tone(780 + shift, 0.1, 'triangle', 0.09, 0);
      this.tone(1180 + shift, 0.22, 'sine', 0.1, 0.07);
      if (navigator.vibrate) navigator.vibrate([12, 24, 18]);
    },
    snip() {
      this.tone(920, 0.05, 'sawtooth', 0.05, 0);
      this.tone(540, 0.08, 'triangle', 0.06, 0.03);
      if (navigator.vibrate) navigator.vibrate(18);
    },
    tick() { this.tone(880, 0.045, 'square', 0.035); },
    err() {
      this.tone(210, 0.14, 'sawtooth', 0.07, 0);
      this.tone(155, 0.2, 'sawtooth', 0.06, 0.1);
      if (navigator.vibrate) navigator.vibrate([35, 25, 35]);
    }
  };

  async function ensureClipUrl(n, voice = 'F2') {
    const key = voice + ':' + n;
    if (urlCache.has(key)) return urlCache.get(key);
    const bytes = await numberClip(phraseOf(n), voice);
    const url = URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
    urlCache.set(key, url);
    return url;
  }

  async function speakNumber(n, { rate = 1, voice = 'F2', onStart, onEnd } = {}) {
    try {
      const url = await ensureClipUrl(n, voice);
      audio.pause();
      audio.src = url;
      audio.playbackRate = rate;
      audio.preservesPitch = true;
      onStart?.();
      audio.onended = () => onEnd?.();
      await audio.play();
    } catch {
      onEnd?.();
    }
  }

  // ==================== SVG Snippets ====================
  const HEART_SVG = '<svg class="hud-heart" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.4s-7.5-4.8-9.5-9.2C1.1 8 3 4.6 6.4 4.2c2-.2 3.8.8 5.6 2.7 1.8-1.9 3.6-2.9 5.6-2.7 3.4.4 5.3 3.8 3.9 7-2 4.4-9.5 9.2-9.5 9.2z"/></svg>';
  const BOLT_SVG = '<svg class="hud-heart" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2"/></svg>';
  const WAVE_HTML = '<span class="wave-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
  const KAWUNG_SVG = '<svg class="kawung-wm" viewBox="0 0 120 120" fill="currentColor" aria-hidden="true"><circle cx="30" cy="30" r="18" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="30" cy="30" r="4"/><circle cx="90" cy="30" r="18" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="90" cy="30" r="4"/><circle cx="60" cy="60" r="20" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="60" r="5"/></svg>';
  const TARSIER_SVG = '<svg class="mole-mascot" viewBox="0 0 64 44" aria-hidden="true"><ellipse cx="11" cy="18" rx="9" ry="7" fill="#6E472B"/><ellipse cx="53" cy="18" rx="9" ry="7" fill="#6E472B"/><ellipse cx="11" cy="18" rx="5" ry="4" fill="#E8B898"/><ellipse cx="53" cy="18" rx="5" ry="4" fill="#E8B898"/><ellipse cx="32" cy="24" rx="22" ry="17" fill="#7D5233"/><circle cx="23" cy="22" r="7.5" fill="#FAF7F1"/><circle cx="41" cy="22" r="7.5" fill="#FAF7F1"/><circle cx="23.5" cy="22" r="4.2" fill="#1B2420"/><circle cx="41.5" cy="22" r="4.2" fill="#1B2420"/><circle cx="25" cy="20.5" r="1.4" fill="#FFFFFF"/><circle cx="43" cy="20.5" r="1.4" fill="#FFFFFF"/><ellipse cx="32" cy="29" rx="3" ry="2" fill="#3B2314"/></svg>';

  function renderLives(container, lives, max = 3, svg = HEART_SVG) {
    container.innerHTML = Array.from({ length: max }, (_, i) =>
      svg.replace('class="hud-heart"', 'class="hud-heart' + (i >= lives ? ' is-lost' : '') + '"')
    ).join('');
  }

  function renderReceipt({ title, rank, heroLabel, heroValue, rows, misses, isMoney, onAgain, onSwitch }) {
    cleanupAll();
    const isNew = false;
    root.innerHTML =
      '<div class="hud-bar"><a class="hud-exit" href="' + backUrl + '">‹ 返回闯关大厅</a><span class="hud-pill is-mint">' + title + '</span></div>' +
      '<section class="receipt-card">' + KAWUNG_SVG +
        '<div class="receipt-head">' +
          '<div class="receipt-store">KEDAI KOPI · 关键印尼语</div>' +
          '<h1>营业结算单</h1>' +
          '<span class="rank-stamp">' + rank + '</span>' +
        '</div>' +
        '<div class="receipt-rows">' +
          '<div class="receipt-row is-hero"><span>' + heroLabel + '</span><strong>' + heroValue + '</strong></div>' +
          rows.map(([k, v]) => '<div class="receipt-row"><span>' + k + '</span><strong>' + v + '</strong></div>').join('') +
        '</div>' +
        '<p class="receipt-foot">Terima kasih! ' + (misses.length ? '本局错题已自动收进错题本' : '本局零失误，表现满分！') + '</p>' +
      '</section>' +
      (misses.length
        ? '<section class="review-section"><h2>本局易混复盘（' + misses.length + '）</h2><div class="review-list" id="reviewList"></div></section>'
        : '') +
      '<div class="review-actions">' +
        '<button type="button" class="primary start-big" id="againBtn">再来一局</button>' +
        '<div class="review-sub-row"><button type="button" id="switchBtn">切换难度</button><a href="words.html?set=numbers&view=listen&mode=free">自由听写模式</a></div>' +
      '</div>';

    if (misses.length) {
      const list = root.querySelector('#reviewList');
      const seen = new Set();
      for (const m of misses) {
        if (seen.has(m.n)) continue;
        seen.add(m.n);
        const item = document.createElement('div');
        item.className = 'review-item';
        const copy = document.createElement('div');
        copy.innerHTML = '<strong>' + (isMoney ? fmtRp(m.n) : fmtId(m.n)) + ' · <span lang="id">' + phraseOf(m.n) + '</span></strong><small>' + m.note + '</small>';
        const btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'listen'; btn.textContent = '▶ 重听';
        btn.onclick = () => speakNumber(m.n);
        item.append(copy, btn);
        list.append(item);
      }
    }
    root.querySelector('#againBtn').onclick = onAgain;
    root.querySelector('#switchBtn').onclick = onSwitch;
  }

  // ==================== LV.1: KOPI POP (打地鼠) ====================
  function mountMole() {
    document.title = 'Kopi Pop · 印尼数字打地鼠';
    const tiers = [
      { id: 'easy', name: '轻松热身', desc: '1 – 20 基础数字 · 停留 3.0 秒', lo: 1, hi: 20, step: 1, stay: 3000, money: false, tag: '入门' },
      { id: 'tricky', name: '易混进阶（推荐）', desc: '10 – 99 专治 belas vs puluh · 2.4 秒', lo: 10, hi: 99, step: 1, stay: 2400, money: false, tag: '热门' },
      { id: 'rp', name: '印尼盾狂潮', desc: 'Rp 5k – 100k 菜单听价 · 2.2 秒', lo: 5, hi: 100, step: 1, stay: 2200, money: true, tag: '实战' }
    ];
    let selectedTier = tiers[1];

    function showBrief() {
      cleanupAll();
      const best = readBest().mole || 0;
      root.innerHTML =
        '<div class="hud-bar"><a class="hud-exit" href="' + backUrl + '">‹ 闯关大厅</a><span class="hud-pill is-mint">Lv.1 · ★☆☆☆</span></div>' +
        '<section class="brief-card">' + KAWUNG_SVG +
          '<div class="brief-head"><span class="brief-icon">' + TARSIER_SVG + '</span><div><h1>Kopi Pop · 数字打地鼠</h1><p>听清印尼语数字，拍打对应洞口的小眼镜猴</p></div></div>' +
          '<ul class="brief-rules">' +
            '<li>限时 <b>60 秒</b>，每次冒出 3–4 只数字小猴，拍中正确数字得分并加速连击。</li>' +
            '<li>连中 5 次触发 <b>黄金皇冠猴（+200 分 +3 秒）</b> 与 <b>Fever 双倍时刻</b>！</li>' +
            '<li>没来得及拍会换洞再冒一次；拍错易混数字扣 1 颗心（共 3 颗）。</li>' +
          '</ul>' +
          '<div class="tier-list" id="tierList"></div>' +
          '<button type="button" class="primary start-big" id="startBtn">开始拍打' + (best ? ' · 最高 ' + fmtId(best) + ' 分' : '') + '</button>' +
        '</section>';
      const list = root.querySelector('#tierList');
      for (const t of tiers) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'tier-btn';
        b.setAttribute('aria-pressed', String(t.id === selectedTier.id));
        b.innerHTML = '<span><strong>' + t.name + '</strong><small>' + t.desc + '</small></span><span class="tier-tag">' + t.tag + '</span>';
        b.onclick = () => { selectedTier = t; showBrief(); };
        list.append(b);
      }
      root.querySelector('#startBtn').onclick = () => { getCtx(); playRound(); };
    }

    function playRound() {
      cleanupAll();
      const tier = selectedTier;
      let timeLeft = 60, lives = 3, score = 0, combo = 0, maxCombo = 0, hits = 0, feverLeft = 0;
      let currentTarget = null, popTimer = 0, roundLocked = false, misses = [], activeHoles = [];

      root.innerHTML =
        '<div class="hud-bar">' +
          '<div class="hud-left"><a class="hud-exit" href="' + backUrl + '">‹ 退出</a><span class="hud-hearts" id="hearts"></span></div>' +
          '<div class="mole-timer-ring" id="timerRing">60s</div>' +
          '<div class="hud-right"><span class="hud-money" id="scoreVal">0 分</span><span class="hud-pill is-combo" id="comboVal" hidden></span></div>' +
        '</div>' +
        '<div class="mole-callout" id="callout">' +
          '<button type="button" class="primary mole-replay" id="replayBtn" aria-label="重听">▶</button>' +
          '<div class="mole-callout-copy"><strong>听清印尼语数字，拍打对应洞口！</strong><small id="calloutHint">正在播报目标数字…</small></div>' +
          WAVE_HTML +
        '</div>' +
        '<div class="flash-toast" id="toast">准备好了吗？听声就拍！</div>' +
        '<div class="mole-board" id="board"></div>' +
        '<div class="fever-card"><div class="fever-head"><span id="feverLabel">☕ Fever 狂热槽</span><span class="hud-pill" id="speedPill">1.0× 语速</span></div><div class="fever-track"><div class="fever-fill" id="feverFill" style="width:0%"></div></div></div>';

      const heartsEl = root.querySelector('#hearts');
      const timerEl = root.querySelector('#timerRing');
      const scoreEl = root.querySelector('#scoreVal');
      const comboEl = root.querySelector('#comboVal');
      const callout = root.querySelector('#callout');
      const hintEl = root.querySelector('#calloutHint');
      const toastEl = root.querySelector('#toast');
      const boardEl = root.querySelector('#board');
      const feverLabel = root.querySelector('#feverLabel');
      const feverFill = root.querySelector('#feverFill');
      const speedPill = root.querySelector('#speedPill');

      const holes = [];
      for (let i = 0; i < 9; i++) {
        const btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'mole-hole';
        btn.innerHTML = '<div class="mole-pop">' + TARSIER_SVG + '<span class="mole-sign"></span></div><div class="mole-burrow"></div>';
        btn.onclick = () => onWhack(i);
        boardEl.append(btn);
        holes.push(btn);
      }

      const clockId = setInterval(() => {
        timeLeft--;
        if (feverLeft > 0) feverLeft--;
        if (timeLeft <= 5 && timeLeft > 0) sfx.tick();
        updateHud();
        if (timeLeft <= 0) finish();
      }, 1000);
      registerCleanup(() => { clearInterval(clockId); clearTimeout(popTimer); });

      function currentRate() { return feverLeft > 0 ? 1.15 : combo >= 3 ? 1.08 : 1.0; }
      function fmtCard(n) { return tier.money ? (n / 1000) + 'k' : String(n); }

      function updateHud() {
        renderLives(heartsEl, lives, 3);
        timerEl.textContent = Math.max(0, timeLeft) + 's';
        timerEl.classList.toggle('is-urgent', timeLeft <= 10);
        scoreEl.textContent = fmtId(score) + ' 分';
        comboEl.hidden = combo < 2;
        comboEl.textContent = '×' + combo + ' 连击';
        const pct = feverLeft > 0 ? Math.round((feverLeft / 10) * 100) : Math.min(100, (combo % 5) * 20);
        feverFill.style.width = pct + '%';
        feverLabel.textContent = feverLeft > 0 ? '☕ FEVER 双倍得分中（' + feverLeft + 's）' : '☕ Fever 狂热槽（再连中 ' + (5 - (combo % 5)) + ' 次触发）';
        speedPill.textContent = currentRate().toFixed(1) + '× 语速';
      }

      function hideAllMoles() {
        clearTimeout(popTimer);
        for (const h of holes) {
          h.classList.remove('is-up', 'is-gold', 'is-hit', 'is-miss');
          h.dataset.val = '';
          h.querySelector('.mole-gold-tag')?.remove();
          h.querySelector('.mole-burst')?.remove();
        }
      }

      function nextNumber() {
        const raw = randInt(tier.lo, tier.hi);
        return tier.money ? raw * 1000 : raw;
      }

      async function spawnTarget(sameTarget = null, shrink = 0) {
        if (timeLeft <= 0 || lives <= 0) return;
        roundLocked = false;
        hideAllMoles();
        const isGolden = combo > 0 && combo % 5 === 0;
        const target = sameTarget ?? nextNumber();
        currentTarget = target;
        const traps = makeTraps(target, tier.money, tier.id === 'easy' ? 2 : 3);
        const vals = shuffle([target, ...traps]);
        const slots = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, vals.length);
        activeHoles = slots;

        if (!sameTarget) {
          hintEl.textContent = isGolden ? '黄金皇冠猴出没！拍中 +200 分 +3 秒' : '点左侧按钮可随时重听';
          await speakNumber(target, {
            rate: currentRate(),
            voice: hits % 2 ? 'M2' : 'F2',
            onStart: () => callout.classList.add('is-playing'),
            onEnd: () => callout.classList.remove('is-playing')
          });
        }
        if (timeLeft <= 0 || lives <= 0 || currentTarget !== target) return;

        slots.forEach((slotIdx, k) => {
          const h = holes[slotIdx];
          const val = vals[k];
          h.dataset.val = String(val);
          h.querySelector('.mole-sign').textContent = fmtCard(val);
          if (isGolden && val === target) {
            h.classList.add('is-gold');
            h.insertAdjacentHTML('beforeend', '<span class="mole-gold-tag">+200</span>');
          }
          h.classList.add('is-up');
        });

        const stayMs = Math.max(1350, tier.stay - shrink - (feverLeft > 0 ? 300 : 0));
        popTimer = setTimeout(() => {
          if (roundLocked || timeLeft <= 0 || lives <= 0) return;
          toastEl.className = 'flash-toast';
          toastEl.textContent = '溜回洞里了！换个洞口马上再冒头…';
          spawnTarget(target, shrink + 220);
        }, stayMs);
      }

      function onWhack(slotIdx) {
        const h = holes[slotIdx];
        if (roundLocked || !h.classList.contains('is-up')) return;
        roundLocked = true;
        clearTimeout(popTimer);
        const picked = Number(h.dataset.val);
        if (picked === currentTarget) {
          const isGold = h.classList.contains('is-gold');
          combo++; hits++; maxCombo = Math.max(maxCombo, combo);
          if (combo > 0 && combo % 5 === 0) feverLeft = 10;
          const mult = feverLeft > 0 ? 2 : 1;
          const pts = (isGold ? 200 : 100 + Math.min(80, combo * 10)) * mult;
          score += pts;
          if (isGold) timeLeft += 3;
          sfx.pop(combo);
          h.classList.remove('is-up');
          h.classList.add('is-hit');
          h.insertAdjacentHTML('beforeend', '<span class="mole-burst">+' + pts + '</span>');
          toastEl.className = isGold ? 'flash-toast is-vip' : 'flash-toast is-ok';
          toastEl.textContent = (isGold ? '黄金暴击 +3s！' : '拍中！') + (tier.money ? fmtRp(currentTarget) : currentTarget) + ' = ' + phraseOf(currentTarget);
          updateHud();
          setTimeout(() => spawnTarget(), 460);
        } else {
          lives--; combo = 0;
          sfx.err();
          h.classList.add('is-miss', 'shake');
          const tip = confusableHint(currentTarget, picked);
          misses.push({ n: currentTarget, note: '误拍 ' + fmtCard(picked) + ' · ' + tip });
          logMiss(currentTarget, '打地鼠错题', '误拍 ' + fmtCard(picked) + ' · ' + tip, tier.money);
          toastEl.className = 'flash-toast is-err';
          toastEl.textContent = '拍错啦！答案是 ' + fmtCard(currentTarget) + '（' + tip + '）';
          updateHud();
          if (lives <= 0) setTimeout(finish, 750);
          else setTimeout(() => spawnTarget(), 950);
        }
      }

      root.querySelector('#replayBtn').onclick = () => {
        if (currentTarget !== null) {
          sfx.click();
          speakNumber(currentTarget, {
            rate: currentRate(),
            onStart: () => callout.classList.add('is-playing'),
            onEnd: () => callout.classList.remove('is-playing')
          });
        }
      };

      function finish() {
        saveBest('mole', score);
        const best = readBest().mole || score;
        const rank = score >= 2500 ? '苏拉威西捕手王' : score >= 1400 ? '雨林神反应' : score >= 600 ? '听辨熟手' : '见习小猎手';
        renderReceipt({
          title: 'Kopi Pop · ' + tier.name,
          rank,
          heroLabel: '本局得分',
          heroValue: fmtId(score) + ' 分',
          rows: [
            ['拍中次数', hits + ' 次'],
            ['最高连击', '×' + maxCombo + ' 连击'],
            ['历史最高', fmtId(best) + ' 分']
          ],
          misses,
          isMoney: tier.money,
          onAgain: playRound,
          onSwitch: showBrief
        });
      }

      updateHud();
      spawnTarget();
    }

    showBrief();
  }

  // ==================== LV.2: KODE MERAH (声波拆弹极速剪线) ====================
  function mountDefuse() {
    document.title = 'Kode Merah · 声波拆弹极速剪线';
    const TRICKY_POOL = [12, 13, 14, 15, 16, 17, 18, 19, 20, 30, 40, 50, 60, 70, 80, 90, 21, 25, 35, 45, 51, 55, 65, 73, 85, 95, 115, 150, 170, 250];
    const WIRE_COLORS = ['jade', 'terra', 'amber', 'ink'];

    function showBrief() {
      cleanupAll();
      const best = readBest().defuse || 0;
      root.innerHTML =
        '<div class="hud-bar"><a class="hud-exit" href="' + backUrl + '">‹ 闯关大厅</a><span class="hud-pill is-combo">Lv.2 · ★★☆☆</span></div>' +
        '<section class="brief-card">' + KAWUNG_SVG +
          '<div class="brief-head"><span class="brief-icon is-terra"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg></span><div><h1>Kode Merah · 声波拆弹</h1><p>听清电台播报编号，限时剪断正确引线</p></div></div>' +
          '<ul class="brief-rules">' +
            '<li>每箱装置有 <b>5 根引线</b>，4 个选项故意塞满 <b>15 / 50 / 51 / 150</b> 类魔鬼易混数。</li>' +
            '<li>每拆除一箱进入下一关，倒计时更短、电台语速逐步提至 <b>1.2×</b>。</li>' +
            '<li>3 根保险丝容错，剪错或超时即熔断 1 根。</li>' +
          '</ul>' +
          '<button type="button" class="primary start-big" id="startBtn">启动拆弹' + (best ? ' · 最高 ×' + best + ' 连剪' : '') + '</button>' +
        '</section>';
      root.querySelector('#startBtn').onclick = () => { getCtx(); playRound(); };
    }

    function playRound() {
      cleanupAll();
      let level = 1, wireIdx = 0, lives = 3, streak = 0, maxStreak = 0, totalCut = 0;
      let target = null, maxTime = 8.0, timeLeft = 8.0, locked = false, misses = [], lastTickSec = 99;

      root.innerHTML =
        '<div class="hud-bar">' +
          '<div class="hud-left"><a class="hud-exit" href="' + backUrl + '">‹ 退出</a><span class="hud-pill" id="levelPill">第 1 关</span></div>' +
          '<span class="hud-hearts" id="fuses"></span>' +
          '<span class="hud-pill is-combo" id="streakPill">×0 连剪</span>' +
        '</div>' +
        '<section class="defuse-console" id="console">' +
          '<div class="defuse-top"><span class="defuse-label">KODE MERAH · 倒计时</span><span class="defuse-clock" id="clock">00:08.0</span></div>' +
          '<div class="fuse-track"><div class="fuse-fill" id="fuseFill" style="width:100%"></div></div>' +
          '<div class="radio-bar">' + WAVE_HTML + '<button type="button" id="replayRadio">重听电台指令</button></div>' +
        '</section>' +
        '<div class="flash-toast" id="toast">听清 belas 与 puluh，立刻剪断正确编号引线！</div>' +
        '<div class="wire-list" id="wireList"></div>' +
        '<div class="defuse-chain"><div class="chain-nodes" id="chainNodes"></div><span id="speedTag">1.0× 语速</span></div>';

      const levelPill = root.querySelector('#levelPill');
      const fusesEl = root.querySelector('#fuses');
      const streakPill = root.querySelector('#streakPill');
      const consoleEl = root.querySelector('#console');
      const clockEl = root.querySelector('#clock');
      const fuseFill = root.querySelector('#fuseFill');
      const toastEl = root.querySelector('#toast');
      const wireList = root.querySelector('#wireList');
      const chainNodes = root.querySelector('#chainNodes');
      const speedTag = root.querySelector('#speedTag');

      const tickId = setInterval(() => {
        if (locked) return;
        timeLeft = Math.max(0, timeLeft - 0.1);
        clockEl.textContent = '00:0' + timeLeft.toFixed(1);
        clockEl.classList.toggle('is-urgent', timeLeft <= 3.0);
        fuseFill.style.width = ((timeLeft / maxTime) * 100) + '%';
        const sec = Math.ceil(timeLeft);
        if (timeLeft <= 3.0 && sec !== lastTickSec && sec > 0) { lastTickSec = sec; sfx.tick(); }
        if (timeLeft <= 0) handleFail(null, '超时未剪断');
      }, 100);
      registerCleanup(() => clearInterval(tickId));

      function currentRate() { return Math.min(1.25, 1.0 + (level - 1) * 0.08); }

      function updateHud() {
        levelPill.textContent = '第 ' + level + ' 关 · 易混陷阱';
        renderLives(fusesEl, lives, 3, BOLT_SVG);
        streakPill.textContent = '×' + streak + ' 连剪';
        speedTag.textContent = currentRate().toFixed(2).replace(/0$/, '') + '× 语速';
        chainNodes.innerHTML = Array.from({ length: 5 }, (_, i) => {
          const cls = i < wireIdx ? 'is-done' : i === wireIdx ? 'is-now' : '';
          return '<span class="chain-node ' + cls + '">引线 ' + (i + 1) + (i < wireIdx ? ' ✓' : '') + '</span>';
        }).join('');
      }

      async function nextWire() {
        if (lives <= 0) return;
        locked = false;
        maxTime = Math.max(4.5, 8.0 - (level - 1) * 0.7);
        timeLeft = maxTime;
        lastTickSec = 99;
        target = pick(TRICKY_POOL);
        const options = shuffle([target, ...makeTraps(target, false, 3)]);
        updateHud();

        wireList.replaceChildren();
        options.forEach((val, idx) => {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'wire-card'; b.dataset.color = WIRE_COLORS[idx];
          b.innerHTML = '<span class="wire-line"></span><span class="wire-rivet"></span><span class="wire-tag">' + val + '</span><span class="wire-snip">✂ 剪断</span>';
          b.onclick = () => onCut(b, val);
          wireList.append(b);
        });

        await speakNumber(target, {
          rate: currentRate(),
          voice: totalCut % 2 ? 'M2' : 'F2',
          onStart: () => consoleEl.classList.add('is-playing'),
          onEnd: () => consoleEl.classList.remove('is-playing')
        });
      }

      function onCut(btn, val) {
        if (locked) return;
        locked = true;
        if (val === target) {
          sfx.snip();
          btn.classList.add('is-cut-ok');
          streak++; totalCut++; maxStreak = Math.max(maxStreak, streak);
          wireIdx++;
          if (wireIdx >= 5) {
            level++; wireIdx = 0;
            sfx.chaching(level);
            toastEl.className = 'flash-toast is-vip';
            toastEl.textContent = '拆除成功！进入第 ' + level + ' 关（语速提升！）';
          } else {
            toastEl.className = 'flash-toast is-ok';
            toastEl.textContent = '精准剪断 ' + target + '（' + phraseOf(target) + '）！';
          }
          updateHud();
          setTimeout(nextWire, 580);
        } else {
          btn.classList.add('is-cut-err', 'shake');
          handleFail(val, '误剪 ' + val);
        }
      }

      function handleFail(wrongVal, prefix) {
        locked = true;
        lives--; streak = 0;
        sfx.err();
        consoleEl.classList.add('shake');
        setTimeout(() => consoleEl.classList.remove('shake'), 350);
        const tip = confusableHint(target, wrongVal);
        misses.push({ n: target, note: prefix + ' · ' + tip });
        logMiss(target, '声波拆弹错题', prefix + ' · ' + tip, false);
        toastEl.className = 'flash-toast is-err';
        toastEl.textContent = prefix + '！正确引线是 ' + target + '（' + tip + '）';
        updateHud();
        if (lives <= 0) setTimeout(finish, 900);
        else setTimeout(nextWire, 1200);
      }

      root.querySelector('#replayRadio').onclick = () => {
        if (target !== null) {
          sfx.click();
          speakNumber(target, {
            rate: currentRate(),
            onStart: () => consoleEl.classList.add('is-playing'),
            onEnd: () => consoleEl.classList.remove('is-playing')
          });
        }
      };

      function finish() {
        saveBest('defuse', maxStreak);
        const best = readBest().defuse || maxStreak;
        const rank = maxStreak >= 12 ? '雅加达拆弹王牌' : maxStreak >= 7 ? '冷静排雷专家' : maxStreak >= 3 ? '拆弹熟手' : '排雷新手';
        renderReceipt({
          title: 'Kode Merah · 声波拆弹',
          rank,
          heroLabel: '最高连剪',
          heroValue: '×' + maxStreak + ' 连剪',
          rows: [
            ['共剪断引线', totalCut + ' 根'],
            ['抵达关卡', '第 ' + level + ' 关'],
            ['历史最高连剪', '×' + best]
          ],
          misses,
          isMoney: false,
          onAgain: playRound,
          onSwitch: showBrief
        });
      }

      nextWire();
    }

    showBrief();
  }

  // ==================== LV.3: PASAR MALAM (巴厘岛夜市极速砍价) ====================
  function mountPasar() {
    document.title = 'Pasar Malam · 巴厘岛夜市极速砍价';
    const ITEMS = [
      { name: '巴厘手工蜡染丝巾', fair: [45, 55], svg: '<path d="M5 6c4-2 10-2 14 0v12c-4 2-10 2-14 0V6z"/><path d="M9 10c2 2 4 2 6 0M9 14c2 2 4 2 6 0"/>' },
      { name: '乌布猫屎咖啡豆', fair: [60, 75], svg: '<ellipse cx="12" cy="12" rx="6" ry="8.5" transform="rotate(-18 12 12)"/><path d="M10 5c2.5 4.5 1.5 9.5 4 14"/>' },
      { name: '手工柚木小雕像', fair: [35, 45], svg: '<path d="M12 3 7 9l2 12h6l2-12-5-6z"/><circle cx="12" cy="10" r="1.5"/>' },
      { name: '热带芒果干礼盒', fair: [20, 30], svg: '<rect x="4" y="7" width="16" height="12" rx="3"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/><path d="M4 12h16"/>' },
      { name: '椰壳彩绘水果碗', fair: [25, 35], svg: '<path d="M4 11h16a8 8 0 0 1-16 0z"/><line x1="8" y1="20" x2="16" y2="20"/>' },
      { name: '巴厘手工银手链', fair: [50, 65], svg: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="4.5" r="1.8" fill="currentColor"/>' },
      { name: '印尼丁香香薰瓶', fair: [30, 40], svg: '<path d="M9 4h6v3l3 4v7a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-7l3-4V4z"/>' },
      { name: '乌布手编藤草包', fair: [40, 50], svg: '<circle cx="12" cy="13" r="7"/><path d="M9 7a3 3 0 0 1 6 0"/>' }
    ];

    function showBrief() {
      cleanupAll();
      const best = readBest().pasar || 0;
      root.innerHTML =
        '<div class="hud-bar"><a class="hud-exit" href="' + backUrl + '">‹ 闯关大厅</a><span class="hud-pill is-combo">Lv.3 · ★★★☆</span></div>' +
        '<section class="brief-card">' + KAWUNG_SVG +
          '<div class="brief-head"><span class="brief-icon is-terra"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5" fill="currentColor"/></svg></span><div><h1>Pasar Malam · 夜市砍价</h1><p>听懂摊主喊价，对比参考市价果断出手</p></div></div>' +
          '<ul class="brief-rules">' +
            '<li>带着 <b>Rp 350.000</b> 预算逛 8 个巴厘岛夜市摊位。</li>' +
            '<li>先听懂并点选摊主报价，再根据市价决定：<b>狠砍一半</b> / <b>小砍 -20%</b> / <b>直接成交</b>。</li>' +
            '<li>听错价钱会被宰大出血，或把良心摊主气走！</li>' +
          '</ul>' +
          '<button type="button" class="primary start-big" id="startBtn">开逛夜市' + (best ? ' · 最高省 ' + fmtRp(best) : '') + '</button>' +
        '</section>';
      root.querySelector('#startBtn').onclick = () => { getCtx(); playRound(); };
    }

    function playRound() {
      cleanupAll();
      const stalls = shuffle(ITEMS);
      let idx = 0, wallet = 350000, saved = 0, deals = 0, misses = [];
      let askPrice = 0, idealAction = '', pickedPrice = null, timeLeft = 9.5, maxTime = 9.5, locked = false;

      root.innerHTML =
        '<div class="hud-bar">' +
          '<div class="hud-left"><a class="hud-exit" href="' + backUrl + '">‹ 退出</a><span class="hud-pill" id="stallIdx">第 1 / 8 摊</span></div>' +
          '<div class="hud-right"><span class="hud-money" id="walletVal">钱包 Rp 350.000</span><span class="hud-pill is-mint" id="savedVal">已省 Rp 0</span></div>' +
        '</div>' +
        '<section class="pasar-stall" id="stallCard">' + KAWUNG_SVG +
          '<div class="patience-row"><div class="patience-track"><div class="patience-fill" id="pFill" style="width:100%"></div></div><span class="patience-time" id="pTime">9.5s</span></div>' +
          '<div class="stall-hero"><span class="stall-art" id="stallArt"></span><div class="stall-info"><h2 id="itemName"></h2><span class="stall-market-price" id="fairRange"></span></div></div>' +
          '<button type="button" class="vendor-bubble" id="vendorReplay"><span class="vendor-play-dot">▶</span><span><strong>摊主正在喊价 · 点按重听</strong><small>听清价格，先选金额再决定怎么还价</small></span>' + WAVE_HTML + '</button>' +
        '</section>' +
        '<div class="flash-toast" id="toast">听清报价后，先点选金额，再决定还价策略！</div>' +
        '<div class="step-caption">第 1 步 · 点选你听到的摊主报价</div>' +
        '<div class="price-choice-grid" id="priceGrid"></div>' +
        '<div class="step-caption">第 2 步 · 对比市价做决策</div>' +
        '<div class="haggle-actions" id="haggleBar">' +
          '<button type="button" class="haggle-main" data-act="half"><span>狠砍一半 · Tawar 50%</span><small>报价远超市场价，大胆对半砍</small></button>' +
          '<div class="haggle-sub-row">' +
            '<button type="button" class="haggle-soft" data-act="trim">小砍一刀 -20%</button>' +
            '<button type="button" class="primary" data-act="buy">划算 · 成交 Beli!</button>' +
          '</div>' +
        '</div>';

      const stallIdxEl = root.querySelector('#stallIdx');
      const walletEl = root.querySelector('#walletVal');
      const savedEl = root.querySelector('#savedVal');
      const pFill = root.querySelector('#pFill');
      const pTime = root.querySelector('#pTime');
      const stallCard = root.querySelector('#stallCard');
      const stallArt = root.querySelector('#stallArt');
      const itemName = root.querySelector('#itemName');
      const fairRange = root.querySelector('#fairRange');
      const toastEl = root.querySelector('#toast');
      const priceGrid = root.querySelector('#priceGrid');
      const haggleBtns = [...root.querySelectorAll('#haggleBar button')];

      const tickId = setInterval(() => {
        if (locked) return;
        timeLeft = Math.max(0, timeLeft - 0.1);
        const pct = (timeLeft / maxTime) * 100;
        pFill.style.width = pct + '%';
        pFill.classList.toggle('is-warn', pct < 50 && pct >= 25);
        pFill.classList.toggle('is-danger', pct < 25);
        pTime.textContent = timeLeft.toFixed(1) + 's';
        if (timeLeft <= 0) {
          locked = true;
          sfx.err();
          misses.push({ n: askPrice, note: '摊主等太久走开了 · 报价 ' + fmtRp(askPrice) });
          logMiss(askPrice, '夜市砍价错题', '超时未出价 · ' + stalls[idx].name, true);
          toastEl.className = 'flash-toast is-err';
          toastEl.textContent = '超时！摊主收摊了（报价其实是 ' + fmtRp(askPrice) + '）';
          setTimeout(advance, 1300);
        }
      }, 100);
      registerCleanup(() => clearInterval(tickId));

      function updateHud() {
        stallIdxEl.textContent = '第 ' + Math.min(idx + 1, stalls.length) + ' / ' + stalls.length + ' 摊';
        walletEl.textContent = '钱包 ' + fmtRp(wallet);
        savedEl.textContent = '已省 ' + fmtRp(saved);
      }

      async function loadStall() {
        if (idx >= stalls.length || wallet <= 0) { finish(); return; }
        locked = false;
        pickedPrice = null;
        timeLeft = maxTime;
        const item = stalls[idx];
        const [fLo, fHi] = item.fair;
        const fairMid = Math.round((fLo + fHi) / 2);
        const scenario = pick(['half', 'trim', 'buy']);
        idealAction = scenario;
        if (scenario === 'half') askPrice = Math.min(250, Math.round(fairMid * 1.85 / 5) * 5) * 1000;
        else if (scenario === 'trim') askPrice = Math.round(fHi * 1.28 / 5) * 5 * 1000;
        else askPrice = Math.max(10, Math.round(fLo * 0.9 / 5) * 5) * 1000;

        stallArt.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + item.svg + '</svg>';
        itemName.textContent = item.name;
        fairRange.textContent = '参考市价 ' + fmtRp(fLo * 1000) + ' – ' + fmtRp(fHi * 1000);
        toastEl.className = 'flash-toast';
        toastEl.textContent = '听摊主报了多少钱，先点选金额，再出手还价！';
        updateHud();

        const options = shuffle([askPrice, ...makeTraps(askPrice, true, 3)]);
        priceGrid.replaceChildren();
        for (const p of options) {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'price-chip';
          b.textContent = fmtRp(p);
          b.setAttribute('aria-pressed', 'false');
          b.onclick = () => {
            if (locked) return;
            sfx.click();
            pickedPrice = p;
            priceGrid.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          };
          priceGrid.append(b);
        }

        await speakNumber(askPrice, {
          voice: idx % 2 ? 'M2' : 'F2',
          onStart: () => stallCard.classList.add('is-playing'),
          onEnd: () => stallCard.classList.remove('is-playing')
        });
      }

      haggleBtns.forEach(b => {
        b.onclick = () => {
          if (locked) return;
          if (pickedPrice === null) {
            toastEl.className = 'flash-toast is-err';
            toastEl.textContent = '请先在第 1 步点选你听到的摊主报价！';
            return;
          }
          locked = true;
          const act = b.dataset.act;
          const item = stalls[idx];
          const heardRight = pickedPrice === askPrice;
          if (!heardRight) {
            sfx.err();
            const tip = confusableHint(askPrice, pickedPrice);
            wallet = Math.max(0, wallet - Math.round(askPrice * 0.5));
            misses.push({ n: askPrice, note: '误听成 ' + fmtRp(pickedPrice) + ' · ' + tip });
            logMiss(askPrice, '夜市砍价错题', '误听成 ' + fmtRp(pickedPrice) + ' · ' + tip, true);
            toastEl.className = 'flash-toast is-err';
            toastEl.textContent = '听错报价啦！摊主喊的是 ' + fmtRp(askPrice) + '（' + phraseOf(askPrice) + '）';
          } else if (act === idealAction) {
            sfx.chaching(deals + 1);
            deals++;
            const paid = act === 'half' ? Math.round(askPrice * 0.52) : act === 'trim' ? Math.round(askPrice * 0.8) : askPrice;
            const saveAmt = Math.max(5000, askPrice - paid);
            wallet = Math.max(0, wallet - paid);
            saved += saveAmt;
            toastEl.className = 'flash-toast is-ok';
            toastEl.textContent = act === 'buy'
              ? '眼光超准！良心价 ' + fmtRp(paid) + ' 直接拿下！'
              : '漂亮砍价！最终 ' + fmtRp(paid) + ' 成交，省下 ' + fmtRp(saveAmt) + '！';
          } else {
            sfx.err();
            const actLabel = { half: '对半砍', trim: '小砍 -20%', buy: '直接成交' }[idealAction];
            if (act === 'buy' && idealAction === 'half') {
              wallet = Math.max(0, wallet - askPrice);
              toastEl.className = 'flash-toast is-err';
              toastEl.textContent = '听懂了 ' + fmtRp(askPrice) + ' 但没砍价！被宰了，应该「' + actLabel + '」！';
            } else {
              toastEl.className = 'flash-toast is-err';
              toastEl.textContent = '听懂了 ' + fmtRp(askPrice) + '，但策略失误（最佳：' + actLabel + '），摊主没卖！';
            }
          }
          updateHud();
          setTimeout(advance, 1500);
        };
      });

      function advance() { idx++; loadStall(); }

      root.querySelector('#vendorReplay').onclick = () => {
        if (!askPrice) return;
        sfx.click();
        speakNumber(askPrice, {
          onStart: () => stallCard.classList.add('is-playing'),
          onEnd: () => stallCard.classList.remove('is-playing')
        });
      };

      function finish() {
        saveBest('pasar', saved);
        const best = readBest().pasar || saved;
        const rank = saved >= 120000 ? '乌布传奇砍价王' : saved >= 60000 ? '巴厘岛精明买手' : deals >= 3 ? '夜市老司机' : '初来乍到游客';
        renderReceipt({
          title: 'Pasar Malam · 巴厘岛夜市',
          rank,
          heroLabel: '本局累计省下',
          heroValue: fmtRp(saved),
          rows: [
            ['成功拿下手信', deals + ' / ' + stalls.length + ' 件'],
            ['剩余旅游预算', fmtRp(wallet)],
            ['历史最高省钱', fmtRp(best)]
          ],
          misses,
          isMoney: true,
          onAgain: playRound,
          onSwitch: showBrief
        });
      }

      loadStall();
    }

    showBrief();
  }

  // ==================== LV.4: KOPI RUSH (咖啡馆极速收银) ====================
  function mountRush() {
    document.title = 'Kopi Rush · 咖啡馆极速收银';
    const tiers = [
      { id: 'morning', name: '早安试营业', desc: '取餐号 1 – 99 · 0.9× 慢速 · 10 秒/单', lo: 1, hi: 99, money: false, pace: 10.0, baseRate: 0.9, tag: '热身' },
      { id: 'lunch', name: '午间高峰（推荐）', desc: '印尼盾 Rp 5k – 100k · 1.0× · 8.5 秒/单', lo: 5, hi: 100, money: true, pace: 8.5, baseRate: 1.0, tag: '招牌' },
      { id: 'night', name: '雅加达地狱晚高峰', desc: 'Rp 1k – 350k + 渐快语速 · 6.8 秒/单', lo: 1, hi: 350, money: true, pace: 6.8, baseRate: 1.05, tag: '硬核' }
    ];
    let selectedTier = tiers[1];

    function showBrief() {
      cleanupAll();
      const best = readBest().rush || 0;
      root.innerHTML =
        '<div class="hud-bar"><a class="hud-exit" href="' + backUrl + '">‹ 闯关大厅</a><span class="hud-pill is-combo">Lv.4 · ★★★★</span></div>' +
        '<section class="brief-card">' + KAWUNG_SVG +
          '<div class="brief-head"><span class="brief-icon is-terra"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10h10v4a5 5 0 0 1-5 5h0a5 5 0 0 1-5-5v-4z"/><path d="M15 11h2a2.5 2.5 0 0 1 0 5h-2.2"/><path d="M8 6.5c0-1 .7-1.5.7-2.5M12 6.5c0-1 .7-1.5.7-2.5"/><line x1="4" y1="21" x2="17" y2="21"/></svg></span><div><h1>Kopi Rush · 极速收银</h1><p>无选项盲听印尼语报数，单手收银键盘极速出单</p></div></div>' +
          '<ul class="brief-rules">' +
            '<li>内置复古收银机键盘（含 <b>000</b> 千位快捷键），不弹出系统输入法。</li>' +
            '<li>连对 5 单进入 <b>☕ Kopi Fever 暴走时刻</b>；每 5 单刷出 <b>VIP 急单</b>（接住回 1 颗心 + 3 倍小费）。</li>' +
            '<li>局末生成 <b>Struk Kopi 热敏纸小票</b>，一键重听本局易混数字。</li>' +
          '</ul>' +
          '<div class="tier-list" id="tierList"></div>' +
          '<button type="button" class="primary start-big" id="startBtn">开店营业' + (best ? ' · 最高 ' + fmtRp(best) : '') + '</button>' +
        '</section>';
      const list = root.querySelector('#tierList');
      for (const t of tiers) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'tier-btn';
        b.setAttribute('aria-pressed', String(t.id === selectedTier.id));
        b.innerHTML = '<span><strong>' + t.name + '</strong><small>' + t.desc + '</small></span><span class="tier-tag">' + t.tag + '</span>';
        b.onclick = () => { selectedTier = t; showBrief(); };
        list.append(b);
      }
      root.querySelector('#startBtn').onclick = () => { getCtx(); playRound(); };
    }

    function playRound() {
      cleanupAll();
      const tier = selectedTier;
      let lives = 3, revenue = 0, combo = 0, maxCombo = 0, served = 0, orderNum = 0;
      let target = 0, typed = '', maxTime = tier.pace, timeLeft = tier.pace, isVip = false, locked = false;
      let misses = [], reactionTotal = 0, orderStartedAt = Date.now(), lastTickSec = 99;

      const CUSTOMER_SVGS = [
        '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="18" r="8"/><path d="M10 40c2-8 7-12 14-12s12 4 14 12"/><path d="M16 14c3-4 13-4 16 0"/></svg>',
        '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="19" r="8"/><path d="M10 40c2-8 7-12 14-12s12 4 14 12"/><path d="M12 15h24M16 15l3-6h10l3 6"/></svg>',
        '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="18" r="8"/><path d="M10 40c2-8 7-12 14-12s12 4 14 12"/><rect x="17" y="16" width="5" height="3.5" rx="1"/><rect x="26" y="16" width="5" height="3.5" rx="1"/><line x1="22" y1="17.8" x2="26" y2="17.8"/></svg>'
      ];

      root.innerHTML =
        '<div class="hud-bar">' +
          '<div class="hud-left"><a class="hud-exit" href="' + backUrl + '">‹ 退出</a><span class="hud-pill">' + tier.name.replace(/（.*?）/g, '') + '</span></div>' +
          '<span class="hud-hearts" id="hearts"></span>' +
          '<div class="hud-right"><span class="hud-money" id="revVal">Rp 0</span><span class="hud-pill is-combo" id="comboVal" hidden></span></div>' +
        '</div>' +
        '<section class="rush-stage" id="rushStage">' + KAWUNG_SVG +
          '<div class="patience-row"><div class="patience-track"><div class="patience-fill" id="pFill" style="width:100%"></div></div><span class="patience-time" id="pTime">' + tier.pace.toFixed(1) + 's</span></div>' +
          '<div class="rush-customer">' +
            '<span class="customer-avatar" id="custAvatar"></span>' +
            '<button type="button" class="customer-bubble" id="custReplay"><div>' + WAVE_HTML + '<small id="custLabel">第 1 位顾客 · 点按重听</small></div><span class="hud-pill is-mint">▶</span></button>' +
          '</div>' +
        '</section>' +
        '<div class="flash-toast" id="toast">听清数字，趁耐心条归零前敲出并点出单！</div>' +
        '<div class="pos-lcd" id="posLcd"><span class="pos-val" id="posVal">' + (tier.money ? 'Rp ' : '# ') + '0<span class="pos-cursor"></span></span><span class="pos-unit">' + (tier.money ? '印尼盾' : '取餐号') + '</span></div>' +
        '<div class="pos-keypad" id="keypad">' +
          '<button type="button" class="pos-key" data-k="1">1</button><button type="button" class="pos-key" data-k="2">2</button><button type="button" class="pos-key" data-k="3">3</button><button type="button" class="pos-key is-soft" data-k="back">⌫</button>' +
          '<button type="button" class="pos-key" data-k="4">4</button><button type="button" class="pos-key" data-k="5">5</button><button type="button" class="pos-key" data-k="6">6</button><button type="button" class="pos-key is-mint" data-k="replay"><span>🔊</span><span>重听</span></button>' +
          '<button type="button" class="pos-key" data-k="7">7</button><button type="button" class="pos-key" data-k="8">8</button><button type="button" class="pos-key" data-k="9">9</button><button type="button" class="pos-key is-k" data-k="000">' + (tier.money ? '000' : '00') + '</button>' +
          '<button type="button" class="pos-key" data-k="0">0</button><button type="button" class="pos-key is-soft" data-k="clear">清空</button><button type="button" class="pos-key is-submit" data-k="submit">✓ 出单</button>' +
        '</div>';

      const heartsEl = root.querySelector('#hearts');
      const revEl = root.querySelector('#revVal');
      const comboEl = root.querySelector('#comboVal');
      const rushStage = root.querySelector('#rushStage');
      const pFill = root.querySelector('#pFill');
      const pTime = root.querySelector('#pTime');
      const custAvatar = root.querySelector('#custAvatar');
      const custLabel = root.querySelector('#custLabel');
      const toastEl = root.querySelector('#toast');
      const posLcd = root.querySelector('#posLcd');
      const posVal = root.querySelector('#posVal');

      const tickId = setInterval(() => {
        if (locked) return;
        timeLeft = Math.max(0, timeLeft - 0.1);
        const pct = (timeLeft / maxTime) * 100;
        pFill.style.width = pct + '%';
        pFill.classList.toggle('is-warn', pct < 50 && pct >= 25);
        pFill.classList.toggle('is-danger', pct < 25);
        pTime.textContent = timeLeft.toFixed(1) + 's';
        const sec = Math.ceil(timeLeft);
        if (timeLeft <= 3.0 && sec !== lastTickSec && sec > 0) { lastTickSec = sec; sfx.tick(); }
        if (timeLeft <= 0) handleMiss(null, '顾客等不及离开');
      }, 100);
      registerCleanup(() => clearInterval(tickId));

      function onKeyDown(e) {
        if (locked) return;
        if (/^[0-9]$/.test(e.key)) handleKey(e.key);
        else if (e.key === 'Backspace') handleKey('back');
        else if (e.key === 'Enter') { e.preventDefault(); handleKey('submit'); }
        else if (e.key === ' ') { e.preventDefault(); handleKey('replay'); }
      }
      document.addEventListener('keydown', onKeyDown);
      registerCleanup(() => document.removeEventListener('keydown', onKeyDown));

      function currentRate() {
        return Math.min(1.2, tier.baseRate + (combo >= 5 ? 0.1 : 0) + (isVip ? 0.05 : 0));
      }

      function renderDisplay() {
        const prefix = tier.money ? 'Rp ' : '# ';
        const formatted = typed ? fmtId(Number(typed)) : '0';
        posVal.innerHTML = prefix + formatted + '<span class="pos-cursor"></span>';
      }

      function updateHud() {
        renderLives(heartsEl, lives, 3);
        revEl.textContent = fmtRp(revenue);
        comboEl.hidden = combo < 2;
        comboEl.className = combo >= 5 ? 'hud-pill is-fever' : 'hud-pill is-combo';
        comboEl.textContent = combo >= 5 ? '☕ FEVER ×' + combo : '×' + combo + ' 连击';
        posLcd.classList.toggle('is-fever', combo >= 5);
      }

      async function nextCustomer() {
        if (lives <= 0) return;
        locked = false;
        typed = '';
        orderNum++;
        isVip = orderNum > 1 && orderNum % 5 === 0;
        maxTime = Math.max(4.8, tier.pace - (isVip ? 1.4 : 0) - Math.min(1.2, Math.floor(served / 6) * 0.35));
        timeLeft = maxTime;
        lastTickSec = 99;
        orderStartedAt = Date.now();

        const raw = isVip
          ? randInt(Math.max(tier.lo, Math.round(tier.hi * 0.45)), tier.hi)
          : randInt(tier.lo, tier.hi);
        target = tier.money ? raw * 1000 : raw;

        rushStage.classList.toggle('is-vip', isVip);
        custAvatar.classList.toggle('is-vip', isVip);
        custAvatar.innerHTML = CUSTOMER_SVGS[orderNum % CUSTOMER_SVGS.length];
        custLabel.textContent = isVip
          ? 'VIP 急单顾客 · 第 ' + orderNum + ' 单（接住回 1 心！）'
          : '第 ' + orderNum + ' 位顾客 · 点按重听';
        if (isVip) {
          toastEl.className = 'flash-toast is-vip';
          toastEl.textContent = 'VIP 大单驾到！接住回复 1 颗心 + 3 倍小费！';
        }
        renderDisplay();
        updateHud();

        await speakNumber(target, {
          rate: currentRate(),
          voice: orderNum % 2 ? 'F2' : 'M2',
          onStart: () => rushStage.classList.add('is-playing'),
          onEnd: () => rushStage.classList.remove('is-playing')
        });
      }

      function handleKey(k) {
        if (locked) return;
        if (k === 'replay') {
          sfx.click();
          speakNumber(target, {
            rate: currentRate(),
            onStart: () => rushStage.classList.add('is-playing'),
            onEnd: () => rushStage.classList.remove('is-playing')
          });
          return;
        }
        if (k === 'back') { sfx.click(); typed = typed.slice(0, -1); renderDisplay(); return; }
        if (k === 'clear') { sfx.click(); typed = ''; renderDisplay(); return; }
        if (k === 'submit') {
          if (!typed) { toastEl.className = 'flash-toast is-err'; toastEl.textContent = '先敲出你听到的数字再出单！'; return; }
          checkOrder(Number(typed));
          return;
        }
        sfx.click();
        if (typed.length + k.length <= 7) {
          typed = (typed === '0' ? '' : typed) + k;
          renderDisplay();
        }
      }

      function checkOrder(val) {
        locked = true;
        if (val === target) {
          const secs = (Date.now() - orderStartedAt) / 1000;
          reactionTotal += secs;
          served++; combo++; maxCombo = Math.max(maxCombo, combo);
          const feverMult = combo >= 5 ? 2 : 1;
          const vipMult = isVip ? 3 : 1;
          const baseEarn = tier.money ? target : 15000;
          const earned = Math.round(baseEarn * (isVip ? 1.5 : 1) + (combo >= 3 ? 5000 * feverMult * vipMult : 0));
          revenue += earned;
          if (isVip && lives < 3) lives++;
          sfx.chaching(combo);
          toastEl.className = isVip ? 'flash-toast is-vip' : 'flash-toast is-ok';
          toastEl.textContent = (isVip ? 'VIP 接单成功！' : '叮当出单！') + (tier.money ? fmtRp(target) : '#' + target) + ' · ' + phraseOf(target) + '（' + secs.toFixed(1) + 's）';
          updateHud();
          setTimeout(nextCustomer, 650);
        } else {
          handleMiss(val, '误敲为 ' + (tier.money ? fmtRp(val) : val));
        }
      }

      function handleMiss(wrongVal, prefix) {
        locked = true;
        lives--; combo = 0;
        sfx.err();
        rushStage.classList.add('shake');
        setTimeout(() => rushStage.classList.remove('shake'), 350);
        const tip = confusableHint(target, wrongVal);
        misses.push({ n: target, note: prefix + ' · ' + tip });
        logMiss(target, '极速收银错题', prefix + ' · ' + tip, tier.money);
        toastEl.className = 'flash-toast is-err';
        toastEl.textContent = prefix + '！应为 ' + (tier.money ? fmtRp(target) : target) + '（' + tip + '）';
        updateHud();
        if (lives <= 0) setTimeout(finish, 950);
        else setTimeout(nextCustomer, 1250);
      }

      root.querySelector('#keypad').onclick = e => {
        const btn = e.target.closest('button[data-k]');
        if (btn) handleKey(btn.dataset.k);
      };
      root.querySelector('#custReplay').onclick = () => handleKey('replay');

      function finish() {
        saveBest('rush', revenue);
        const best = readBest().rush || revenue;
        const avg = served ? (reactionTotal / served).toFixed(1) + ' 秒 / 单' : '—';
        const rank = revenue >= 600000 ? 'Nusantara 传奇店长' : revenue >= 300000 ? '雅加达金算盘' : served >= 5 ? '高峰熟手咖啡师' : '咖啡馆实习收银';
        renderReceipt({
          title: 'Kopi Rush · ' + tier.name,
          rank,
          heroLabel: '本局营业额 (OMZET)',
          heroValue: fmtRp(revenue),
          rows: [
            ['成功出单', served + ' 位顾客'],
            ['最高连击', '×' + maxCombo + ' 连击'],
            ['平均反应', avg],
            ['历史最高', fmtRp(best)]
          ],
          misses,
          isMoney: tier.money,
          onAgain: playRound,
          onSwitch: showBrief
        });
      }

      nextCustomer();
    }

    showBrief();
  }

  // Launch selected game
  if (gameKey === 'defuse') mountDefuse();
  else if (gameKey === 'pasar') mountPasar();
  else if (gameKey === 'rush') mountRush();
  else mountMole();
})();
