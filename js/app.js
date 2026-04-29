/**
 * 应用主入口
 * 负责路由、初始化和模块加载
 */

// 当前模块
let currentModule = 'dashboard';

// 模块配置
const modules = {
  dashboard: null,
  memo: () => ModuleMemo,
  notes: () => ModuleNotes,
  reminders: () => ModuleReminders,
  homework: () => ModuleHomework,
  diary: () => ModuleDiary
};

function initApp() {
  // 设置日期显示
  setCurrentDate();

  // 绑定事件
  bindEvents();

  // 绑定全屏按钮
  bindFullscreenButton();

  // 加载默认模块
  loadModule('dashboard');
}

// 等待数据加载完成后再初始化
function waitForDataAndInit() {
  if (window.dataLoaded) {
    initApp();
  } else {
    window.addEventListener('dataLoaded', initApp, { once: true });
    // 如果5秒后还没加载完成，仍然初始化（防止卡死）
    setTimeout(() => {
      if (!window.dataLoaded) {
        window.dataLoaded = true;
        initApp();
      }
    }, 5000);
  }
}

// 设置当前日期和时间
function setCurrentDate() {
  const dateEl = document.getElementById('currentDate');
  const timeEl = document.getElementById('clockTime');
  const hourHand = document.getElementById('clockHour');
  const minuteHand = document.getElementById('clockMinute');
  const secondHand = document.getElementById('clockSecond');

  const now = new Date();
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  // 日期显示
  const dateStr = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 ${weekDays[now.getDay()]}`;
  dateEl.textContent = dateStr;

  // 时分秒显示
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  timeEl.textContent = `${hours}:${minutes}:${seconds}`;

  // 计算指针角度
  const hoursDeg = (now.getHours() % 12) * 30 + now.getMinutes() * 0.5; // 每小时30度，每分钟0.5度
  const minutesDeg = now.getMinutes() * 6 + now.getSeconds() * 0.1; // 每分钟6度
  const secondsDeg = now.getSeconds() * 6; // 每秒6度

  // 更新指针角度
  if (hourHand) hourHand.setAttribute('transform', `rotate(${hoursDeg}, 50, 50)`);
  if (minuteHand) minuteHand.setAttribute('transform', `rotate(${minutesDeg}, 50, 50)`);
  if (secondHand) secondHand.setAttribute('transform', `rotate(${secondsDeg}, 50, 50)`);
}

// 每秒更新时间
let clockInterval;
// 初始化
document.addEventListener('DOMContentLoaded', () => {
  // 等待数据加载完成后再初始化应用
  waitForDataAndInit();
  // 启动时钟（每秒更新时间）
  clockInterval = setInterval(setCurrentDate, 1000);
});

// 绑定事件
function bindEvents() {
  // 菜单切换
  const menuToggle = document.getElementById('menuToggle');
  menuToggle.addEventListener('click', toggleSidebar);

  // 导航切换
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const module = item.dataset.module;
      switchModule(module);
    });
  });

  // 模态框关闭
  const modalBackdrop = document.getElementById('modalBackdrop');
  modalBackdrop.addEventListener('click', closeModal);

  // ESC关闭模态框
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

// 切换侧边栏
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebar.classList.toggle('open');
}

// 绑定全屏按钮
function bindFullscreenButton() {
  const btn = document.getElementById('fullscreenBtn');
  if (btn) {
    btn.addEventListener('click', toggleFullscreen);
  }
}

// 全屏切换和特效
function toggleFullscreen() {
  const btn = document.getElementById('fullscreenBtn');

  if (!document.fullscreenElement) {
    // 进入全屏
    document.documentElement.requestFullscreen().catch(err => {
      console.log('全屏失败:', err);
    });
    btn.textContent = '⛶';
    showFullscreenEffect();
  } else {
    // 退出全屏
    document.exitFullscreen();
    btn.textContent = '⛶';
  }
}

// 全屏特效
function showFullscreenEffect() {
  const effectContainer = document.createElement('div');
  effectContainer.className = 'fullscreen-effect';
  effectContainer.id = 'fullscreenEffect';
  document.body.appendChild(effectContainer);

  // 随机选择特效类型
  const effects = ['particles', 'rainbow', 'stars', 'confetti'];
  const randomEffect = effects[Math.floor(Math.random() * effects.length)];

  switch (randomEffect) {
    case 'particles':
      createParticles(effectContainer);
      break;
    case 'rainbow':
      createRainbow(effectContainer);
      break;
    case 'stars':
      createStars(effectContainer);
      break;
    case 'confetti':
      createConfetti(effectContainer);
      break;
  }

  // 3秒后移除特效
  setTimeout(() => {
    effectContainer.remove();
  }, 3000);
}

// 粒子特效
function createParticles(container) {
  const colors = ['#FF6B6B', '#FF9500', '#FFCC00', '#34C759', '#007AFF', '#AF52DE'];
  const particleCount = 50;

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';

    const size = Math.random() * 20 + 10;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const left = Math.random() * 100;
    const delay = Math.random() * 2;
    const duration = Math.random() * 2 + 2;

    particle.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      left: ${left}%;
      top: -20px;
      animation-delay: ${delay}s;
      animation-duration: ${duration}s;
    `;

    container.appendChild(particle);
  }
}

