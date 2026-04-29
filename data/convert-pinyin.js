/**
 * 将 pinyin-pro 的 dict1-pinyin.ts 转换为我们的 duoyinzi.json 格式
 */

const fs = require('fs');
const path = require('path');

// 读取 pinyin-pro 数据
const dictPath = path.join(__dirname, 'dict1-pinyin.ts');
const dictContent = fs.readFileSync(dictPath, 'utf-8');

// 解析数据
const data = {};
const lines = dictContent.split('\n');

lines.forEach(line => {
  // 匹配格式： '字': '拼音1 拼音2',
  const match = line.match(/^\s*'(\S)':\s*'([^']+)',\s*$/);
  if (match) {
    const char = match[1];
    const pinyins = match[2].split(' ').filter(p => p);
    data[char] = pinyins;
  }
});

// 只保留多音字
const duoyinziData = {};
for (const [char, pinyins] of Object.entries(data)) {
  if (pinyins.length > 1) {
    duoyinziData[char] = {
      default: pinyins[0],
      readings: pinyins.map(p => ({
        pinyin: p,
        syllable: '', // 暂时不需要
        examples: [] // 暂不添加组词
      }))
    };
  }
}

// 输出结果
console.log(`找到 ${Object.keys(duoyinziData).length} 个多音字`);

// 显示部分多音字
const keys = Object.keys(duoyinziData).slice(0, 20);
keys.forEach(k => {
  console.log(`${k}: ${duoyinziData[k].readings.map(r => r.pinyin).join(', ')}`);
});

// 保存
const result = {
  description: "古诗文多音字数据库 - 基于 pinyin-pro 字典自动生成",
  version: "2.0.0",
  source: "https://github.com/zh-lx/pinyin-pro",
  data: duoyinziData
};

fs.writeFileSync(
  path.join(__dirname, 'duoyinzi-full.json'),
  JSON.stringify(result, null, 2)
);

console.log('已保存到 duoyinzi-full.json');