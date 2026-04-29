/**
 * 大黄的小窝 - 后端服务器
 * 提供数据存储API和拼音数据库API
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 7788;
const DATA_FILE = path.join(__dirname, 'data.json');
const PINYIN_FILE = path.join(__dirname, 'data', 'duoyinzi.txt');

// =============================================
// 加载拼音数据库
// =============================================

// 加载多音字数据
function loadPinyinData() {
  const data = {
    chars: {},      // char -> pinyins (空格分隔)
    duoyinzis: new Set()  // 多音字集合
  };

  try {
    if (fs.existsSync(PINYIN_FILE)) {
      const lines = fs.readFileSync(PINYIN_FILE, 'utf-8').split('\n');
      lines.forEach(line => {
        line = line.trim();
        if (!line || line.startsWith('#')) return;

        const colonIndex = line.indexOf(':');
        if (colonIndex > 0) {
          const char = line.substring(0, colonIndex).trim();
          const pinyins = line.substring(colonIndex + 1).trim().split(/\s+/).filter(p => p);

          if (char && pinyins.length > 0) {
            data.chars[char] = pinyins.join(' ');
            if (pinyins.length > 1) {
              data.duoyinzis.add(char);
            }
          }
        }
      });
    }
  } catch (e) {
    console.error('加载拼音数据失败:', e);
  }

  return data;
}

const pinyinData = loadPinyinData();
console.log(`📚 已加载 ${Object.keys(pinyinData.chars).length} 个汉字拼音, ${pinyinData.duoyinzis.size} 个多音字`);

// =============================================
// 拼音数据库API
// =============================================

/**
 * 获取单字拼音
 * GET /api/pinyin/:char
 */
function getPinyin(char) {
  const pinyins = pinyinData.chars[char];
  return pinyins ? pinyins.split(' ') : [];
}

function isDuoyinzi(char) {
  return pinyinData.duoyinzis.has(char);
}

function getDefaultPinyin(char) {
  const pinyins = getPinyin(char);
  return pinyins.length > 0 ? pinyins[0] : null;
}

/**
 * 生成HTML标记
 */
function genWordHTML(char) {
  const pinyins = getPinyin(char);
  const isMulti = pinyins.length > 1;
  const defaultPinyin = pinyins[0] || '';

  if (isMulti) {
    const duoyinAttr = pinyins.slice(0, 3).map(p => `${p}()`).join('|');
    return `<span class="word-container" data-char="${char}" data-duoyin="${duoyinAttr}">
  <span class="pinyin">${defaultPinyin}</span>
  <span class="hanzi duoyinzi">${char}</span>
</span>`;
  }

  return `<span class="word-container" data-char="${char}">
  <span class="pinyin">${defaultPinyin}</span>
  <span class="hanzi">${char}</span>
</span>`;
}

/**
 * 处理诗句
 */
function processPoem(text) {
  return text.split('').map(char => {
    if (/[，。、！？；：""''（）【】《》\s]/.test(char)) {
      return `<span class="punctuation">${char}</span>`;
    }
    return genWordHTML(char);
  }).join('');
}

// =============================================
// Express 路由
// =============================================

// 中间件
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(express.static(__dirname));

// 根路径
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// =============================================
// 拼音数据库API
// =============================================

// 获取单字拼音
app.get('/api/pinyin/:char', (req, res) => {
  const char = req.params.char;
  const pinyins = getPinyin(char);

  res.json({
    char,
    pinyins,
    isDuoyinzi: isDuoyinzi(char),
    defaultPinyin: getDefaultPinyin(char)
  });
});

// 获取所有多音字列表
app.get('/api/duoyinzi', (req, res) => {
  const duoyinzis = Array.from(pinyinData.duoyinzis).map(char => ({
    char,
    pinyins: getPinyin(char).split(' ')
  }));

  res.json({
    count: duoyinzis.length,
    data: duoyinzis
  });
});

// 检查文本中的多音字
app.get('/api/check/:text', (req, res) => {
  const text = decodeURIComponent(req.params.text || '');
  const duoyinzis = text.split('').filter(char => isDuoyinzi(char));

  res.json({
    text,
    duoyinzis: duoyinzis.map(char => ({
      char,
      pinyins: getPinyin(char).split(' ')
    })),
    count: duoyinzis.length
  });
});