// 彩虹波纹特效
function createRainbow(container) {
  const colors = ['#FF6B6B', '#FF9500', '#FFCC00', '#34C759', '#007AFF', '#AF52DE'];

  colors.forEach((color, i) => {
    const ripple = document.createElement('div');
    ripple.className = 'ripple';
    ripple.style.cssText = `
      border-color: ${color};
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      animation-delay: ${i * 0.15}s;
    `;
    container.appendChild(ripple);
  });
}

// 星星特效
function createStars(container) {
  const stars = ['⭐', '✨', '🌟', '💫', '🌠'];
  const starCount = 30;

  for (let i = 0; i < starCount; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    star.textContent = stars[Math.floor(Math.random() * stars.length)];

    const left = Math.random() * 100;
    const top = Math.random() * 100;
    const delay = Math.random() * 1.5;
    const duration = Math.random() * 1 + 1;

    star.style.cssText = `
      left: ${left}%;
      top: ${top}%;
      font-size: ${Math.random() * 30 + 15}px;
      animation-delay: ${delay}s;
      animation-duration: ${duration}s;
    `;

    container.appendChild(star);
  }
}

// 彩带特效
function createConfetti(container) {
  const colors = ['#FF6B6B', '#FF9500', '#FFCC00', '#34C759', '#007AFF', '#AF52DE'];
  const ribbonCount = 40;

  for (let i = 0; i < ribbonCount; i++) {
    const ribbon = document.createElement('div');
    ribbon.className = 'ribbon';
    ribbon.style.cssText = `
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100 + 50}%;
      animation-delay: ${Math.random() * 0.5}s;
      transform: rotate(${Math.random() * 360}deg);
    `;

    container.appendChild(ribbon);
  }
}

// 监听全屏变化
document.addEventListener('fullscreenchange', () => {
  const btn = document.getElementById('fullscreenBtn');
  if (btn) {
    btn.textContent = document.fullscreenElement ? '⛶' : '⛶';
  }
});

// 点击侧边栏外部关闭侧边栏（平板及以下）
document.addEventListener('click', (e) => {
  const sidebar = document.getElementById('sidebar');
  const menuToggle = document.getElementById('menuToggle');

  if (window.innerWidth <= 1023 &&
      sidebar.classList.contains('open') &&
      !sidebar.contains(e.target) &&
      !menuToggle.contains(e.target)) {
    sidebar.classList.remove('open');
  }
});

// 窗口大小改变时重置侧边栏状态
window.addEventListener('resize', () => {
  const sidebar = document.getElementById('sidebar');
  if (window.innerWidth > 1023) {
    // 回到桌面时关闭侧边栏状态
    sidebar.classList.remove('open');
  }
});

// 切换模块
function switchModule(module) {
  if (module === currentModule) return;

  // 更新导航状态
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
    if (item.dataset.module === module) {
      item.classList.add('active');
    }
  });

  // 关闭侧边栏（移动端）
  const sidebar = document.getElementById('sidebar');
  sidebar.classList.remove('open');

  // 加载模块
  currentModule = module;
  loadModule(module);
}

