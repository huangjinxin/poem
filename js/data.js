/**
 * 数据存储模块
 * 使用后端API存储 + localStorage备份 + 导出导入功能
 * AI友好，注释清晰
 */

// API基础URL
const API_BASE = '';

// 后端同步状态
let syncStatus = {
  synced: false,      // 是否已同步
  pending: false,     // 是否有待同步数据
  lastSync: null      // 上次同步时间
};

// 内存数据存储
const DataStore = {
  // 存储的数据
  data: {
    memo: [],
    notes: [],
    reminders: [],
    homework: [],
    diary: []
  },

  // 初始化：从服务器加载数据
  async init() {
    // 尝试从服务器获取数据
    await this.loadFromServer();

    // 如果服务器没有数据，从localStorage恢复
    if (this.isEmpty()) {
      this.loadFromLocalStorage();
    }

    // 如果本地也没有数据，加载预设数据
    if (this.isEmpty()) {
      this.loadSampleData();
    }

    // 保存到服务器（同步）
    this.saveToServer();

    // 监听页面关闭，自动保存
    window.addEventListener('beforeunload', () => {
      this.saveToServer(true);
    });
  },

  // 检查数据是否为空
  isEmpty() {
    return this.data.memo.length === 0 &&
           this.data.notes.length === 0 &&
           this.data.reminders.length === 0 &&
           this.data.homework.length === 0 &&
           this.data.diary.length === 0;
  },

  // 从服务器加载数据
  async loadFromServer() {
    try {
      const response = await fetch('/api/data');
      const result = await response.json();
      if (result.success && result.data) {
        this.data = result.data;
        this.saveToLocalStorage(); // 备份到localStorage
        console.log('从服务器加载数据成功');
        syncStatus.synced = true;
        syncStatus.lastSync = new Date().toISOString();
      }
    } catch (e) {
      console.log('服务器不可用，使用本地数据');
      this.loadFromLocalStorage();
    }
  },

  // 保存到服务器
  async saveToServer(silent = false) {
    try {
      const response = await fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.data)
      });
      const result = await response.json();
      if (result.success) {
        this.saveToLocalStorage(); // 同时备份到localStorage
        if (!silent) showMessage('数据已同步到服务器', 'success');
        syncStatus.synced = true;
        syncStatus.lastSync = new Date().toISOString();
        return true;
      }
    } catch (e) {
      console.log('保存到服务器失败，将保留在本地');
      // 仍然保存到localStorage
      this.saveToLocalStorage();
      if (!silent) showMessage('数据已保存到本地', 'info');
    }
    return false;
  },

  // 从localStorage加载数据
  loadFromLocalStorage() {
    try {
      const modules = ['memo', 'notes', 'reminders', 'homework', 'diary'];
      modules.forEach(module => {
        const stored = localStorage.getItem('mydata_' + module);
        if (stored) {
          this.data[module] = JSON.parse(stored);
        }
      });
    } catch (e) {
      console.error('从localStorage加载失败:', e);
    }
  },

  // 保存到localStorage
  saveToLocalStorage() {
    try {
      const modules = ['memo', 'notes', 'reminders', 'homework', 'diary'];
      modules.forEach(module => {
        localStorage.setItem('mydata_' + module, JSON.stringify(this.data[module]));
      });
    } catch (e) {
      console.error('保存到localStorage失败:', e);
    }
  },

  // 设置模块数据后自动同步
  set(module, data) {
    this.data[module] = data;
    this.saveToLocalStorage();
    // 自动同步到服务器
    this.saveToServer(true);
  },

  // 加载预设数据（来自JSON文件）
  loadSampleData() {
    console.log('加载预设数据...');

    // 备忘录数据
    this.data.memo = [
      { id: 'memo001', content: '今天要记住带数学作业本', createdAt: '2026-04-16T08:30:00Z', isPinned: true },
      { id: 'memo002', content: '明天有美术课，记得带彩笔', createdAt: '2026-04-16T09:15:00Z', isPinned: false },
      { id: 'memo003', content: '下周五要交阅读笔记', createdAt: '2026-04-15T14:20:00Z', isPinned: false }
    ];

    // 记事本数据
    this.data.notes = [
      { id: 'notes001', title: '英语单词记忆技巧', content: '1. 联想记忆法 - 把单词联想成熟悉的事物\n2. 图像记忆法 - 用图画帮助记忆\n3. 重复背诵 - 每天复习前一天的内容', category: '学习方法', createdAt: '2026-04-10T10:00:00Z', updatedAt: '2026-04-10T10:00:00Z' },
      { id: 'notes002', title: '数学公式总结', content: '平方差公式：(a+b)(a-b)=a²-b²\n完全平方：(a+b)²=a²+2ab+b²\n和平方：a²+b²+2ab=(a+b)²', category: '数学', createdAt: '2026-04-12T15:30:00Z', updatedAt: '2026-04-12T15:30:00Z' },
      { id: 'notes003', title: '我的兴趣爱好', content: '1. 画画 - 最喜欢画动漫人物\n2. 踢足球 - 每周六和爸爸踢\n3. 编程 - 正在学习制作网页', category: '生活', createdAt: '2026-04-14T18:00:00Z', updatedAt: '2026-04-14T18:00:00Z' }
    ];

    // 提醒事项数据
    const today = new Date().toISOString().split('T')[0];
    this.data.reminders = [
      { id: 'reminder001', title: '起床闹钟', description: '早上7点起床', dueDate: `${today}T07:00:00`, repeat: 'daily', completed: false, createdAt: '2026-04-01T20:00:00Z' },
      { id: 'reminder002', title: '看电视时间', description: '只能看半小时', dueDate: `${today}T18:30:00`, repeat: 'none', completed: true, createdAt: '2026-04-15T10:00:00Z' },
      { id: 'reminder003', title: '睡觉时间', description: '晚上9点上床睡觉', dueDate: `${today}T21:00:00`, repeat: 'daily', completed: false, createdAt: '2026-04-01T20:00:00Z' }
    ];

    // 作业记录数据
    this.data.homework = [
      { id: 'hw001', subject: '数学', title: '练习册第15页', description: 'P15全部题目', dueDate: today, priority: 'high', completed: false, createdAt: '2026-04-16T08:00:00Z' },
      { id: 'hw002', subject: '语文', title: '生字抄写', description: '第20课的生字每个写3遍', dueDate: today, priority: 'medium', completed: false, createdAt: '2026-04-16T09:00:00Z' },
      { id: 'hw003', subject: '英语', title: '背单词', description: 'Unit 3的10个单词', dueDate: '2026-04-18', priority: 'low', completed: false, createdAt: '2026-04-15T14:00:00Z' },
      { id: 'hw004', subject: '科学', title: '观察日记', description: '观察家里植物的生长', dueDate: '2026-04-20', priority: 'low', completed: true, createdAt: '2026-04-10T10:00:00Z' }
    ];

    // 日记数据
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    this.data.diary = [
      { id: 'diary001', date: yesterdayStr, content: '今天体育课我们跑步了，我跑了第一名！太开心了！老师说我跑得很快，推荐我参加下周的比赛。我要好好练习！', mood: 'happy', weather: 'sunny', tags: ['运动', '开心', '比赛'], createdAt: '2026-04-16T21:00:00Z' },
      { id: 'diary002', date: '2026-04-15', content: '今天数学考试了，希望能考100分！昨天复习了很久，应该没问题。英语课上老师表扬我发音标准，好开心！', mood: 'good', weather: 'cloudy', tags: ['考试', '学习'], createdAt: '2026-04-15T21:00:00Z' },
      { id: 'diary003', date: '2026-04-14', content: '今天是难过的一天，因为和好朋友吵架了。但是回家后妈妈给我做了好吃的蛋糕，心情好多了。', mood: 'normal', weather: 'rainy', tags: ['难过', '好朋友'], createdAt: '2026-04-14T21:00:00Z' }
    ];

    // 保存到localStorage
    this.saveToLocalStorage();
    console.log('预设数据加载完成！');
  },

  // 获取模块数据
  get(module) {
    return this.data[module] || [];
  },

  // 保存模块数据
  set(module, data) {
    this.data[module] = data;
    this.saveToLocalStorage();
  },

  // 生成唯一ID
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  },

  // 格式化日期
  formatDate(date, format = 'full') {
    if (!date) return '';
    const d = new Date(date);
    if (isNaN(d.getTime())) return date;

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hour = String(d.getHours()).padStart(2, '0');
    const minute = String(d.getMinutes()).padStart(2, '0');

    if (format === 'date') return `${year}-${month}-${day}`;
    if (format === 'time') return `${hour}:${minute}`;
    if (format === 'datetime') return `${year}-${month}-${day} ${hour}:${minute}`;
    return `${year}年${month}月${day}日`;
  },

  // 获取相对时间描述
  getRelativeTime(date) {
    if (!date) return '';
    const now = new Date();
    const target = new Date(date);
    const diff = now - target;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 7) return this.formatDate(date);
    if (days > 0) return `${days}天前`;
    if (hours > 0) return `${hours}小时前`;
    if (minutes > 0) return `${minutes}分钟前`;
    return '刚刚';
  },

  // 检查数据是否过期
  isExpired(date) {
    if (!date) return false;
    return new Date(date) < new Date();
  },

  // 获取今天的日期字符串
  getToday() {
    return this.formatDate(new Date(), 'date');
  },

  // 导出为JSON文件
  exportToJson(module) {
    const data = this.data[module];
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `${module}.json`;
    a.click();

    URL.revokeObjectURL(url);
    showMessage(`${module} 数据已导出`, 'success');
  },

  // 导出所有数据
  exportAll() {
    const json = JSON.stringify(this.data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `myhome-data-${this.getToday()}.json`;
    a.click();

    URL.revokeObjectURL(url);
    showMessage('所有数据已导出', 'success');
  },

  // 从JSON文件导入
  importFromJson(module, jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (Array.isArray(data)) {
        this.data[module] = data;
        this.saveToLocalStorage();
        showMessage(`${module} 数据已导入`, 'success');
        return true;
      }
    } catch (e) {
      console.error('导入失败:', e);
    }
    return false;
  },

  // 从JSON文件导入所有数据
  importAllFromJson(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (data && typeof data === 'object') {
        const modules = ['memo', 'notes', 'reminders', 'homework', 'diary'];
        modules.forEach(module => {
          if (Array.isArray(data[module])) {
            this.data[module] = data[module];
          }
        });
        this.saveToLocalStorage();
        showMessage('所有数据已导入', 'success');
        return true;
      }
    } catch (e) {
      console.error('导入失败:', e);
      showMessage('导入失败，请检查文件格式', 'error');
    }
    return false;
  },

  // 保存数据到JSON文件（下载）
  saveToJsonFile() {
    const json = JSON.stringify(this.data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `myhome-backup-${this.getToday()}.json`;
    a.click();

    URL.revokeObjectURL(url);
    showMessage('数据已保存到JSON文件', 'success');
  },

  // 读取JSON文件并导入
  async loadFromJsonFile() {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json';
      input.onchange = async (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
            const result = this.importAllFromJson(event.target.result);
            resolve(result);
          };
          reader.readAsText(file);
        } else {
          resolve(false);
        }
      };
      input.click();
    });
  }
};