// 处理诗句生成HTML
app.post('/api/poem', (req, res) => {
  const { text, lines } = req.body;

  if (!text) {
    return res.json({ success: false, message: '缺少 text 参数' });
  }

  const chars = text.split('').filter(c => c.trim()).map(char => ({
    char,
    pinyins: getPinyin(char),
    isDuoyinzi: isDuoyinzi(char),
    defaultPinyin: getDefaultPinyin(char)
  }));

  res.json({
    success: true,
    original: text,
    html: processPoem(text),
    chars,
    duoyinzis: chars.filter(c => c.isDuoyinzi)
  });
});

// 批量处理多行诗句
app.post('/api/poem/lines', (req, res) => {
  const { lines } = req.body;

  if (!Array.isArray(lines)) {
    return res.json({ success: false, message: 'lines 必须是数组' });
  }

  const result = lines.map(line => ({
    original: line,
    html: processPoem(line),
    duoyinzis: line.split('')
      .filter(c => isDuoyinzi(c))
      .map(c => ({ char: c, pinyins: getPinyin(c).split(' ') }))
  }));

  res.json({
    success: true,
    lines: result
  });
});

// =============================================
// 数据存储API（原有功能）
// =============================================

function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const content = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(content);
    }
  } catch (e) {
    console.error('加载数据失败:', e);
  }
  return { memo: [], notes: [], reminders: [], homework: [], diary: [] };
}

function saveData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (e) {
    console.error('保存数据失败:', e);
    return false;
  }
}

app.get('/api/data', (req, res) => {
  const data = loadData();
  res.json({ success: true, data });
});

app.post('/api/data', (req, res) => {
  const newData = req.body;
  if (!newData || typeof newData !== 'object') {
    return res.json({ success: false, message: '无效数据' });
  }

  const currentData = loadData();
  const mergedData = {
    memo: newData.memo || currentData.memo || [],
    notes: newData.notes || currentData.notes || [],
    reminders: newData.reminders || currentData.reminders || [],
    homework: newData.homework || currentData.homework || [],
    diary: newData.diary || currentData.diary || []
  };

  if (saveData(mergedData)) {
    res.json({ success: true, message: '数据已保存' });
  } else {
    res.json({ success: false, message: '保存失败' });
  }
});

app.get('/api/data/:module', (req, res) => {
  const { module } = req.params;
  const validModules = ['memo', 'notes', 'reminders', 'homework', 'diary'];

  if (!validModules.includes(module)) {
    return res.json({ success: false, message: '无效模块' });
  }

  const data = loadData();
  res.json({ success: true, data: data[module] || [] });
});

app.post('/api/data/:module', (req, res) => {
  const { module } = req.params;
  const moduleData = req.body;
  const validModules = ['memo', 'notes', 'reminders', 'homework', 'diary'];

  if (!validModules.includes(module)) {
    return res.json({ success: false, message: '无效模块' });
  }

  if (!Array.isArray(moduleData)) {
    return res.json({ success: false, message: '数据必须是数组' });
  }

  const data = loadData();
  data[module] = moduleData;

  if (saveData(data)) {
    res.json({ success: true, message: `${module} 数据已保存` });
  } else {
    res.json({ success: false, message: '保存失败' });
  }
});

// =============================================
// 启动服务器
// =============================================

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════╗
║                                           ║
║   🌟 大黄的小窝服务器已启动               ║
║                                           ║
║   访问地址:                               ║
║   http://localhost:${PORT}/index.html     ║
║                                           ║
╠═══════════════════════════════════════════╣
║                                           ║
║   📚 拼音数据库API:                       ║
║   GET  /api/pinyin/:char  - 获取单字拼音   ║
║   GET  /api/duoyinzi      - 获取多音字列表 ║
║   GET  /api/check/:text  - 检查多音字   ║
║   POST /api/poem          - 处理诗句     ║
║   POST /api/poem/lines    - 处理多行诗   ║
║                                           ║
║   💾 数据存储API:                         ║
║   GET  /api/data          - 获取所有数据  ║
║   POST /api/data          - 保存所有数据  ║
║   GET  /api/data/:module - 获取模块数据  ║
║   POST /api/data/:module - 保存模块数据  ║
║                                           ║
╚═══════════════════════════════════════════╝
  `);
});