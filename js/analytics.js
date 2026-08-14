/**
 * StudyMate - Visual Analytics & Achievement Badges Module
 * Generates dynamic SVG charts for study metrics and renders achievement trophies
 */

const AnalyticsModule = (() => {
  function init() {
    renderCharts();
    renderAchievements();
  }

  function renderCharts() {
    renderWeeklyFocusBarChart();
    renderSubjectDonutChart();
    renderAchievements();
  }

  function renderWeeklyFocusBarChart() {
    const container = document.getElementById('weeklyChartContainer');
    if (!container) return;

    // Sample data for 7 days (Mon-Sun)
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const minutes = [45, 60, 90, 30, 75, 120, window.AppState.totalFocusMinutes % 150];
    const maxVal = Math.max(...minutes, 120);

    const svgWidth = 500;
    const svgHeight = 200;
    const barWidth = 40;
    const gap = 25;
    const startX = 35;

    let barsHtml = '';

    minutes.forEach((val, i) => {
      const heightRatio = val / maxVal;
      const barH = Math.max(10, heightRatio * 130);
      const x = startX + i * (barWidth + gap);
      const y = 160 - barH;

      barsHtml += `
        <!-- Bar -->
        <rect x="${x}" y="${y}" width="${barWidth}" height="${barH}" rx="6" fill="url(#barGradient)" opacity="0.9">
          <animate attributeName="height" from="0" to="${barH}" dur="0.6s" fill="freeze" />
          <animate attributeName="y" from="160" to="${y}" dur="0.6s" fill="freeze" />
        </rect>
        <!-- Value Label -->
        <text x="${x + barWidth / 2}" y="${y - 8}" fill="#9CA3AF" font-size="11" text-anchor="middle" font-weight="600">${val}m</text>
        <!-- Day Label -->
        <text x="${x + barWidth / 2}" y="180" fill="#6B7280" font-size="12" text-anchor="middle">${days[i]}</text>
      `;
    });

    const svg = `
      <svg viewBox="0 0 ${svgWidth} ${svgHeight}" width="100%" height="100%">
        <defs>
          <linearGradient id="barGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#6366F1" />
            <stop offset="100%" stop-color="#06B6D4" />
          </linearGradient>
        </defs>
        <!-- Horizontal Guide Lines -->
        <line x1="20" y1="160" x2="480" y2="160" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
        <line x1="20" y1="95" x2="480" y2="95" stroke="rgba(255,255,255,0.04)" stroke-dasharray="4" stroke-width="1" />
        <line x1="20" y1="30" x2="480" y2="30" stroke="rgba(255,255,255,0.04)" stroke-dasharray="4" stroke-width="1" />

        ${barsHtml}
      </svg>
    `;

    container.innerHTML = svg;
  }

  function renderSubjectDonutChart() {
    const container = document.getElementById('subjectChartContainer');
    if (!container) return;

    // Subjects breakdown: CS (45%), Neuroscience (30%), General (25%)
    const data = [
      { label: 'Computer Science', percent: 45, color: '#6366F1' },
      { label: 'Neuroscience', percent: 30, color: '#06B6D4' },
      { label: 'Productivity', percent: 25, color: '#F43F5E' }
    ];

    let legendHtml = '<div style="display: flex; flex-direction: column; gap: 0.6rem; justify-content: center;">';
    data.forEach(item => {
      legendHtml += `
        <div style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.85rem;">
          <span style="width: 12px; height: 12px; border-radius: 3px; background: ${item.color}; inline-block;"></span>
          <span style="color: var(--text-main); font-weight: 600;">${item.label}</span>
          <span style="color: var(--text-muted); margin-left: auto;">${item.percent}%</span>
        </div>
      `;
    });
    legendHtml += '</div>';

    const svg = `
      <div style="display: flex; align-items: center; justify-content: space-around; width: 100%; height: 100%;">
        <svg viewBox="0 0 120 120" width="140" height="140">
          <circle cx="60" cy="60" r="45" fill="none" stroke="#6366F1" stroke-width="16" stroke-dasharray="127 283" stroke-dashoffset="0" />
          <circle cx="60" cy="60" r="45" fill="none" stroke="#06B6D4" stroke-width="16" stroke-dasharray="84 283" stroke-dashoffset="-127" />
          <circle cx="60" cy="60" r="45" fill="none" stroke="#F43F5E" stroke-width="16" stroke-dasharray="70 283" stroke-dashoffset="-211" />
          <text x="60" y="64" fill="#FFFFFF" font-size="14" font-weight="800" text-anchor="middle">Stats</text>
        </svg>
        ${legendHtml}
      </div>
    `;

    container.innerHTML = svg;
  }

  function renderAchievements() {
    const container = document.getElementById('achievementsGrid');
    if (!container) return;

    container.innerHTML = '';
    window.AppState.achievements.forEach(ach => {
      const item = document.createElement('div');
      item.className = `badge-item ${ach.unlocked ? 'unlocked' : ''}`;
      item.innerHTML = `
        <div class="badge-icon">${ach.icon}</div>
        <div class="badge-title">${ach.title}</div>
        <div class="badge-desc">${ach.desc}</div>
      `;
      container.appendChild(item);
    });
  }

  return {
    init,
    renderCharts
  };
})();

window.AnalyticsModule = AnalyticsModule;