// 初始化数据存储（异步）
DataStore.init().then(() => {
  console.log('数据存储初始化完成');
  // 触发一个自定义事件让其他模块知道数据已加载
  window.dispatchEvent(new Event('dataLoaded'));
});

// 所有模块的数据操作
const ModuleData = {
  // 备忘录数据
  memo: {
    get: () => DataStore.get('memo'),
    add(content) {
      const list = DataStore.get('memo');
      const item = {
        id: DataStore.generateId(),
        content: content,
        createdAt: new Date().toISOString(),
        isPinned: false
      };
      list.unshift(item);
      DataStore.set('memo', list);
      return item;
    },
    delete(id) {
      const list = DataStore.get('memo').filter(item => item.id !== id);
      DataStore.set('memo', list);
    },
    togglePinned(id) {
      const list = DataStore.get('memo');
      const item = list.find(i => i.id === id);
      if (item) {
        item.isPinned = !item.isPinned;
        DataStore.set('memo', list);
      }
    },
    update(id, data) {
      const list = DataStore.get('memo');
      const item = list.find(i => i.id === id);
      if (item) {
        Object.assign(item, data);
        DataStore.set('memo', list);
      }
    }
  },

  // 记事本数据
  notes: {
    get: () => DataStore.get('notes'),
    add(title, content, category = '默认') {
      const list = DataStore.get('notes');
      const item = {
        id: DataStore.generateId(),
        title: title,
        content: content,
        category: category,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      list.unshift(item);
      DataStore.set('notes', list);
      return item;
    },
    update(id, data) {
      const list = DataStore.get('notes');
      const item = list.find(i => i.id === id);
      if (item) {
        Object.assign(item, data, { updatedAt: new Date().toISOString() });
        DataStore.set('notes', list);
      }
    },
    delete(id) {
      const list = DataStore.get('notes').filter(item => item.id !== id);
      DataStore.set('notes', list);
    },
    search(keyword) {
      const list = DataStore.get('notes');
      if (!keyword) return list;
      const kw = keyword.toLowerCase();
      return list.filter(item =>
        item.title.toLowerCase().includes(kw) ||
        item.content.toLowerCase().includes(kw) ||
        item.category.toLowerCase().includes(kw)
      );
    },
    getCategories() {
      const list = DataStore.get('notes');
      const categories = [...new Set(list.map(item => item.category))];
      return categories.length ? categories : ['默认'];
    }
  },

  // 提醒事项数据
  reminders: {
    get: () => DataStore.get('reminders'),
    add(title, description, dueDate, repeat = 'none') {
      const list = DataStore.get('reminders');
      const item = {
        id: DataStore.generateId(),
        title: title,
        description: description,
        dueDate: dueDate,
        repeat: repeat,
        completed: false,
        createdAt: new Date().toISOString()
      };
      list.push(item);
      DataStore.set('reminders', list);
      return item;
    },
    update(id, data) {
      const list = DataStore.get('reminders');
      const item = list.find(i => i.id === id);
      if (item) {
        Object.assign(item, data);
        DataStore.set('reminders', list);
      }
    },
    toggleComplete(id) {
      const list = DataStore.get('reminders');
      const item = list.find(i => i.id === id);
      if (item) {
        item.completed = !item.completed;
        DataStore.set('reminders', list);
      }
    },
    delete(id) {
      const list = DataStore.get('reminders').filter(item => item.id !== id);
      DataStore.set('reminders', list);
    },
    getActive() {
      return DataStore.get('reminders').filter(item => !item.completed);
    },
    getCompleted() {
      return DataStore.get('reminders').filter(item => item.completed);
    },
    getOverdue() {
      return DataStore.get('reminders').filter(item =>
        !item.completed && DataStore.isExpired(item.dueDate)
      );
    },
    getToday() {
      const today = DataStore.getToday();
      return DataStore.get('reminders').filter(item =>
        !item.completed && item.dueDate && item.dueDate.startsWith(today)
      );
    }
  },

  // 作业记录数据
  homework: {
    get: () => DataStore.get('homework'),
    add(subject, title, description, dueDate, priority = 'medium') {
      const list = DataStore.get('homework');
      const item = {
        id: DataStore.generateId(),
        subject: subject,
        title: title,
        description: description,
        dueDate: dueDate,
        priority: priority,
        completed: false,
        createdAt: new Date().toISOString()
      };
      list.push(item);
      DataStore.set('homework', list);
      return item;
    },
    update(id, data) {
      const list = DataStore.get('homework');
      const item = list.find(i => i.id === id);
      if (item) {
        Object.assign(item, data);
        DataStore.set('homework', list);
      }
    },
    toggleComplete(id) {
      const list = DataStore.get('homework');
      const item = list.find(i => i.id === id);
      if (item) {
        item.completed = !item.completed;
        DataStore.set('homework', list);
      }
    },
    delete(id) {
      const list = DataStore.get('homework').filter(item => item.id !== id);
      DataStore.set('homework', list);
    },
    getBySubject(subject) {
      const list = DataStore.get('homework');
      if (!subject || subject === '全部') return list;
      return list.filter(item => item.subject === subject);
    },
    getSubjects() {
      const list = DataStore.get('homework');
      const subjects = [...new Set(list.map(item => item.subject))];
      return subjects.length ? subjects : ['语文', '数学', '英语', '其他'];
    }
  },

  // 日记数据
  diary: {
    get: () => DataStore.get('diary'),
    add(date, content, mood = 'normal', weather = 'sunny', tags = []) {
      const list = DataStore.get('diary');
      const existing = list.find(item => item.date === date);

      if (existing) {
        existing.content = content;
        existing.mood = mood;
        existing.weather = weather;
        existing.tags = tags;
        existing.updatedAt = new Date().toISOString();
        DataStore.set('diary', list);
        return existing;
      }

      const item = {
        id: DataStore.generateId(),
        date: date,
        content: content,
        mood: mood,
        weather: weather,
        tags: tags,
        createdAt: new Date().toISOString()
      };
      list.push(item);
      DataStore.set('diary', list);
      return item;
    },
    delete(id) {
      const list = DataStore.get('diary').filter(item => item.id !== id);
      DataStore.set('diary', list);
    },
    getByDate(date) {
      return DataStore.get('diary').find(item => item.date === date);
    },
    getByMonth(year, month) {
      const prefix = `${year}-${String(month).padStart(2, '0')}`;
      return DataStore.get('diary').filter(item => item.date && item.date.startsWith(prefix));
    },
    getDiaryDates() {
      const list = DataStore.get('diary');
      return list.map(item => item.date);
    }
  }
};

// 全局导出函数
window.DataStore = DataStore;
window.ModuleData = ModuleData;