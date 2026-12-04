// ===== 分类定义 =====
const CATEGORIES = [
  { id: 'overview', name: '概览', desc: '你的自我认知数据总览', group: '总览' },
  { id: 'profile', name: '自我画像', desc: '基于历史记录的深度自我分析', group: '总览' },
  { id: 'personality', name: '性格特质', desc: '你天生或习惯的行为方式', group: '自我认知' },
  { id: 'values', name: '价值观', desc: '你认为什么最重要', group: '自我认知' },
  { id: 'strengths', name: '优势天赋', desc: '你擅长什么、什么让你发光', group: '自我认知' },
  { id: 'weaknesses', name: '不足待提升', desc: '你的短板和成长空间', group: '自我认知' },
  { id: 'short-goals', name: '短期目标', desc: '1年内想要达成的', group: '目标愿景' },
  { id: 'mid-goals', name: '中期目标', desc: '3-5年的发展方向', group: '目标愿景' },
  { id: 'vision', name: '长期愿景', desc: '人生的终极方向', group: '目标愿景' },
  { id: 'ideal-self', name: '理想自我', desc: '你最想成为的样子', group: '目标愿景' },
  { id: 'achievements', name: '每天小成就', desc: '记录每天的进步和收获', group: '每日记录' },
  { id: 'inspiration', name: '灵感碎片', desc: '捕捉稍纵即逝的好点子', group: '每日记录' },
  { id: 'body', name: '身体信号', desc: '关注身体和精力的变化', group: '每日记录' },
  { id: 'emotion', name: '情绪波动', desc: '记录情绪，看见自己', group: '每日记录' },
  { id: 'mistakes', name: '错话错事', desc: '复盘失误，避免重蹈覆辙', group: '每日记录' },
  { id: 'decisions', name: '决策与结果', desc: '记录决策过程和实际结果', group: '每日记录' },
  { id: 'money', name: '金钱轨迹', desc: '理清与金钱的关系', group: '每日记录' },
  { id: 'mental', name: '精神内耗', desc: '清理内心的垃圾和纠结', group: '每日记录' },
  { id: 'diary321', name: '321日记', desc: '3件感恩事+2件改进事+1句自我肯定', group: '每日记录' },
  { id: 'reflection', name: '日常反思', desc: '每天的思考和感悟', group: '自我反思' },
  { id: 'growth', name: '成长记录', desc: '重要事件和成长瞬间', group: '自我反思' },
  { id: 'mindset', name: '心态调整', desc: '心态转变和认知升级', group: '自我反思' },
  { id: 'resources', name: '可用资源', desc: '你拥有的人脉、信息、工具等资源', group: '资源与规划' },
  { id: 'wisdom', name: '智慧语录', desc: '《生命的重建》等书籍的力量金句', group: '资源与规划' }
];

const STORAGE_KEY = 'self_awareness_records_v2';
let currentCategory = 'overview';
let editingId = null;
let selectedMood = null;

// ===== 数据操作 =====
function getRecords() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch(e) { return []; }
}
function saveRecords(records) { localStorage.setItem(STORAGE_KEY, JSON.stringify(records)); }
function addRecord(record) {
  const records = getRecords();
  record.id = Date.now().toString();
  record.createdAt = new Date().toISOString();
  records.unshift(record);
  saveRecords(records);
}
function updateRecord(id, updates) {
  const records = getRecords();
  const idx = records.findIndex(r => r.id === id);
  if (idx !== -1) { records[idx] = { ...records[idx], ...updates, updatedAt: new Date().toISOString() }; saveRecords(records); }
}
function deleteRecord(id) {
  if (!confirm('确定删除这条记录？')) return;
  saveRecords(getRecords().filter(r => r.id !== id));
  renderAll();
}

// ===== 渲染导航 =====
// 折叠状态跟踪
const collapsedGroups = {};

function renderNav() {
  const container = document.getElementById('navContainer');
  const records = getRecords();
  const groups = {};
  CATEGORIES.forEach(cat => { if (!groups[cat.group]) groups[cat.group] = []; groups[cat.group].push(cat); });
  let html = '';
  Object.keys(groups).forEach((groupName, groupIdx) => {
    const isCollapsed = collapsedGroups[groupName];
    const arrowRotation = isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)';
    const itemsDisplay = isCollapsed ? 'none' : 'block';

    html += `<div class="nav-group">
      <div class="nav-group-title" onclick="toggleGroup('${groupName}')" style="cursor:pointer;">
        <span>${groupName}</span>
        <svg class="group-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:12px;height:12px;transition:transform 0.3s ease;transform:${arrowRotation};"><polyline points="6 9 12 15 18 9"/></svg>
      </div>
      <div class="nav-group-items" style="display:${itemsDisplay};">`;
    groups[groupName].forEach(cat => {
      const count = cat.id === 'overview' ? records.length : records.filter(r => r.category === cat.id).length;
      const active = currentCategory === cat.id ? 'active' : '';
      html += `<div class="nav-item ${active}" onclick="switchCategory('${cat.id}')"><span>${cat.name}</span><span class="count">${count}</span></div>`;
    });
    html += '</div></div>';
  });
  container.innerHTML = html;
}

