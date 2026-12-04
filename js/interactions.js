// ===== 模态框 =====
function openModal(record = null) {
  editingId = record ? record.id : null;
  selectedMood = record ? record.moodScore : null;
  document.getElementById('modalTitle').textContent = record ? '编辑记录' : '新增记录';

  const select = document.getElementById('recordCategory');
  select.innerHTML = CATEGORIES.filter(c => c.id !== 'overview').map(c =>
    `<option value="${c.id}">${c.group} - ${c.name}</option>`
  ).join('');

  // 心情选择器
  const moodSel = document.getElementById('moodSelector');
  moodSel.innerHTML = '';
  for (let i = 1; i <= 10; i++) {
    const div = document.createElement('div');
    div.className = 'mood-option' + (selectedMood === i ? ' selected' : '');
    div.style.background = `var(--mood-${i})`;
    div.textContent = i;
    div.onclick = () => { selectedMood = i; document.querySelectorAll('.mood-option').forEach((el,idx) => el.classList.toggle('selected', idx === i-1)); };
    moodSel.appendChild(div);
  }

  if (record) {
    select.value = record.category;
    document.getElementById('recordTitle').value = record.title;
    document.getElementById('recordContent').value = record.content;
    document.getElementById('recordTags').value = record.tags ? record.tags.join(', ') : '';
  } else {
    select.value = currentCategory !== 'overview' ? currentCategory : 'reflection';
    document.getElementById('recordTitle').value = '';
    document.getElementById('recordContent').value = '';
    document.getElementById('recordTags').value = '';
  }

  document.getElementById('modalOverlay').classList.add('active');
  setTimeout(() => document.getElementById('recordTitle').focus(), 100);
}

function closeModal() { document.getElementById('modalOverlay').classList.remove('active'); editingId = null; }

// ===== 北极星目标模态框 =====
function openNorthStarModal() {
  const ns = getNorthStar();
  document.getElementById('nsVision').value = ns.vision;
  document.getElementById('nsMonthFocus').value = ns.monthFocus;
  document.getElementById('nsGoals').value = ns.yearGoals.join('\n');
  document.getElementById('nsQuotes').value = ns.quotes.join('\n');
  document.getElementById('northStarModal').classList.add('active');
}
function closeNorthStarModal() { document.getElementById('northStarModal').classList.remove('active'); }
function saveNorthStarModal() {
  const ns = {
    vision: document.getElementById('nsVision').value.trim() || defaultNorthStar.vision,
    monthFocus: document.getElementById('nsMonthFocus').value.trim() || defaultNorthStar.monthFocus,
    yearGoals: document.getElementById('nsGoals').value.split('\n').map(s => s.trim()).filter(s => s).slice(0, 6),
    quotes: document.getElementById('nsQuotes').value.split('\n').map(s => s.trim()).filter(s => s)
  };
  if (ns.yearGoals.length === 0) ns.yearGoals = defaultNorthStar.yearGoals;
  if (ns.quotes.length === 0) ns.quotes = defaultNorthStar.quotes;
  saveNorthStar(ns);
  closeNorthStarModal();
  renderAll();
  alert('北极星目标已更新！每次打开页面都会看到它。');
}

// ===== 每日三问模态框 =====
function openDailyCheckModal() {
  const checks = getDailyChecks();
  const today = new Date().toLocaleDateString('zh-CN');
  const todayCheck = checks.find(c => c.date === today) || {};
  document.getElementById('dcOnTrack').value = todayCheck.onTrack || '';
  document.getElementById('dcTimeSpent').value = todayCheck.timeSpent || '';
  document.getElementById('dcTomorrowFocus').value = todayCheck.tomorrowFocus || '';
  document.getElementById('dailyCheckModal').classList.add('active');
}
function closeDailyCheckModal() { document.getElementById('dailyCheckModal').classList.remove('active'); }
function saveDailyCheckModal() {
  const check = {
    date: new Date().toLocaleDateString('zh-CN'),
    onTrack: document.getElementById('dcOnTrack').value.trim(),
    timeSpent: document.getElementById('dcTimeSpent').value.trim(),
    tomorrowFocus: document.getElementById('dcTomorrowFocus').value.trim()
  };
  saveDailyCheck(check);
  closeDailyCheckModal();
  renderAll();
}