// 加载模块
function loadModule(module) {
  const mainContent = document.getElementById('mainContent');

  if (module === 'dashboard') {
    renderDashboard(mainContent);
  } else if (modules[module]) {
    const moduleObj = modules[module]();
    moduleObj.render(mainContent);
  }
}

// 渲染仪表盘
function renderDashboard(container) {
  const memoCount = ModuleMemo.getCount();
  const notesCount = ModuleNotes.getCount();
  const remindersActive = ModuleReminders.getActiveCount();
  const homeworkPending = ModuleHomework.getPendingCount();
  const diaryCount = ModuleDiary.getCount();

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h2 class="page-title">欢迎回来！</h2>
        <p class="page-subtitle">这是你的个人主页，记录学习和生活</p>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-card" data-module="memo">
        <div class="stat-value">${memoCount}</div>
        <div class="stat-label">备忘录</div>
      </div>
      <div class="stat-card" data-module="notes">
        <div class="stat-value">${notesCount}</div>
        <div class="stat-label">记事本</div>
      </div>
      <div class="stat-card" data-module="reminders">
        <div class="stat-value">${remindersActive}</div>
        <div class="stat-label">待办提醒</div>
      </div>
      <div class="stat-card" data-module="homework">
        <div class="stat-value">${homeworkPending}</div>
        <div class="stat-label">待写作业</div>
      </div>
    </div>

    <!-- 数据管理卡片 -->
    <div class="card mb-lg">
      <div class="card-header">
        <h3 class="card-title">💾 数据管理</h3>
      </div>
      <div class="flex gap-md" style="flex-wrap: wrap;">
        <button class="btn btn-secondary" onclick="exportAllData()">
          📥 导出数据
        </button>
        <button class="btn btn-secondary" onclick="importAllData()">
          📤 导入数据
        </button>
        <button class="btn btn-secondary" onclick="clearAllData()">
          🗑️ 清空数据
        </button>
      </div>
      <p class="text-sm text-secondary mt-md">
        💡 提示：导出数据后保存到文件，换浏览器后可导入恢复
      </p>
    </div>

    <div class="card mb-lg">
      <div class="card-header">
        <h3 class="card-title">快速记录</h3>
      </div>
      <div class="flex gap-md">
        <button class="btn btn-primary" onclick="switchModule('memo')">
          <span>📝</span> 写备忘录
        </button>
        <button class="btn btn-secondary" onclick="switchModule('notes')">
          <span>📒</span> 写笔记
        </button>
        <button class="btn btn-secondary" onclick="switchModule('diary')">
          <span>📔</span> 写日记
        </button>
      </div>
    </div>

    <div class="flex gap-lg">
      <div class="card" style="flex: 1;">
        <div class="card-header">
          <h3 class="card-title">今日提醒</h3>
          <button class="btn btn-sm btn-secondary" onclick="switchModule('reminders')">查看全部</button>
        </div>
        ${renderTodayReminders()}
      </div>
      <div class="card" style="flex: 1;">
        <div class="card-header">
          <h3 class="card-title">待完成作业</h3>
          <button class="btn btn-sm btn-secondary" onclick="switchModule('homework')">查看全部</button>
        </div>
        ${renderPendingHomework()}
      </div>
    </div>
  `;

  // 绑定统计卡片点击事件
  container.querySelectorAll('.stat-card').forEach(card => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', () => {
      const module = card.dataset.module;
      switchModule(module);
    });
  });
}

// 渲染今日提醒
function renderTodayReminders() {
  const reminders = ModuleReminders.getTodayItems();
  if (reminders.length === 0) {
    return '<div class="empty-state"><p class="text-secondary">今天没有提醒</p></div>';
  }

  const html = reminders.slice(0, 3).map(item => `
    <div class="list-item">
      <input type="checkbox" class="checkbox-input" ${item.completed ? 'checked' : ''}
        onchange="ModuleReminders.toggleComplete('${item.id}')">
      <div class="list-item-content">
        <div class="list-item-title ${item.completed ? 'text-secondary' : ''}">${item.title}</div>
        <div class="list-item-meta">${formatTime(item.dueDate)}</div>
      </div>
    </div>
  `).join('');

  return `<div class="list">${html}</div>`;
}

// 渲染待完成作业
function renderPendingHomework() {
  const homework = ModuleHomework.getPendingItems();
  if (homework.length === 0) {
    return '<div class="empty-state"><p class="text-secondary">没有待完成的作业</p></div>';
  }

  const html = homework.slice(0, 3).map(item => `
    <div class="list-item">
      <span class="tag tag-subject tag-${item.subject}">${item.subject}</span>
      <div class="list-item-content">
        <div class="list-item-title">${item.title}</div>
        <div class="list-item-meta">截止: ${item.dueDate}</div>
      </div>
      <button class="btn btn-sm btn-success" onclick="ModuleHomework.toggleComplete('${item.id}')">完成</button>
    </div>
  `).join('');

  return `<div class="list">${html}</div>`;
}

// 格式化时间
function formatTime(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${hour}:${minute}`;
}