function toggleGroup(groupName) {
  collapsedGroups[groupName] = !collapsedGroups[groupName];
  renderNav();
}

// ===== 北极星目标数据 =====
const NORTHSTAR_KEY = 'self_awareness_northstar_v1';
const defaultNorthStar = {
  vision: '在这里写下你的人生愿景 · 一句话说清你想成为什么样的人',
  yearGoals: [
    '今年最想达成的一件事',
    '正在培养的一项核心能力',
    '希望改善的一个习惯',
    '想为自己争取的一次机会'
  ],
  monthFocus: '这个月最核心的一件事',
  quotes: [
    '在我广阔的人生中，一切都是完美、圆满而完整的。——露易丝·海',
    '生命最富有力量的一刻，就是当下。——露易丝·海',
    '当下的自我肯定与自我接纳，是积极改变的关键。——露易丝·海',
    '你把注意力放在哪里，哪里就会成长。——露易丝·海',
    '爱自己就从不责备自己开始。——露易丝·海',
    '你就是你世界中的力量！你选择相信什么，就会得到什么！——露易丝·海',
    '我愿意改变，我愿意改变。——露易丝·海',
    '注意，你最不想改变的地方，就是你最需要改变之处。——露易丝·海',
    '我爱我自己，而且肯定这样的我。——露易丝·海',
    '我值得拥有最好的，而且我现在就接受它。——露易丝·海',
    '唯一会限制住我们的，只有消极的信念。——露易丝·海',
    '我敞开自己，并接受宇宙一切的美好与富足。——露易丝·海',
    '记录是为了更好的认知升级，自我迭代。'
  ]
};

function getNorthStar() {
  try {
    const data = localStorage.getItem(NORTHSTAR_KEY);
    return data ? JSON.parse(data) : defaultNorthStar;
  } catch(e) { return defaultNorthStar; }
}
function saveNorthStar(data) {
  localStorage.setItem(NORTHSTAR_KEY, JSON.stringify(data));
}

// 每日三问数据
const DAILYCHECK_KEY = 'self_awareness_dailycheck_v1';
function getDailyChecks() {
  try {
    const data = localStorage.getItem(DAILYCHECK_KEY);
    return data ? JSON.parse(data) : [];
  } catch(e) { return []; }
}
function saveDailyCheck(check) {
  const checks = getDailyChecks();
  const today = new Date().toLocaleDateString('zh-CN');
  const idx = checks.findIndex(c => c.date === today);
  if (idx !== -1) checks[idx] = check; else checks.unshift(check);
  localStorage.setItem(DAILYCHECK_KEY, JSON.stringify(checks));
}

// 渲染北极星目标
function renderNorthStar() {
  const ns = getNorthStar();
  const goalsHtml = ns.yearGoals.map((g, i) => `
    <div class="goal-item">
      <div class="goal-item-label">目标 ${i + 1}</div>
      <div class="goal-item-text">${g}</div>
    </div>
  `).join('');

  return `
    <div class="north-star">
      <div class="north-star-header">
        <div class="north-star-title">⭐ 我的北极星 · 人生方向</div>
        <button class="north-star-edit" onclick="openNorthStarModal()">编辑目标</button>
      </div>
      <div class="north-star-vision">${ns.vision}</div>
      <div class="north-star-goals">
        <div class="goal-item" style="border-left-color:#34c759;">
          <div class="goal-item-label">本月重点</div>
          <div class="goal-item-text">${ns.monthFocus}</div>
        </div>
        ${goalsHtml}
      </div>
    </div>
  `;
}

// 渲染警醒语录
function renderQuote() {
  const ns = getNorthStar();
  const quote = ns.quotes[Math.floor(Math.random() * ns.quotes.length)];
  return `
    <div class="quote-banner">
      <div class="quote-icon">💡</div>
      <div class="quote-text">"${quote}"</div>
      <button class="quote-refresh" onclick="refreshQuote()">换一条</button>
    </div>
  `;
}
function refreshQuote() { renderAll(); }

