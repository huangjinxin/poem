/**
 * 日记模块
 * 每日日记记录，支持日历视图和月度统计
 */

// 心情选项
const moodOptions = [
  { value: 'happy', label: '开心', icon: '😊' },
  { value: 'good', label: '不错', icon: '🙂' },
  { value: 'normal', label: '一般', icon: '😐' },
  { value: 'sad', label: '难过', icon: '😢' }
];

// 天气选项
const weatherOptions = [
  { value: 'sunny', label: '晴天', icon: '☀️' },
  { value: 'cloudy', label: '多云', icon: '☁️' },
  { value: 'rainy', label: '下雨', icon: '🌧️' },
  { value: 'snowy', label: '下雪', icon: '❄️' }
];

const ModuleDiary = {
  // 当前年月
  currentYear: new Date().getFullYear(),
  currentMonth: new Date().getMonth() + 1,

  // 渲染页面
  render(container) {
    const list = ModuleData.diary.getByMonth(this.currentYear, this.currentMonth);
    const stats = this.getStats();

    // 获取有日记的日期
    const diaryDates = ModuleData.diary.getDiaryDates();

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">日记</h2>
          <p class="page-subtitle">记录每一天的故事</p>
        </div>
        <button class="btn btn-primary" onclick="openDiaryEditor()">
          <span>+</span> 写日记
        </button>
      </div>

      <div class="stats-grid" style="grid-template-columns: repeat(3, 1fr);">
        <div class="stat-card">
          <div class="stat-value">${stats.total}</div>
          <div class="stat-label">总日记数</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${stats.thisMonth}</div>
          <div class="stat-label">本月日记</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${stats.streak}</div>
          <div class="stat-label">连续天数</div>
        </div>
      </div>

      <div class="flex gap-lg mb-lg">
        <div class="calendar" style="flex: 1;">
          ${this.renderCalendar(diaryDates)}
        </div>
        <div class="card" style="flex: 1;">
          <h3 class="card-title mb-md">${this.currentMonth}月日记列表</h3>
          ${this.renderMonthList(list)}
        </div>
      </div>

      <div class="chart-container">
        <h3 class="chart-title">本月写作统计</h3>
        ${this.renderMonthChart(list)}
      </div>
    `;
  },

  // 渲染日历
  renderCalendar(diaryDates) {
    const year = this.currentYear;
    const month = this.currentMonth;
    const today = DataStore.getToday();

    // 获取本月第一天和最后一天
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    const startWeek = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    // 获取上个月的最后几天
    const prevMonthDays = new Date(year, month - 1, 0).getDate();

    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    let days = [];

    // 上个月的天数
    for (let i = startWeek - 1; i >= 0; i--) {
      days.push({ day: prevMonthDays - i, otherMonth: true });
    }

    // 本月的天数
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      days.push({
        day: i,
        date: dateStr,
        hasDiary: diaryDates.includes(dateStr),
        isToday: dateStr === today
      });
    }

    // 下个月的天数
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({ day: i, otherMonth: true });
    }

    return `
      <div class="calendar-header">
        <button class="btn btn-icon btn-secondary" onclick="ModuleDiary.changeMonth(-1)">◀</button>
        <span class="calendar-title">${year}年${month}月</span>
        <button class="btn btn-icon btn-secondary" onclick="ModuleDiary.changeMonth(1)">▶</button>
      </div>
      <div class="calendar-grid">
        ${weekdays.map(d => `<div class="calendar-weekday">${d}</div>`).join('')}
        ${days.map(d => `
          <div class="calendar-day ${d.otherMonth ? 'other-month' : ''} ${d.isToday ? 'today' : ''} ${d.hasDiary ? 'has-diary' : ''}"
            ${d.date ? `onclick="ModuleDiary.openViewModal('${d.date}')"` : ''}>
            ${d.day}
          </div>
        `).join('')}
      </div>
    `;
  },

  // 渲染月度列表
  renderMonthList(list) {
    if (list.length === 0) {
      return '<div class="empty-state"><p class="text-secondary">本月还没有日记</p></div>';
    }

    // 按日期排序
    const sorted = [...list].sort((a, b) => new Date(b.date) - new Date(a.date));

    return sorted.map(item => {
      const mood = moodOptions.find(m => m.value === item.mood) || moodOptions[2];
      const weather = weatherOptions.find(w => w.value === item.weather) || weatherOptions[0];

      return `
        <div class="list-item" style="cursor: pointer;" onclick="ModuleDiary.openViewModal('${item.date}')">
          <span class="list-item-icon">${mood.icon}</span>
          <div class="list-item-content">
            <div class="list-item-title">${item.date}</div>
            <div class="list-item-meta">${weather.icon} ${this.truncate(item.content, 50)}</div>
          </div>
          <div class="list-item-actions">
            <button class="btn btn-icon btn-danger" onclick="event.stopPropagation(); ModuleDiary.delete('${item.id}')">🗑️</button>
          </div>
        </div>
      `;
    }).join('');
  },

  // 渲染月度图表
  renderMonthChart(list) {
    const year = this.currentYear;
    const month = this.currentMonth;
    const totalDays = new Date(year, month, 0).getDate();
    const writeDays = list.length;
    const rate = Math.round((writeDays / totalDays) * 100);

    // 心情分布
    const moodCounts = {};
    moodOptions.forEach(m => moodCounts[m.value] = 0);
    list.forEach(item => {
      if (moodCounts[item.mood] !== undefined) {
        moodCounts[item.mood]++;
      }
    });

    return `
      <div class="flex items-center gap-xl">
        <div class="stat-card" style="flex: 1;">
          <div class="flex items-center gap-md">
            <div class="donut-chart">
              <svg width="80" height="80" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="30" fill="none" stroke="var(--divider)" stroke-width="8"/>
                <circle cx="40" cy="40" r="30" fill="none" stroke="var(--accent-blue)" stroke-width="8"
                  stroke-dasharray="${rate * 1.88} ${188 - rate * 1.88}" stroke-linecap="round"/>
              </svg>
              <text style="font-size: 14px;">${rate}%</text>
            </div>
            <div>
              <div class="text-secondary">写作率</div>
              <div class="text-sm">${writeDays}/${totalDays} 天</div>
            </div>
          </div>
        </div>
        <div class="stat-card" style="flex: 1;">
          <h4 class="text-sm text-secondary mb-sm">心情分布</h4>
          <div class="flex gap-sm">
            ${moodOptions.map(m => {
              const count = moodCounts[m.value];
              return count > 0 ? `<span class="tag tag-${m.value}">${m.icon} ${count}</span>` : '';
            }).join('')}
          </div>
        </div>
      </div>
    `;
  },

  // 切换月份
  changeMonth(delta) {
    this.currentMonth += delta;
    if (this.currentMonth > 12) {
      this.currentMonth = 1;
      this.currentYear++;
    } else if (this.currentMonth < 1) {
      this.currentMonth = 12;
      this.currentYear--;
    }
    this.reload();
  },

  // 获取统计数据
  getStats() {
    const all = ModuleData.diary.get();
    const today = DataStore.getToday();
    const thisMonth = ModuleData.diary.getByMonth(this.currentYear, this.currentMonth);

    // 计算连续天数
    let streak = 0;
    const sortedDates = [...all].sort((a, b) => new Date(b.date) - new Date(a.date));
    for (let i = 0; i < sortedDates.length; i++) {
      const expected = new Date();
      expected.setDate(expected.getDate() - i);
      const expectedStr = DataStore.formatDate(expected, 'date');
      if (sortedDates.some(d => d.date === expectedStr)) {
        streak++;
      } else {
        break;
      }
    }

    return {
      total: all.length,
      thisMonth: thisMonth.length,
      streak: streak
    };
  },

  // 打开添加/编辑模态框
  openAddModal(dateStr = null) {
    const date = dateStr || DataStore.getToday();
    const existing = ModuleData.diary.getByDate(date);

    const content = `
      <div class="modal-header">
        <h3 class="modal-title">${existing ? '编辑' : '写'}日记 - ${date}</h3>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <div class="flex gap-md">
          <div class="input-group" style="flex: 1;">
            <label class="input-label">今天心情</label>
            <div class="flex gap-sm">
              ${moodOptions.map(m => `
                <button class="btn btn-sm ${existing?.mood === m.value ? 'btn-primary' : 'btn-secondary'}"
                  onclick="ModuleDiary.selectMood('${m.value}')" data-mood="${m.value}">
                  ${m.icon} ${m.label}
                </button>
              `).join('')}
            </div>
          </div>
        </div>
        <div class="flex gap-md mt-md">
          <div class="input-group" style="flex: 1;">
            <label class="input-label">天气</label>
            <div class="flex gap-sm">
              ${weatherOptions.map(w => `
                <button class="btn btn-sm ${existing?.weather === w.value ? 'btn-primary' : 'btn-secondary'}"
                  onclick="ModuleDiary.selectWeather('${w.value}')" data-weather="${w.value}">
                  ${w.icon}
                </button>
              `).join('')}
            </div>
          </div>
        </div>
        <div class="input-group mt-md">
          <label class="input-label">日记内容</label>
          <textarea class="input textarea" id="diaryContent" placeholder="今天发生了什么有趣的事情？"
            style="min-height: 200px;">${existing ? this.escapeHtml(existing.content) : ''}</textarea>
        </div>
        <input type="hidden" id="diaryDate" value="${date}">
        <input type="hidden" id="diaryMood" value="${existing?.mood || 'normal'}">
        <input type="hidden" id="diaryWeather" value="${existing?.weather || 'sunny'}">
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="ModuleDiary.save()">保存</button>
      </div>
    `;
    openModal(content);
  },

  // 打开查看模态框
  openViewModal(dateStr) {
    const item = ModuleData.diary.getByDate(dateStr);
    if (!item) {
      this.openAddModal(dateStr);
      return;
    }

    const mood = moodOptions.find(m => m.value === item.mood) || moodOptions[2];
    const weather = weatherOptions.find(w => w.value === item.weather) || weatherOptions[0];

    const content = `
      <div class="modal-header">
        <h3 class="modal-title">${item.date} 的日记</h3>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <div class="diary-view-actions">
          <button class="btn btn-sm btn-secondary" data-action="copy" data-date="${item.date}">📋 复制</button>
          <button class="btn btn-sm btn-secondary" data-action="export-pdf" data-date="${item.date}">📄 导出PDF</button>
          <button class="btn btn-sm btn-secondary" data-action="print" data-date="${item.date}">🖨️ 打印</button>
          <button class="btn btn-sm btn-primary" onclick="closeModal(); ModuleDiary.openAddModal('${item.date}')">✏️ 编辑</button>
          <button class="btn btn-sm btn-danger" onclick="ModuleDiary.delete('${item.id}'); closeModal();">🗑️ 删除</button>
        </div>
        <div class="flex gap-sm mb-md" style="flex-wrap: wrap;">
          <span class="tag tag-${item.mood}">${mood.icon} ${mood.label}</span>
          <span class="tag tag-${item.weather}">${weather.icon} ${weather.label}</span>
        </div>
        <div class="diary-view-content" id="diaryViewContent" data-content="${this.escapeHtml(item.content)}" data-mood="${item.mood}" data-weather="${item.weather}" style="white-space: pre-wrap; line-height: 1.8; max-height: 50vh; overflow-y: auto;">${this.escapeHtml(item.content)}</div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">关闭</button>
      </div>
    `;

    // 绑定按钮事件
    setTimeout(() => {
      document.querySelectorAll('.diary-view-actions button[data-action]').forEach(btn => {
        btn.addEventListener('click', handleDiaryViewAction);
      });
    }, 0);
    openModal(content);
  },

  // 选择心情
  selectMood(mood) {
    document.getElementById('diaryMood').value = mood;
    document.querySelectorAll('[data-mood]').forEach(btn => {
      btn.classList.toggle('btn-primary', btn.dataset.mood === mood);
      btn.classList.toggle('btn-secondary', btn.dataset.mood !== mood);
    });
  },

  // 选择天气
  selectWeather(weather) {
    document.getElementById('diaryWeather').value = weather;
    document.querySelectorAll('[data-weather]').forEach(btn => {
      btn.classList.toggle('btn-primary', btn.dataset.weather === weather);
      btn.classList.toggle('btn-secondary', btn.dataset.weather !== weather);
    });
  },

  // ���存日记
  save() {
    const date = document.getElementById('diaryDate').value;
    const content = document.getElementById('diaryContent').value.trim();
    const mood = document.getElementById('diaryMood').value;
    const weather = document.getElementById('diaryWeather').value;

    if (!content) {
      showMessage('请输入日记内容', 'error');
      return;
    }

    ModuleData.diary.add(date, content, mood, weather);
    closeModal();
    showMessage('日记已保存', 'success');
    this.reload();
  },

  // 删除日记
  delete(id) {
    if (confirm('确定要删除这篇日记吗？')) {
      ModuleData.diary.delete(id);
      showMessage('日记已删除', 'success');
      this.reload();
    }
  },

  // 刷新列表
  reload() {
    const mainContent = document.getElementById('mainContent');
    if (mainContent) {
      this.render(mainContent);
    }
  },

  // 获取数量统计
  getCount() {
    return ModuleData.diary.get().length;
  },

  // HTML转义
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  // 截断文本
  truncate(text, length) {
    if (!text) return '';
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
  }
};

// 全局函数
window.ModuleDiary = ModuleDiary;