// 打开模态框
function openModal(content) {
  const modal = document.getElementById('modal');
  const modalContent = document.getElementById('modalContent');
  modalContent.innerHTML = content;
  modal.classList.add('active');
}

// 关闭模态框
function closeModal() {
  const modal = document.getElementById('modal');
  if (modal) {
    modal.classList.remove('active');
    const modalContent = document.getElementById('modalContent');
    if (modalContent) modalContent.innerHTML = '';
  }
}

// 切换模块函数（供全局调用）
window.switchModule = switchModule;

// 打开模态框（供全局调用）
window.openModal = openModal;

// 关闭模态框（供全局调用）
window.closeModal = closeModal;

// 显示消息
function showMessage(text, type = 'info') {
  // 简单的消息提示
  const msg = document.createElement('div');
  msg.className = `message message-${type}`;
  msg.textContent = text;
  msg.style.cssText = `
    position: fixed;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: ${type === 'success' ? '#34C759' : type === 'error' ? '#FF3B30' : '#007AFF'};
    color: white;
    padding: 12px 24px;
    border-radius: 8px;
    z-index: 300;
    animation: fadeIn 0.3s ease;
  `;
  document.body.appendChild(msg);
  setTimeout(() => msg.remove(), 2000);
}

// 显示消息全局函数
window.showMessage = showMessage;

// 打开日记编辑器页面
function openDiaryEditor(date) {
  const url = 'diary-editor.html';
  if (date) {
    window.location.href = `${url}?date=${date}`;
  } else {
    window.location.href = url;
  }
}

window.openDiaryEditor = openDiaryEditor;