// 渲染每日三问
function renderDailyCheck() {
  const checks = getDailyChecks();
  const today = new Date().toLocaleDateString('zh-CN');
  const todayCheck = checks.find(c => c.date === today);

  const questions = [
    { q: '今天我做的事，是否在朝目标前进？', key: 'onTrack' },
    { q: '今天的时间主要花在了哪里？', key: 'timeSpent' },
    { q: '明天的重点是什么？', key: 'tomorrowFocus' }
  ];

  const itemsHtml = questions.map((item, i) => {
    const answer = todayCheck ? todayCheck[item.key] : '';
    return `
      <div class="check-item">
        <div class="check-num">${i + 1}</div>
        <div class="check-content">
          <div class="check-question">${item.q}</div>
          <div class="check-answer ${answer ? '' : 'empty'}">${answer || '点击右侧按钮，记录今日自检'}</div>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="daily-check">
      <div class="daily-check-header">
        <div class="daily-check-title">🔍 每日三问 · 自我校准</div>
        <div style="display:flex;align-items:center;gap:10px;">
          <span class="daily-check-date">${today}</span>
          <button class="btn btn-outline" style="padding:6px 14px;font-size:12px;" onclick="openDailyCheckModal()">${todayCheck ? '更新' : '记录'}</button>
        </div>
      </div>
      <div class="check-questions">${itemsHtml}</div>
    </div>
  `;
}

// ===== 概览页 =====
function renderOverview() {
  const records = getRecords();
  const groupCounts = {
    '自我认知': records.filter(r => ['personality','values','strengths','weaknesses'].includes(r.category)).length,
    '目标愿景': records.filter(r => ['short-goals','mid-goals','vision','ideal-self'].includes(r.category)).length,
    '每日记录': records.filter(r => ['achievements','inspiration','body','emotion','mistakes','decisions','money','mental','diary321'].includes(r.category)).length,
    '自我反思': records.filter(r => ['reflection','growth','mindset'].includes(r.category)).length,
    '资源规划': records.filter(r => ['resources'].includes(r.category)).length
  };
  const moodRecords = records.filter(r => r.moodScore);
  const avgMood = moodRecords.length ? (moodRecords.reduce((s,r) => s + r.moodScore, 0) / moodRecords.length).toFixed(1) : '-';

  let html = renderNorthStar();
  html += renderQuote();
  html += renderDailyCheck();
  html += `<div class="overview-grid">
    <div class="overview-card card-blue"><div class="overview-num">${records.length}</div><div class="overview-label">总记录数</div></div>
    <div class="overview-card card-green"><div class="overview-num">${avgMood}</div><div class="overview-label">平均心情指数</div></div>
    <div class="overview-card card-purple"><div class="overview-num">${groupCounts['每日记录']}</div><div class="overview-label">每日记录</div></div>
    <div class="overview-card card-orange"><div class="overview-num">${groupCounts['自我反思']}</div><div class="overview-label">自我反思</div></div>
  </div>`;

  if (records.length > 0) {
    html += `<div class="charts-row">
      <div class="chart-card"><h3>心情趋势（最近30条）</h3><canvas id="moodChart"></canvas></div>
      <div class="chart-card"><h3>分类分布</h3><canvas id="categoryChart"></canvas></div>
    </div>`;
  }

  // 最近记录
  const recent = records.slice(0, 10);
  html += '<h3 style="font-size:15px;font-weight:600;margin:24px 0 12px;color:var(--text-secondary);">最近记录</h3>';
  html += renderRecordList(recent);
  return html;
}

// ===== 自我画像页面 =====
function renderProfile() {
  if (typeof SELF_PROFILE === 'undefined') {
    return '<div class="empty-state"><h3>暂无自我画像</h3><p>该页面读取可选的 profile_data.js，个人画像数据不随仓库分发</p></div>';
  }

  const sections = [
    { key: 'personality', icon: '🧠', color: '#3498db' },
    { key: 'values', icon: '⭐', color: '#9b59b6' },
    { key: 'strengths', icon: '💪', color: '#27ae60' },
    { key: 'weaknesses', icon: '🎯', color: '#e74c3c' }
  ];

  let html = '';
  sections.forEach(section => {
    const data = SELF_PROFILE[section.key];
    html += `<div style="margin-bottom:28px;">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
        <span style="font-size:22px;">${section.icon}</span>
        <div>
          <h3 style="font-size:17px;font-weight:700;color:var(--text);">${data.title}</h3>
          <p style="font-size:13px;color:var(--text-muted);">${data.summary}</p>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;">`;

    data.items.forEach(item => {
      const levelBar = item.level !== undefined && typeof item.level === 'number'
        ? `<div style="flex:0 0 100px;margin-top:4px;">
             <div style="height:6px;background:var(--bg-gray);border-radius:3px;overflow:hidden;">
               <div style="height:100%;width:${item.level}%;background:${section.color};border-radius:3px;"></div>
             </div>
             <div style="font-size:10px;color:var(--text-muted);margin-top:2px;">${item.level}%</div>
           </div>`
        : `<div style="flex:0 0 auto;margin-top:2px;">
             <span style="font-size:11px;padding:3px 8px;border-radius:4px;background:${section.color}15;color:${section.color};font-weight:500;">${item.level}</span>
           </div>`;

      html += `<div style="padding:16px;background:var(--bg-soft);border-radius:8px;border-left:3px solid ${section.color};">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
          <div style="flex:1;">
            <div style="font-size:14px;font-weight:600;margin-bottom:6px;color:var(--text);">${item.label}</div>
            <div style="font-size:13px;color:var(--text-secondary);line-height:1.7;">${item.desc}</div>
          </div>
          ${levelBar}
        </div>
      </div>`;
    });

    html += '</div></div>';
  });

  // 数据来源说明
  html += `<div style="padding:16px;background:var(--bg-soft);border-radius:8px;margin-top:20px;text-align:center;">
    <p style="font-size:12px;color:var(--text-muted);">本自我画像基于历史记录自动分析生成，仅供参考，随记录增加会持续更新</p>
  </div>`;

  return html;
}

// ===== 记录列表渲染 =====
function renderRecordList(records) {
  if (records.length === 0) {
    return `<div class="empty-state">
      <svg viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
      <h3>还没有记录</h3><p>点击右上角"记录"开始写下你的想法</p>
      <button class="btn btn-primary" onclick="openModal()">开始记录</button>
    </div>`;
  }
  let html = '<div class="record-list">';
  records.forEach(record => {
    const cat = CATEGORIES.find(c => c.id === record.category);
    const date = new Date(record.createdAt).toLocaleDateString('zh-CN');
    const tags = record.tags && record.tags.length ? record.tags.map(t => `<span class="record-tag">${t}</span>`).join('') : '';
    const moodClass = record.moodScore ? `mood-${record.moodScore}` : '';
    const moodDot = record.moodScore ? `<span class="mood-dot" style="background:var(--mood-${record.moodScore})"></span>` : '';
    html += `<div class="record-card ${moodClass}">
      <div class="record-header">
        <div><div class="record-title">${escapeHtml(record.title)}</div>
        <div style="font-size:11px;color:var(--text-muted);margin-top:3px;">${cat ? cat.name : ''}</div></div>
        <div class="record-actions">
          <button class="icon-btn" onclick="editRecord('${record.id}')" title="编辑"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>
          <button class="icon-btn danger" onclick="deleteRecord('${record.id}')" title="删除"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></button>
        </div>
      </div>
      <div class="record-content" onclick="this.classList.toggle('expanded')">${escapeHtml(record.content)}</div>
      <div class="record-footer">
        <span class="record-date">${date}</span>
        ${moodDot}
        <div class="record-tags">${tags}</div>
        ${record.source ? `<span class="record-cat">${record.source}</span>` : ''}
      </div>
    </div>`;
  });
  html += '</div>';
  return html;
}

// ===== 主渲染 =====
function renderRecords() {
  const content = document.getElementById('content');
  const records = getRecords();
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();

  if (currentCategory === 'overview') {
    content.innerHTML = renderOverview();
    if (records.length > 0) setTimeout(drawCharts, 50);
    return;
  }

  if (currentCategory === 'profile') {
    content.innerHTML = renderProfile();
    return;
  }

  let filtered = records.filter(r => r.category === currentCategory);
  if (searchTerm) {
    filtered = filtered.filter(r =>
      r.title.toLowerCase().includes(searchTerm) ||
      r.content.toLowerCase().includes(searchTerm) ||
      (r.tags && r.tags.some(t => t.toLowerCase().includes(searchTerm)))
    );
  }
  content.innerHTML = renderRecordList(filtered);
}

function renderAll() { renderNav(); renderRecords(); }

function switchCategory(id) {
  currentCategory = id;
  const cat = CATEGORIES.find(c => c.id === id);
  document.getElementById('currentCategoryTitle').textContent = cat.name;
  document.getElementById('currentCategoryDesc').textContent = cat.desc;
  document.getElementById('searchInput').value = '';
  renderAll();
  if (window.innerWidth <= 768) toggleSidebar();
}