// ===== 321日记法 =====
let diary321Mood = null;
function openDiary321Modal() {
  diary321Mood = null;
  document.getElementById('gratitude3').value = '';
  document.getElementById('improve2').value = '';
  document.getElementById('affirmation1').value = '';

  // 心情选择器
  const moodSel = document.getElementById('diary321MoodSelector');
  moodSel.innerHTML = '';
  for (let i = 1; i <= 10; i++) {
    const div = document.createElement('div');
    div.className = 'mood-option';
    div.style.background = `var(--mood-${i})`;
    div.textContent = i;
    div.onclick = () => {
      diary321Mood = i;
      document.querySelectorAll('#diary321MoodSelector .mood-option').forEach((el,idx) => el.classList.toggle('selected', idx === i-1));
    };
    moodSel.appendChild(div);
  }

  document.getElementById('diary321Modal').classList.add('active');
}
function closeDiary321Modal() { document.getElementById('diary321Modal').classList.remove('active'); }
function saveDiary321() {
  const g3 = document.getElementById('gratitude3').value.trim();
  const i2 = document.getElementById('improve2').value.trim();
  const a1 = document.getElementById('affirmation1').value.trim();

  if (!g3 && !i2 && !a1) { alert('请至少填写一项内容'); return; }

  const today = new Date().toLocaleDateString('zh-CN');
  let content = `【321日记 - ${today}】\n\n`;
  if (g3) content += `🙏 三件感恩的事：\n${g3}\n\n`;
  if (i2) content += `💡 两件可以变得更好的事：\n${i2}\n\n`;
  if (a1) content += `✨ 自我肯定：\n${a1}`;

  const title = `321日记 ${today}`;
  const record = {
    category: 'diary321',
    title: title,
    content: content,
    tags: ['321日记', '感恩', '自我肯定'],
    moodScore: diary321Mood
  };

  addRecord(record);
  closeDiary321Modal();
  renderAll();
  alert('321日记保存成功！');
}

function openGuideModal() { document.getElementById('guideModal').classList.add('active'); }
function closeGuideModal() { document.getElementById('guideModal').classList.remove('active'); }

function saveRecord() {
  const category = document.getElementById('recordCategory').value;
  const title = document.getElementById('recordTitle').value.trim();
  const content = document.getElementById('recordContent').value.trim();
  const tagsStr = document.getElementById('recordTags').value.trim();
  const tags = tagsStr ? tagsStr.split(/[,，]/).map(t => t.trim()).filter(t => t) : [];

  if (!title) { alert('请输入标题'); return; }
  if (!content) { alert('请输入内容'); return; }

  const record = { category, title, content, tags, moodScore: selectedMood };
  if (editingId) updateRecord(editingId, record); else addRecord(record);
  closeModal();
  renderAll();
}

function editRecord(id) { const record = getRecords().find(r => r.id === id); if (record) openModal(record); }

// ===== 导入导出 =====
function exportData() {
  const records = getRecords();
  const data = { exportedAt: new Date().toISOString(), app: '自我认知手册', records };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `自我认知记录_${new Date().toLocaleDateString('zh-CN').replace(/\//g,'-')}.json`;
  a.click(); URL.revokeObjectURL(url);
}

function importData(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      const records = data.records || data;
      if (!Array.isArray(records)) throw new Error('格式错误');
      if (confirm(`确定导入 ${records.length} 条记录？将合并到现有数据中。`)) {
        const existing = getRecords();
        saveRecords([...records, ...existing]);
        renderAll();
        alert('导入成功！');
      }
    } catch(err) { alert('导入失败：文件格式不正确'); }
  };
  reader.readAsText(file);
  event.target.value = '';
}

// 一键导入全部历史数据
function importHistoryData() {
  if (typeof ALL_HISTORY_DATA === 'undefined') {
    alert('未检测到可导入的内置数据，请改用「导入其他数据」选择你的备份文件');
    return;
  }
  const existing = getRecords();
  const existingIds = new Set(existing.map(r => r.id));
  const newRecords = ALL_HISTORY_DATA.filter(r => !existingIds.has(r.id));

  if (newRecords.length === 0) {
    alert('历史数据已全部导入，没有新记录');
    return;
  }

  if (!confirm(`确定导入 ${newRecords.length} 条历史记录？\n已跳过 ${ALL_HISTORY_DATA.length - newRecords.length} 条重复记录`)) {
    return;
  }

  saveRecords([...newRecords, ...existing]);
  renderAll();
  alert(`成功导入 ${newRecords.length} 条历史记录！`);
}

// ===== 工具函数 =====
function escapeHtml(str) { const div = document.createElement('div'); div.textContent = str; return div.innerHTML; }
function toggleSidebar() { document.getElementById('sidebar').classList.toggle('active'); document.getElementById('sidebarOverlay').classList.toggle('active'); }

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') closeModal();
  if ((e.ctrlKey || e.metaKey) && e.key === 'n') { e.preventDefault(); openModal(); }
});

// 初始化
renderAll();