// 导出日记为PDF（使用浏览器打印功能模拟）
function exportDiaryPDF(date, content, moodLabel, weatherLabel, mood, weather) {
  const moodIcon = { happy: '😊', good: '🙂', normal: '😐', sad: '😢' }[mood] || '😐';
  const weatherIcon = { sunny: '☀️', cloudy: '☁️', rainy: '🌧️', snowy: '❄️' }[weather] || '☀️';

  const printContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>日记 - ${date}</title>
      <style>
        @page {
          size: A4;
          margin: 2cm;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif;
          font-size: 16px;
          line-height: 2;
          color: #1D1D1F;
          max-width: 800px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 2px solid #E5E5EA;
        }
        .date {
          font-size: 28px;
          font-weight: 700;
          background: linear-gradient(90deg, #FF6B6B, #FF9500, #FFCC00, #34C759, #007AFF);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .tags {
          margin-top: 15px;
          display: flex;
          justify-content: center;
          gap: 15px;
        }
        .tag {
          padding: 5px 15px;
          border-radius: 20px;
          font-size: 14px;
        }
        .tag-happy { background: #FFCC0020; color: #CC9900; }
        .tag-good { background: #34C75920; color: #34C759; }
        .tag-normal { background: #007AFF20; color: #007AFF; }
        .tag-sad { background: #AF52DE20; color: #AF52DE; }
        .tag-sunny { background: #FFCC0020; color: #CC9900; }
        .tag-cloudy { background: #86868B20; color: #86868B; }
        .tag-rainy { background: #007AFF20; color: #007AFF; }
        .tag-snowy { background: #E8F4FD; color: #007AFF; }
        .content {
          white-space: pre-wrap;
          text-align: justify;
        }
        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #E5E5EA;
          text-align: center;
          color: #86868B;
          font-size: 12px;
        }
        @media print {
          body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="date">📔 ${date} 的日记</div>
        <div class="tags">
          <span class="tag tag-${mood}">${moodIcon} ${moodLabel}</span>
          <span class="tag tag-${weather}">${weatherIcon} ${weatherLabel}</span>
        </div>
      </div>
      <div class="content">${content}</div>
      <div class="footer">
        —— 大黄的小窝 · 日记导出 ——
      </div>
    </body>
    </html>
  `;

  // 创建新窗口并打印
  const printWindow = window.open('', '_blank');
  printWindow.document.write(printContent);
  printWindow.document.close();
  printWindow.focus();

  // 延迟打印，等待内容加载完成
  setTimeout(() => {
    printWindow.print();
  }, 500);
}

window.exportDiaryPDF = exportDiaryPDF;

// 打印日记
function printDiary(date, content, moodLabel, weatherLabel, mood, weather) {
  // 直接调用导出PDF功能，它会打开打印预览
  exportDiaryPDF(date, content, moodLabel, weatherLabel, mood, weather);
}

window.printDiary = printDiary;

// 处理日记预览弹窗中的按钮点击
function handleDiaryViewAction(e) {
  const btn = e.currentTarget;
  const action = btn.dataset.action;
  const date = btn.dataset.date;

  // 获取当前显示的日记内容
  const contentEl = document.getElementById('diaryViewContent');
  const content = contentEl.dataset.content || '';
  const mood = contentEl.dataset.mood || 'normal';
  const weather = contentEl.dataset.weather || 'sunny';

  const moodLabel = { happy: '开心', good: '不错', normal: '一般', sad: '难过' }[mood] || '一般';
  const weatherLabel = { sunny: '晴天', cloudy: '多云', rainy: '下雨', snowy: '下雪' }[weather] || '晴天';
  const moodIcon = { happy: '😊', good: '🙂', normal: '😐', sad: '😢' }[mood] || '😐';
  const weatherIcon = { sunny: '☀️', cloudy: '☁️', rainy: '🌧️', snowy: '❄️' }[weather] || '☀️';

  switch (action) {
    case 'copy':
      copyDiary(date, content, moodLabel, weatherLabel, moodIcon, weatherIcon);
      break;
    case 'export-pdf':
      exportDiaryPDF(date, content, moodLabel, weatherLabel, mood, weather);
      break;
    case 'print':
      printDiary(date, content, moodLabel, weatherLabel, mood, weather);
      break;
  }
}

window.handleDiaryViewAction = handleDiaryViewAction;

// 复制日记内容
function copyDiary(date, content, moodLabel, weatherLabel, moodIcon, weatherIcon) {
  // 组装完整内容
  const fullContent = `📔 ${date} 的日记

${moodIcon} 心情：${moodLabel}
${weatherIcon} 天气：${weatherLabel}

${content}

—— 大黄的小窝`;

  // 使用剪贴板API复制
  navigator.clipboard.writeText(fullContent).then(() => {
    showMessage('日记内容已复制到剪贴板！', 'success');
  }).catch(() => {
    // 降级处理：使用传统方法
    const textarea = document.createElement('textarea');
    textarea.value = fullContent;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    showMessage('日记内容已复制到剪贴板！', 'success');
  });
}

window.copyDiary = copyDiary;

// 导出所有数据
function exportAllData() {
  DataStore.saveToJsonFile();
}

window.exportAllData = exportAllData;

// 导入所有数据
async function importAllData() {
  const confirmed = confirm('导入数据会覆盖当前数据，确定要继续吗？');
  if (!confirmed) return;

  const result = await DataStore.loadFromJsonFile();
  if (result) {
    // 刷新页面
    location.reload();
  }
}

window.importAllData = importAllData;

// 清空所有数据
function clearAllData() {
  const confirmed = confirm('确定要清空所有数据吗？此操作不可恢复！');
  if (!confirmed) return;

  const doubleConfirm = confirm('再次确认：真的要清空所有数据吗？');
  if (!doubleConfirm) return;

  localStorage.clear();
  location.reload();
}

window.clearAllData = clearAllData;