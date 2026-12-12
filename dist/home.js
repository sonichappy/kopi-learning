/* 首页动态续学入口 + 错题本与进度备份 */
(function () {
  const sceneMeta = {
    cafe: { name: '咖啡厅点单', id: 'Di kedai kopi', total: 11, dialogue: 'cafe.html', study: 'study.html' },
    airport: { name: '机场值机', id: 'Di bandara', total: 8, dialogue: 'scene.html?scene=airport&mode=dialogue', study: 'scene.html?scene=airport&mode=study' },
    border: { name: '入境与海关', id: 'Imigrasi', total: 8, dialogue: 'scene.html?scene=border&mode=dialogue', study: 'scene.html?scene=border&mode=study' },
    taxi: { name: '出租车出行', id: 'Di taksi', total: 8, dialogue: 'scene.html?scene=taxi&mode=dialogue', study: 'scene.html?scene=taxi&mode=study' },
    hotel: { name: '酒店入住', id: 'Di hotel', total: 8, dialogue: 'scene.html?scene=hotel&mode=dialogue', study: 'scene.html?scene=hotel&mode=study' },
    restaurant: { name: '餐厅就餐', id: 'Di restoran', total: 8, dialogue: 'scene.html?scene=restaurant&mode=dialogue', study: 'scene.html?scene=restaurant&mode=study' },
    market: { name: '超市结账', id: 'Di supermarket', total: 8, dialogue: 'scene.html?scene=market&mode=dialogue', study: 'scene.html?scene=market&mode=study' },
    greet: { name: '商务寒暄', id: 'Perkenalan bisnis', total: 8, dialogue: 'scene.html?scene=greet&mode=dialogue', study: 'scene.html?scene=greet&mode=study' },
    discuss: { name: '商务讨论', id: 'Diskusi bisnis', total: 8, dialogue: 'scene.html?scene=discuss&mode=dialogue', study: 'scene.html?scene=discuss&mode=study' }
  };

  function findLatestProgress() {
    let best = null;
    for (const [id, info] of Object.entries(sceneMeta)) {
      try {
        const raw = JSON.parse(localStorage.getItem('lesson-progress:' + id) || 'null');
        if (raw && Number.isInteger(raw.card) && raw.updated) {
          if (!best || raw.updated > best.updated) {
            const base = raw.mode === 'study' ? info.study : info.dialogue;
            const sep = base.includes('?') ? '&' : '?';
            best = {
              eyebrow: '继续上次学习',
              title: info.name,
              subId: info.id,
              desc: '上次' + (raw.mode === 'study' ? '精学' : '听') + '到第 ' + (raw.card + 1) + ' 句（共 ' + info.total + ' 句）',
              note: raw.mode === 'study' ? '含口语贴士与盲听' : '支持藏中文与角色扮演',
              cta: '继续学习 →',
              href: base + sep + 'card=' + (raw.card + 1) + '&part=' + (raw.part || 0),
              updated: raw.updated
            };
          }
        }
      } catch {}
    }
    try {
      const sound = JSON.parse(localStorage.getItem('kopi-sound-progress') || 'null');
      if (sound && sound.letter && sound.updated && (!best || sound.updated > best.updated)) {
        best = {
          eyebrow: '继续上次发音',
          title: '字母与发音 · ' + sound.letter,
          subId: 'Alfabet & Pelafalan',
          desc: '继续巩固上次点听的印尼语读音与例词',
          note: '支持慢速听辨与例句对照',
          cta: '继续听读 →',
          href: 'alphabet.html#' + encodeURIComponent(sound.letter),
          updated: sound.updated
        };
      }
    } catch {}
    return best;
  }

  function updateHome() {
    const latest = findLatestProgress();
    if (latest) {
      const eyebrow = document.getElementById('featuredEyebrow');
      const title = document.getElementById('featuredTitle');
      const subId = document.getElementById('featuredSubId');
      const desc = document.getElementById('featuredDesc');
      const note = document.getElementById('featuredNote');
      const cta = document.getElementById('featuredCta');
      if (eyebrow) eyebrow.textContent = latest.eyebrow;
      if (title) title.textContent = latest.title;
      if (subId) subId.textContent = latest.subId;
      if (desc) desc.textContent = latest.desc;
      if (note) note.textContent = latest.note;
      if (cta) { cta.textContent = latest.cta; cta.href = latest.href; }
    }

    const nbCount = typeof kopiNotebook !== 'undefined' ? kopiNotebook.list().length : 0;
    const badge = document.getElementById('notebookCount');
    if (badge) badge.textContent = nbCount ? nbCount + ' 条待复习' : '暂无记录';
  }

  // Backup Export / Import handlers
  const exportBtn = document.getElementById('exportProgress');
  const importInput = document.getElementById('importProgress');
  const backupStatus = document.getElementById('backupStatus');
  if (exportBtn && typeof kopiNotebook !== 'undefined') {
    exportBtn.onclick = () => {
      const blob = new Blob([kopiNotebook.exportBackup()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'kopi-learning-progress-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      if (backupStatus) backupStatus.textContent = '已导出本机学习进度文件。';
    };
  }
  if (importInput && typeof kopiNotebook !== 'undefined') {
    importInput.onchange = async () => {
      const file = importInput.files?.[0];
      if (!file) return;
      try {
        const count = kopiNotebook.importBackup(await file.text());
        if (backupStatus) backupStatus.textContent = '已成功恢复 ' + count + ' 项学习记录。';
        updateHome();
      } catch {
        if (backupStatus) backupStatus.textContent = '导入失败：请选择之前导出的 JSON 备份文件。';
      }
      importInput.value = '';
    };
  }

  window.addEventListener('pageshow', updateHome);
  updateHome();
})();
