/**
 * 备忘录模块
 * 快速记录临时想法
 */

const ModuleMemo = {
  // 渲染页面
  render(container) {
    const list = ModuleData.memo.get();

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">备忘录</h2>
          <p class="page-subtitle">快速记录你的想法</p>
        </div>
        <button class="btn btn-primary" onclick="ModuleMemo.openAddModal()">
          <span>+</span> 添加
        </button>
      </div>

      <div class="stats-grid" style="grid-template-columns: repeat(2, 1fr);">
        <div class="stat-card">
          <div class="stat-value">${list.length}</div>
          <div class="stat-label">总备忘录数</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${list.filter(i => i.isPinned).length}</div>
          <div class="stat-label">置顶备忘录</div>
        </div>
      </div>

      <div class="list" id="memoList">
        ${list.length === 0 ? this.renderEmpty() : this.renderList(list)}
      </div>
    `;
  },

  // 渲染空状态
  renderEmpty() {
    return `
      <div class="empty-state">
        <div class="empty-icon">📝</div>
        <div class="empty-title">还没有备忘录</div>
        <div class="empty-text">点击右上角的"添加"按钮，记录你的第一个想法</div>
      </div>
    `;
  },

  // 渲染列表
  renderList(list) {
    // 置顶项排在前面
    const sorted = [...list].sort((a, b) => b.isPinned - a.isPinned);

    return sorted.map(item => `
      <div class="list-item" data-id="${item.id}">
        <span class="list-item-icon">${item.isPinned ? '📌' : '📝'}</span>
        <div class="list-item-content">
          <div class="list-item-title">${this.escapeHtml(item.content)}</div>
          <div class="list-item-meta">${DataStore.getRelativeTime(item.createdAt)}</div>
        </div>
        <div class="list-item-actions">
          <button class="btn btn-icon btn-secondary" onclick="ModuleMemo.togglePinned('${item.id}')" title="${item.isPinned ? '取消置顶' : '置顶'}">
            ${item.isPinned ? '📍' : '📌'}
          </button>
          <button class="btn btn-icon btn-danger" onclick="ModuleMemo.delete('${item.id}')" title="删除">
            🗑️
          </button>
        </div>
      </div>
    `).join('');
  },

  // 打开添加模态框
  openAddModal() {
    const content = `
      <div class="modal-header">
        <h3 class="modal-title">添加备忘录</h3>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <div class="input-group">
          <label class="input-label">内容</label>
          <textarea class="input textarea" id="memoContent" placeholder="记录你的想法..."></textarea>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="ModuleMemo.add()">保存</button>
      </div>
    `;
    openModal(content);
  },

  // 添加备忘录
  add() {
    const content = document.getElementById('memoContent').value.trim();
    if (!content) {
      showMessage('请输入内容', 'error');
      return;
    }

    ModuleData.memo.add(content);
    closeModal();
    showMessage('备忘录已添加', 'success');
    this.reload();
  },

  // 删除备忘录
  delete(id) {
    if (confirm('确定要删除这条备忘录吗？')) {
      ModuleData.memo.delete(id);
      showMessage('备忘录已删除', 'success');
      this.reload();
    }
  },

  // 切换置顶状态
  togglePinned(id) {
    ModuleData.memo.togglePinned(id);
    this.reload();
  },

  // 刷新列表
  reload() {
    const list = document.getElementById('memoList');
    if (list) {
      const items = ModuleData.memo.get();
      list.innerHTML = items.length === 0 ? this.renderEmpty() : this.renderList(items);
    }
  },

  // 获取数量统计
  getCount() {
    return ModuleData.memo.get().length;
  },

  // HTML转义
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
};

// 全局函数
window.ModuleMemo = ModuleMemo;