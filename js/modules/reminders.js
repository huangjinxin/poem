/**
 * 提醒事项模块
 * 设置日期和时间提醒，支持重复和标记完成
 */

const ModuleReminders = {
  // 当前筛选状态
  filter: 'all',

  // 渲染页面
  render(container) {
    const list = this.getFilteredList();
    const stats = this.getStats();

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">提醒事项</h2>
          <p class="page-subtitle">设置提醒，不会忘记重要的事情</p>
        </div>
        <button class="btn btn-primary" onclick="ModuleReminders.openAddModal()">
          <span>+</span> 添加
        </button>
      </div>

      <div class="stats-grid" style="grid-template-columns: repeat(4, 1fr);">
        <div class="stat-card">
          <div class="stat-value">${stats.total}</div>
          <div class="stat-label">总提醒数</div>
        </div>
        <div class="stat-card">
          <div class="stat-value text-danger">${stats.overdue}</div>
          <div class="stat-label">已过期</div>
        </div>
        <div class="stat-card">
          <div class="stat-value text-warning">${stats.today}</div>
          <div class="stat-label">今日待办</div>
        </div>
        <div class="stat-card">
          <div class="stat-value text-success">${stats.completed}</div>
          <div class="stat-label">已完成</div>
        </div>
      </div>

      <div class="flex gap-md mb-lg">
        <button class="btn btn-sm ${this.filter === 'all' ? 'btn-primary' : 'btn-secondary'}" onclick="ModuleReminders.setFilter('all')">全部</button>
        <button class="btn btn-sm ${this.filter === 'active' ? 'btn-primary' : 'btn-secondary'}" onclick="ModuleReminders.setFilter('active')">待完成</button>
        <button class="btn btn-sm ${this.filter === 'completed' ? 'btn-primary' : 'btn-secondary'}" onclick="ModuleReminders.setFilter('completed')">已完成</button>
        <button class="btn btn-sm ${this.filter === 'overdue' ? 'btn-primary' : 'btn-secondary'}" onclick="ModuleReminders.setFilter('overdue')">已过期</button>
      </div>

      <div class="list" id="remindersList">
        ${list.length === 0 ? this.renderEmpty() : this.renderList(list)}
      </div>

      <div class="chart-container mt-lg">
        <h3 class="chart-title">完成率统计</h3>
        ${this.renderCompletionChart()}
      </div>
    `;
  },

  // 渲染空状态
  renderEmpty() {
    return `
      <div class="empty-state">
        <div class="empty-icon">⏰</div>
        <div class="empty-title">还没有提醒</div>
        <div class="empty-text">点击右上角的"添加"按钮，设置你的第一个提醒</div>
      </div>
    `;
  },

  // 渲染列表
  renderList(list) {
    // 按提醒时间排序
    const sorted = [...list].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

    return sorted.map(item => {
      const isOverdue = !item.completed && DataStore.isExpired(item.dueDate);
      const isToday = item.dueDate.startsWith(DataStore.getToday());

      return `
        <div class="list-item" style="${isOverdue ? 'border-left: 3px solid var(--accent-red);' : isToday ? 'border-left: 3px solid var(--accent-orange);' : ''}">
          <input type="checkbox" class="checkbox-input" ${item.completed ? 'checked' : ''}
            onchange="ModuleReminders.toggleComplete('${item.id}')">
          <div class="list-item-content">
            <div class="list-item-title ${item.completed ? 'text-secondary' : ''}" style="${isOverdue && !item.completed ? 'color: var(--accent-red);' : ''}">
              ${this.escapeHtml(item.title)}
              ${item.repeat !== 'none' ? `<span class="tag tag-purple">${item.repeat === 'daily' ? '每天' : '每周'}</span>` : ''}
            </div>
            <div class="list-item-meta">
              ${DataStore.formatDate(item.dueDate, 'datetime')}
              ${isOverdue && !item.completed ? '<span class="text-danger">已过期</span>' : ''}
              ${isToday && !item.completed ? '<span class="text-warning">今天</span>' : ''}
            </div>
            ${item.description ? `<div class="text-sm text-secondary mt-xs">${this.escapeHtml(item.description)}</div>` : ''}
          </div>
          <div class="list-item-actions">
            <button class="btn btn-icon btn-secondary" onclick="ModuleReminders.openEditModal('${item.id}')" title="编辑">✏️</button>
            <button class="btn btn-icon btn-danger" onclick="ModuleReminders.delete('${item.id}')" title="删除">🗑️</button>
          </div>
        </div>
      `;
    }).join('');
  },

  // 渲染完成率图表
  renderCompletionChart() {
    const stats = this.getStats();
    const total = stats.total;
    const completed = stats.completed;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    return `
      <div class="flex items-center gap-lg">
        <div class="donut-chart">
          <svg width="120" height="120" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="50" fill="none" stroke="var(--divider)" stroke-width="12"/>
            <circle cx="60" cy="60" r="50" fill="none" stroke="var(--accent-green)" stroke-width="12"
              stroke-dasharray="${percentage * 3.14} ${314 - percentage * 3.14}" stroke-linecap="round"/>
          </svg>
          <text>${percentage}%</text>
        </div>
        <div>
          <div class="flex items-center gap-md mb-sm">
            <span class="legend-color" style="background: var(--divider);"></span>
            <span>未完成: ${total - completed}</span>
          </div>
          <div class="flex items-center gap-md">
            <span class="legend-color" style="background: var(--accent-green);"></span>
            <span>已完成: ${completed}</span>
          </div>
        </div>
      </div>
    `;
  },

  // 获取筛选后的列表
  getFilteredList() {
    const all = ModuleData.reminders.get();
    switch (this.filter) {
      case 'active':
        return all.filter(i => !i.completed);
      case 'completed':
        return all.filter(i => i.completed);
      case 'overdue':
        return all.filter(i => !i.completed && DataStore.isExpired(i.dueDate));
      default:
        return all;
    }
  },

  // 获取统计数据
  getStats() {
    const all = ModuleData.reminders.get();
    return {
      total: all.length,
      completed: all.filter(i => i.completed).length,
      overdue: all.filter(i => !i.completed && DataStore.isExpired(i.dueDate)).length,
      today: all.filter(i => {
        const today = DataStore.getToday();
        return !i.completed && i.dueDate.startsWith(today);
      }).length
    };
  },

  // 设置筛选
  setFilter(filter) {
    this.filter = filter;
    this.reload();
  },

  // 打开添加模态框
  openAddModal() {
    const now = new Date();
    const defaultDate = DataStore.formatDate(now, 'date');
    const defaultTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes() + 5).padStart(2, '0')}`;

    const content = `
      <div class="modal-header">
        <h3 class="modal-title">添加提醒</h3>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <div class="input-group">
          <label class="input-label">标题</label>
          <input type="text" class="input" id="reminderTitle" placeholder="输入提醒标题">
        </div>
        <div class="input-group">
          <label class="input-label">描述（可选）</label>
          <textarea class="input textarea" id="reminderDescription" placeholder="输入提醒描述..."></textarea>
        </div>
        <div class="flex gap-md">
          <div class="input-group" style="flex: 1;">
            <label class="input-label">日期</label>
            <input type="date" class="input" id="reminderDate" value="${defaultDate}">
          </div>
          <div class="input-group" style="flex: 1;">
            <label class="input-label">时间</label>
            <input type="time" class="input" id="reminderTime" value="${defaultTime}">
          </div>
        </div>
        <div class="input-group">
          <label class="input-label">重复</label>
          <select class="input select" id="reminderRepeat">
            <option value="none">不重复</option>
            <option value="daily">每天</option>
            <option value="weekly">每周</option>
          </select>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="ModuleReminders.add()">保存</button>
      </div>
    `;
    openModal(content);
  },

  // 打开编辑模态框
  openEditModal(id) {
    const item = ModuleData.reminders.get().find(i => i.id === id);
    if (!item) return;

    const dateObj = new Date(item.dueDate);
    const date = DataStore.formatDate(dateObj, 'date');
    const time = DataStore.formatDate(dateObj, 'time');

    const content = `
      <div class="modal-header">
        <h3 class="modal-title">编辑提醒</h3>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <div class="input-group">
          <label class="input-label">标题</label>
          <input type="text" class="input" id="reminderTitle" value="${this.escapeHtml(item.title)}">
        </div>
        <div class="input-group">
          <label class="input-label">描述（可选）</label>
          <textarea class="input textarea" id="reminderDescription">${this.escapeHtml(item.description)}</textarea>
        </div>
        <div class="flex gap-md">
          <div class="input-group" style="flex: 1;">
            <label class="input-label">日期</label>
            <input type="date" class="input" id="reminderDate" value="${date}">
          </div>
          <div class="input-group" style="flex: 1;">
            <label class="input-label">时间</label>
            <input type="time" class="input" id="reminderTime" value="${time}">
          </div>
        </div>
        <div class="input-group">
          <label class="input-label">重复</label>
          <select class="input select" id="reminderRepeat">
            <option value="none" ${item.repeat === 'none' ? 'selected' : ''}>不重复</option>
            <option value="daily" ${item.repeat === 'daily' ? 'selected' : ''}>每天</option>
            <option value="weekly" ${item.repeat === 'weekly' ? 'selected' : ''}>每周</option>
          </select>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="ModuleReminders.update('${item.id}')">保存</button>
      </div>
    `;
    openModal(content);
  },

  // 添加提醒
  add() {
    const title = document.getElementById('reminderTitle').value.trim();
    const description = document.getElementById('reminderDescription').value.trim();
    const date = document.getElementById('reminderDate').value;
    const time = document.getElementById('reminderTime').value;
    const repeat = document.getElementById('reminderRepeat').value;

    if (!title) {
      showMessage('请输入提醒标题', 'error');
      return;
    }

    const dueDate = `${date}T${time}:00`;
    ModuleData.reminders.add(title, description, dueDate, repeat);
    closeModal();
    showMessage('提醒已添加', 'success');
    this.reload();
  },

  // 更新提醒
  update(id) {
    const title = document.getElementById('reminderTitle').value.trim();
    const description = document.getElementById('reminderDescription').value.trim();
    const date = document.getElementById('reminderDate').value;
    const time = document.getElementById('reminderTime').value;
    const repeat = document.getElementById('reminderRepeat').value;

    if (!title) {
      showMessage('请输入提醒标题', 'error');
      return;
    }

    const dueDate = `${date}T${time}:00`;
    ModuleData.reminders.update(id, { title, description, dueDate, repeat });
    closeModal();
    showMessage('提醒已更新', 'success');
    this.reload();
  },

  // 切换完成状态
  toggleComplete(id) {
    ModuleData.reminders.toggleComplete(id);
    this.reload();
  },

  // 删除提醒
  delete(id) {
    if (confirm('确定要删除这个提醒吗？')) {
      ModuleData.reminders.delete(id);
      showMessage('提醒已删除', 'success');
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

  // 获取活跃提醒数量
  getActiveCount() {
    return ModuleData.reminders.getActive().length;
  },

  // 获取今日提醒
  getTodayItems() {
    return ModuleData.reminders.getToday();
  },

  // HTML转义
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
};

// 全局函数
window.ModuleReminders = ModuleReminders;