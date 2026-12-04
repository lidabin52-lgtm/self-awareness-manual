// ===== 图表绘制 =====
function drawCharts() {
  const records = getRecords();
  const moodRecords = records.filter(r => r.moodScore).slice(0, 30).reverse();

  // 心情趋势图
  const moodCanvas = document.getElementById('moodChart');
  if (moodCanvas && moodRecords.length > 1) {
    const ctx = moodCanvas.getContext('2d');
    const w = moodCanvas.width = moodCanvas.offsetWidth * 2;
    const h = moodCanvas.height = 360;
    ctx.scale(2, 2);
    const cw = w / 2, ch = h / 2;
    const pad = { l: 30, r: 10, t: 10, b: 25 };
    const plotW = cw - pad.l - pad.r, plotH = ch - pad.t - pad.b;

    // 心情颜色映射（iOS系统色）
    const moodColors = ['', '#ff3b30', '#ff9500', '#ffcc00', '#ff9f0a', '#34c759', '#30b350', '#007aff', '#5856d6', '#af52de', '#ff2d55'];

    // 网格
    ctx.strokeStyle = '#f0f0f5'; ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = pad.t + (plotH / 5) * i;
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(cw - pad.r, y); ctx.stroke();
      ctx.fillStyle = '#86868b'; ctx.font = '10px -apple-system, sans-serif'; ctx.textAlign = 'right';
      ctx.fillText((10 - i * 2).toString(), pad.l - 5, y + 3);
    }

    // 渐变填充区域
    const gradient = ctx.createLinearGradient(0, pad.t, 0, pad.t + plotH);
    gradient.addColorStop(0, 'rgba(0,113,227,0.15)');
    gradient.addColorStop(1, 'rgba(0,113,227,0.01)');
    ctx.beginPath();
    moodRecords.forEach((r, i) => {
      const x = pad.l + (plotW / (moodRecords.length - 1)) * i;
      const y = pad.t + plotH - (r.moodScore / 10) * plotH;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.lineTo(pad.l + plotW, pad.t + plotH);
    ctx.lineTo(pad.l, pad.t + plotH);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // 折线
    ctx.strokeStyle = '#0071e3'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.beginPath();
    moodRecords.forEach((r, i) => {
      const x = pad.l + (plotW / (moodRecords.length - 1)) * i;
      const y = pad.t + plotH - (r.moodScore / 10) * plotH;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // 点（根据心情分数变色）
    moodRecords.forEach((r, i) => {
      const x = pad.l + (plotW / (moodRecords.length - 1)) * i;
      const y = pad.t + plotH - (r.moodScore / 10) * plotH;
      ctx.fillStyle = moodColors[r.moodScore] || '#0071e3';
      ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'white';
      ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
    });
  }

  // 分类分布图
  const catCanvas = document.getElementById('categoryChart');
  if (catCanvas) {
    const ctx = catCanvas.getContext('2d');
    const w = catCanvas.width = catCanvas.offsetWidth * 2;
    const h = catCanvas.height = 360;
    ctx.scale(2, 2);
    const cw = w / 2, ch = h / 2;

    // 苹果风格彩色数组
    const barColors = ['#007aff', '#ff9500', '#34c759', '#af52de', '#ff2d55', '#5856d6', '#ffcc00', '#ff3b30'];

    const catCounts = {};
    records.forEach(r => { catCounts[r.category] = (catCounts[r.category] || 0) + 1; });
    const sorted = Object.entries(catCounts).sort((a,b) => b[1] - a[1]).slice(0, 8);
    const max = sorted[0] ? sorted[0][1] : 1;

    const barH = 18, gap = 8;
    sorted.forEach(([catId, count], i) => {
      const cat = CATEGORIES.find(c => c.id === catId);
      const y = 15 + i * (barH + gap);
      const barW = (count / max) * (cw - 100);

      ctx.fillStyle = '#6e6e73'; ctx.font = '11px -apple-system, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(cat ? cat.name : catId, 5, y + 13);

      // 圆角彩色柱子
      const color = barColors[i % barColors.length];
      ctx.fillStyle = color;
      ctx.beginPath();
      const r = 4;
      ctx.moveTo(75 + r, y);
      ctx.lineTo(75 + barW - r, y);
      ctx.quadraticCurveTo(75 + barW, y, 75 + barW, y + r);
      ctx.lineTo(75 + barW, y + barH - r);
      ctx.quadraticCurveTo(75 + barW, y + barH, 75 + barW - r, y + barH);
      ctx.lineTo(75 + r, y + barH);
      ctx.quadraticCurveTo(75, y + barH, 75, y + barH - r);
      ctx.lineTo(75, y + r);
      ctx.quadraticCurveTo(75, y, 75 + r, y);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#1d1d1f'; ctx.font = 'bold 11px -apple-system, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(count.toString(), 80 + barW, y + 13);
    });
  }
}
