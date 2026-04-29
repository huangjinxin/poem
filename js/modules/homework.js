/**
 * 作业记录模块
 * 记录各科目作业，支持优先级和筛选
 */

// 科目颜色映射
const subjectColors = {
  '数学': 'math',
  '语文': 'chinese',
  '英语': 'english',
  '科学': 'science',
  '其他': 'other'
};

const ModuleHomework = {
  // 当前筛选状态
  filter: {
    subject: ''
  },

  // 渲染页面
  render(container) {
    const all = ModuleData.homework.get();
    const subjects = ModuleData.homework.getSubjects();
    const list = this.getFilteredList();
    const stats = this.getStats();

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">作业记录</h2>
          <p class="page-subtitle">记录每天的作业，不会忘记</p>
        </div>
        <button class="btn btn-primary" onclick="ModuleHomework.openAddModal()">
          <span>+</span> 添加
        </button>
      </div>

      <div class="stats-grid" style="grid-template-columns: repeat(4, 1fr);">
        <div class="stat-card">
          <div class="stat-value">${stats.total}</div>
          <div class="stat-label">总作业数</div>
        </div>
        <div class="stat-card">
          <div class="stat-value text-danger">${stats.pending}</div>
          <div class="stat-label">待完成</div>
        </div>
        <div class="stat-card">
          <div class="stat-value text-warning">${stats.overdue}</div>
          <div class="stat-label">已过期</div>
        </div>
        <div class="stat-card">
          <div class="stat-value text-success">${stats.completed}</div>
          <div class="stat-label">已完成</div>
        </div>
      </div>

      <div class="flex gap-md mb-lg">
        <select class="input select" style="width: auto;" onchange="ModuleHomework.filterBySubject(this.value)">
          <option value="">全部科目</option>
          ${subjects.map(sub => `<option value="${sub}">${sub}</option>`).join('')}
        </select>
      </div>

      <div class="list" id="homeworkList">
        ${list.length === 0 ? this.renderEmpty() : this.renderList(list)}
      </div>

      <div class="chart-container mt-lg">
        <h3 class="chart-title">各科目作业统计</h3>
        ${this.renderSubjectChart()}
      </div>
    `;
  },

  // 渲染空状态
  renderEmpty() {
    return `
      <div class="empty-state">
        <div class="empty-icon">📚</div>
        <div class="empty-title">还没有作业</div>
        <div class="empty-text">点击右上角的"添加"按钮，记录你的第一个作业</div>
      </div>
    `;
  },

  // 渲染列表
  renderList(list) {
    // 按截止日期排序，过期的排前面
    const sorted = [...list].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    });

    return sorted.map(item => {
      const isOverdue = !item.completed && item.dueDate < DataStore.getToday();
      const color = subjectColors[item.subject] || 'other';

      return `
        <div class="list-item" style="${isOverdue ? 'border-left: 3px solid var(--accent-red);' : ''}">
          <span class="tag tag-subject tag-${color}">${item.subject}</span>
          <div class="list-item-content">
            <div class="list-item-title ${item.completed ? 'text-secondary' : ''}">
              ${this.escapeHtml(item.title)}
              <span class="tag tag-${item.priority}">${item.priority === 'high' ? '高' : item.priority === 'medium' ? '中' : '低'}</span>
            </div>
            <div class="list-item-meta">
              截止: ${item.dueDate}
              ${isOverdue ? '<span class="text-danger">已过期</span>' : ''}
            </div>
            ${item.description ? `<div class="text-sm text-secondary mt-xs">${this.escapeHtml(item.description)}</div>` : ''}
          </div>
          <div class="list-item-actions">
            ${item.completed
              ? `<button class="btn btn-sm btn-secondary" onclick="ModuleHomework.toggleComplete('${item.id}')">未完成</button>`
              : `<button class="btn btn-sm btn-success" onclick="ModuleHomework.toggleComplete('${item.id}')">完成</button>`
            }
            <button class="btn btn-icon btn-danger" onclick="ModuleHomework.delete('${item.id}')" title="删除">🗑️</button>
          </div>
        </div>
      `;
    }).join('');
  },

  // 渲染科目统计图表
  renderSubjectChart() {
    const subjects = ModuleData.homework.getSubjects();
    const all = ModuleData.homework.get();
    const maxCount = Math.max(...subjects.map(s => all.filter(i => i.subject === s).length), 1);

    return `
      <div class="bar-chart">
        ${subjects.map(sub => {
          const count = all.filter(i => i.subject === sub).length;
          const height = maxCount > 0 ? (count / maxCount) * 100 : 0;
          const color = subjectColors[sub] || 'other';
          return `
            <div class="bar-item">
              <div class="bar" style="height: ${height}%; background: var(--accent-${color === 'math' ? 'red' : color === 'chinese' ? 'green' : color === 'english' ? 'blue' : color === 'science' ? 'purple' : 'gray'});"></div>
              <div class="bar-value">${count}</div>
              <div class="bar-label">${sub}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  },

  // 获取筛选后的列表
  getFilteredList() {
    const all = ModuleData.homework.get();
    if (this.filter.subject) {
      return all.filter(i => i.subject === this.filter.subject);
    }
    return all;
  },

  // 获取统计数据
  getStats() {
    const all = ModuleData.homework.get();
    const today = DataStore.getToday();
    return {
      total: all.length,
      pending: all.filter(i => !i.completed).length,
      completed: all.filter(i => i.completed).length,
      overdue: all.filter(i => !i.completed && i.dueDate < today).length
    };
  },

  // 按科目筛选
  filterBySubject(subject) {
    this.filter.subject = subject;
    this.reload();
  },

  // 打开添加模态框
  openAddModal() {
    const subjects = ModuleData.homework.getSubjects();
    const now = new Date();
    const defaultDate = DataStore.formatDate(now, 'date');

    const content = `
      <div class="modal-header">
        <h3 class="modal-title">添加作业</h3>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <div class="input-group">
          <label class="input-label">科目</label>
          <input type="text" class="input" id="homeworkSubject" placeholder="输入科目名称" list="subjects">
          <datalist id="subjects">
            ${subjects.map(sub => `<option value="${sub}">`).join('')}
          </datalist>
        </div>
        <div class="input-group">
          <label class="input-label">作业标题</label>
          <input type="text" class="input" id="homeworkTitle" placeholder="输入作业标题">
        </div>
        <div class="input-group">
          <label class="input-label">详细描述（可选）</label>
          <textarea class="input textarea" id="homeworkDescription" placeholder="输入作业描述..."></textarea>
        </div>
        <div class="flex gap-md">
          <div class="input-group" style="flex: 1;">
            <label class="input-label">截止日期</label>
            <input type="date" class="input" id="homeworkDueDate" value="${defaultDate}">
          </div>
          <div class="input-group" style="flex: 1;">
            <label class="input-label">优先级</label>
            <select class="input select" id="homeworkPriority">
              <option value="medium">中等</option>
              <option value="high">高</option>
              <option value="low">低</option>
            </select>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="ModuleHomework.add()">保存</button>
      </div>
    `;
    openModal(content);
  },

  // 添加作业
  add() {
    const subject = document.getElementById('homeworkSubject').value.trim();
    const title = document.getElementById('homeworkTitle').value.trim();
    const description = document.getElementById('homeworkDescription').value.trim();
    const dueDate = document.getElementById('homeworkDueDate').value;
    const priority = document.getElementById('homeworkPriority').value;

    if (!subject || !title) {
      showMessage('请输入科目和作业标题', 'error');
      return;
    }

    ModuleData.homework.add(subject, title, description, dueDate, priority);
    closeModal();
    showMessage('作业已添加', 'success');
    this.reload();
  },

  // 切换完成状态
  toggleComplete(id) {
    ModuleData.homework.toggleComplete(id);
    this.reload();
  },

  // 删除作业
  delete(id) {
    if (confirm('确定要删除这个作业吗？')) {
      ModuleData.homework.delete(id);
      showMessage('作业已删除', 'success');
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

  // 获取待完成作业数量
  getPendingCount() {
    return ModuleData.homework.get().filter(i => !i.completed).length;
  },

  // 获取待完成作业列表
  getPendingItems() {
    return ModuleData.homework.get().filter(i => !i.completed);
  },

  // HTML转义
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
};

// 全局函数
window.ModuleHomework = ModuleHomework;