/**
 * 记事本模块
 * 长文本笔记记录，支持分类和搜索
 */

const ModuleNotes = {
  // 当前搜索关键词
  searchKeyword: '',

  // 渲染页面
  render(container) {
    const list = this.searchKeyword
      ? ModuleData.notes.search(this.searchKeyword)
      : ModuleData.notes.get();
    const categories = ModuleData.notes.getCategories();

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">记事本</h2>
          <p class="page-subtitle">记录你的学习笔记</p>
        </div>
        <button class="btn btn-primary" onclick="ModuleNotes.openAddModal()">
          <span>+</span> 添加
        </button>
      </div>

      <div class="flex gap-md mb-lg">
        <div class="search-input" style="flex: 1; max-width: 400px;">
          <input type="text" class="input" placeholder="搜索笔记..."
            value="${this.escapeHtml(this.searchKeyword)}"
            oninput="ModuleNotes.search(this.value)">
        </div>
        <select class="input select" style="width: auto;" onchange="ModuleNotes.filterByCategory(this.value)">
          <option value="">全部分类</option>
          ${categories.map(cat => `<option value="${this.escapeHtml(cat)}">${this.escapeHtml(cat)}</option>`).join('')}
        </select>
      </div>

      <div class="stats-grid" style="grid-template-columns: repeat(3, 1fr);">
        <div class="stat-card">
          <div class="stat-value">${list.length}</div>
          <div class="stat-label">笔记总数</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${categories.length}</div>
          <div class="stat-label">分类数量</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${(list.reduce((sum, n) => sum + n.content.length, 0) / 1000).toFixed(1)}k</div>
          <div class="stat-label">字数统计</div>
        </div>
      </div>

      <div class="list" id="notesList">
        ${list.length === 0 ? this.renderEmpty() : this.renderGrid(list)}
      </div>
    `;
  },

  // 渲染空状态
  renderEmpty() {
    return `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-icon">📒</div>
        <div class="empty-title">还没有笔记</div>
        <div class="empty-text">点击右上角的"添加"按钮，记录你的第一条笔记</div>
      </div>
    `;
  },

  // 渲染卡片网格
  renderGrid(list) {
    return list.map(item => `
      <div class="card" style="cursor: pointer;" onclick="ModuleNotes.openViewModal('${item.id}')">
        <div class="card-header">
          <h3 class="card-title">${this.escapeHtml(item.title)}</h3>
          <span class="tag tag-blue">${this.escapeHtml(item.category)}</span>
        </div>
        <div class="card-content">
          <p>${this.escapeHtml(this.truncate(item.content, 100))}</p>
        </div>
        <div class="flex justify-between items-center mt-md">
          <span class="text-sm text-secondary">${DataStore.getRelativeTime(item.updatedAt)}</span>
          <div class="flex gap-sm">
            <button class="btn btn-sm btn-secondary" onclick="event.stopPropagation(); ModuleNotes.openEditModal('${item.id}')">编辑</button>
            <button class="btn btn-sm btn-danger" onclick="event.stopPropagation(); ModuleNotes.delete('${item.id}')">删除</button>
          </div>
        </div>
      </div>
    `).join('');
  },

  // 渲染查看模态框
  openViewModal(id) {
    const item = ModuleData.notes.get().find(n => n.id === id);
    if (!item) return;

    const content = `
      <div class="modal-header">
        <h3 class="modal-title">${this.escapeHtml(item.title)}</h3>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <div class="flex gap-sm mb-md">
          <span class="tag tag-blue">${this.escapeHtml(item.category)}</span>
          <span class="text-sm text-secondary">${DataStore.formatDate(item.updatedAt)}</span>
        </div>
        <div style="white-space: pre-wrap; line-height: 1.8;">${this.escapeHtml(item.content)}</div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">关闭</button>
        <button class="btn btn-primary" onclick="closeModal(); ModuleNotes.openEditModal('${item.id}')">编辑</button>
      </div>
    `;
    openModal(content);
  },

  // 打开添加模态框
  openAddModal() {
    const categories = ModuleData.notes.getCategories();

    const content = `
      <div class="modal-header">
        <h3 class="modal-title">添加笔记</h3>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <div class="input-group">
          <label class="input-label">标题</label>
          <input type="text" class="input" id="noteTitle" placeholder="输入笔记标题">
        </div>
        <div class="input-group">
          <label class="input-label">分类</label>
          <input type="text" class="input" id="noteCategory" placeholder="输入分类名称" list="categories">
          <datalist id="categories">
            ${categories.map(cat => `<option value="${this.escapeHtml(cat)}">`).join('')}
          </datalist>
        </div>
        <div class="input-group">
          <label class="input-label">内容</label>
          <textarea class="input textarea" id="noteContent" placeholder="输入笔记内容..." style="min-height: 200px;"></textarea>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="ModuleNotes.add()">保存</button>
      </div>
    `;
    openModal(content);
  },

  // 打开编辑模态框
  openEditModal(id) {
    const item = ModuleData.notes.get().find(n => n.id === id);
    if (!item) return;
    const categories = ModuleData.notes.getCategories();

    const content = `
      <div class="modal-header">
        <h3 class="modal-title">编辑笔记</h3>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <div class="input-group">
          <label class="input-label">标题</label>
          <input type="text" class="input" id="noteTitle" value="${this.escapeHtml(item.title)}">
        </div>
        <div class="input-group">
          <label class="input-label">分类</label>
          <input type="text" class="input" id="noteCategory" value="${this.escapeHtml(item.category)}" list="categories">
          <datalist id="categories">
            ${categories.map(cat => `<option value="${this.escapeHtml(cat)}">`).join('')}
          </datalist>
        </div>
        <div class="input-group">
          <label class="input-label">内容</label>
          <textarea class="input textarea" id="noteContent" style="min-height: 200px;">${this.escapeHtml(item.content)}</textarea>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="ModuleNotes.update('${item.id}')">保存</button>
      </div>
    `;
    openModal(content);
  },

  // 添加笔记
  add() {
    const title = document.getElementById('noteTitle').value.trim();
    const content = document.getElementById('noteContent').value.trim();
    const category = document.getElementById('noteCategory').value.trim() || '默认';

    if (!title || !content) {
      showMessage('请输入标题和内容', 'error');
      return;
    }

    ModuleData.notes.add(title, content, category);
    closeModal();
    showMessage('笔记已添加', 'success');
    this.reload();
  },

  // 更新笔记
  update(id) {
    const title = document.getElementById('noteTitle').value.trim();
    const content = document.getElementById('noteContent').value.trim();
    const category = document.getElementById('noteCategory').value.trim() || '默认';

    if (!title || !content) {
      showMessage('请输入标题和内容', 'error');
      return;
    }

    ModuleData.notes.update(id, { title, content, category });
    closeModal();
    showMessage('笔记已更新', 'success');
    this.reload();
  },

  // 删除笔记
  delete(id) {
    if (confirm('确定要删除这条笔记吗？')) {
      ModuleData.notes.delete(id);
      showMessage('笔记已删除', 'success');
      this.reload();
    }
  },

  // 搜索
  search(keyword) {
    this.searchKeyword = keyword;
    this.reload();
  },

  // 按分类筛选
  filterByCategory(category) {
    const list = ModuleData.notes.get();
    const filtered = category ? list.filter(n => n.category === category) : list;
    const listEl = document.getElementById('notesList');
    if (listEl) {
      listEl.innerHTML = filtered.length === 0 ? this.renderEmpty() : this.renderGrid(filtered);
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
    return ModuleData.notes.get().length;
  },

  // HTML转义
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  // 截断文本
  truncate(text, length) {
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
  }
};

// 全局函数
window.ModuleNotes = ModuleNotes;