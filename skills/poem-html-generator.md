---
icon: 📜
tags:
  - HTML
  - 古诗文
  - 语文学习
  - 朗读
  - 点读
description: 根据古诗文题目和内容，自动生成语文课本风格的HTML单文件页面，支持朗读、点读、选字、多音字解析等交互功能
---

# 古诗文HTML生成技能

> Copyright © 2024 大黄设计制作

## 功能说明

根据用户提供的古诗文题目和正文，自动生成语文课本风格的HTML单文件页面。

### 功能列表

| 按钮/交互 | 功能说明 |
| --------- | -------- |
| 朗读 | 有选中文字时朗读选中内容，无选中时朗读正文（不含译文） |
| 停止 | 停止当前朗读 |
| 点读 | 逐字朗读模式，逐字跟读学习 |
| 清空 | 清空所有选中状态 |
| 多音字解析 | 点击红色的多音字时，顶部状态栏会显示该字的所有发音和组词示例 |

### 点读功能详解

**功能描述：** 逐字跟读学习模式

**工作流程：**

1. 用户点击选中一个文字
2. 点击"点读"按钮
3. 系统朗读当前选中的文字
4. 朗读完成后，自动取消选中当前文字
5. 自动选中下一个文字（按书写顺序）
6. 用户再次点击"点读"，重复上述过程

**使用场景：** 学生可以逐字跟读，适合学习生字发音

---

## 使用方式

```
用户：把《静夜思》做成html
用户：制作一个古诗文html，内容是...
用户：帮我生成一个古诗页面
```

AI收到后，询问或直接获取：

1. 诗词标题
2. 作者/朝代
3. 正文内容（每句一行）
4. 译文（可选）

---

## 内容编写规则

### 1. 标题区

每个字都需要独立包装在 `word-container` 中，并标注拼音。

```html
<div class="title">
  <span class="word-container" data-char="静">
    <span class="pinyin">jìng</span>
    <span class="hanzi">静</span>
  </span>
  <span class="word-container" data-char="夜">
    <span class="pinyin">yè</span>
    <span class="hanzi">夜</span>
  </span>
  <span class="word-container" data-char="思">
    <span class="pinyin">sī</span>
    <span class="hanzi">思</span>
  </span>
</div>
<div class="author">
  <span class="word-container" data-char="唐">
    <span class="pinyin">táng</span>
    <span class="hanzi">唐</span>
  </span>
  <span class="word-container" data-char="李">
    <span class="pinyin">lǐ</span>
    <span class="hanzi">李</span>
  </span>
  <span class="word-container" data-char="白">
    <span class="pinyin">bái</span>
    <span class="hanzi">白</span>
  </span>
</div>
```

### 2. 正文区

- 每句一行 `<div class="poem-line">`
- 每字独立span：`data-char="字"`, `pinyin`, `hanzi`
- 标点符号用 `<span class="punctuation">，</span>`
- **多音字标记**：在 `hanzi` 上加 `class="duoyinzi"`，并且**必须在对应的 `word-container` 上添加 `data-duoyin` 属性**

```html
<div class="poem-line">
  <span class="word-container" data-char="床">
    <span class="pinyin">chuáng</span>
    <span class="hanzi">床</span>
  </span>
  <span class="word-container" data-char="前">
    <span class="pinyin">qián</span>
    <span class="hanzi">前</span>
  </span>
  <span class="word-container" data-char="明">
    <span class="pinyin">míng</span>
    <span class="hanzi">明</span>
  </span>
  <span class="word-container" data-char="月">
    <span class="pinyin">yuè</span>
    <span class="hanzi">月</span>
  </span>
  <span class="punctuation">，</span>
</div>
```

### 3. 译文区

**重要：译文同样需要拼音！**

- 每个字同样独立span
- 译文内容放在 `yiwen-content` 内
- 每个字格式：`<span class="word-container" data-char="床"><span class="pinyin">chuáng</span><span class="hanzi">床</span></span>`

```html
<div class="yiwen-content" id="yiwenContent" style="display:none">
  <div class="yiwen-toolbar">
    <button class="btn-small" onclick="selectAllYiwen(event)">全选</button>
  </div>
  <span class="word-container" data-char="床">
    <span class="pinyin">chuáng</span>
    <span class="hanzi">床</span>
  </span>
  <span class="word-container" data-char="前">
    <span class="pinyin">qián</span>
    <span class="hanzi">前</span>
  </span>
  <span class="punctuation">，</span>
</div>
```

### 4. 多音字标记

> **⚠️ 重要：每次生成HTML前，必须按以下流程检查所有字！**

#### 4.1 多音字识别流程

**数据库位置：** `data/duoyinzi.txt`（纯文本格式）或通过API查询

**格式说明：**
```
字: 拼音1 拼音2 拼音3
```
- 多音字：多个拼音用空格分隔
- 单音字：只有一个拼音

**查询方式：**

**方式A：直接查文件（推荐）**
```
石: shí dàn    ← 多音字（2个读音）
山: shān        ← 单音字（1个读音）
```

**方式B：通过API查询**
```
GET /api/pinyin/:char     → 返回拼音列表和是否多音字
GET /api/check/:text      → 检查文本中所有多音字
```

**《石灰吟》逐字检查：**

| 字 | 数据库查询结果 | 是否多音字 | 标记? |
|----|----------------|-----------|-------|
| 石 | `shí dàn` | ✅ 2个读音 | ❗ 红色 |
| 灰 | `huī` | ❌ 1个读音 | 正常 |
| 吟 | `yín` | ❌ 1个读音 | 正常 |
| 千 | `qiān` | ❌ 1个读音 | 正常 |
| 锤 | `chuí` | ❌ 1个读音 | 正常 |
| 万 | `wàn mò` | ✅ 2个读音 | ❗ 红色 |
| 凿 | `záo zuò` | ✅ 2个读音 | ❗ 红色 |
| 出 | `chū` | ❌ 1个读音 | 正常 |
| 深 | `shēn` | ❌ 1个读音 | 正常 |
| 山 | `shān` | ❌ 1个读音 | 正常 |
| 烈 | `liè` | ❌ 1个读音 | 正常 |
| 火 | `huǒ` | ❌ 1个读音 | 正常 |
| 焚 | `fén` | ❌ 1个读音 | 正常 |
| 烧 | `shāo` | ❌ 1个读音 | 正常 |
| 若 | `ruò rě` | ✅ 2个读音 | ❗ 红色 |
| 等 | `děng dēng` | ✅ 2个读音 | ❗ 红色 |
| 闲 | `xián` | ❌ 1个读音 | 正常 |
| 粉 | `fěn` | ❌ 1个读音 | 正常 |
| 骨 | `gǔ gū` | ✅ 2个读音 | ❗ 红色 |
| 碎 | `suì` | ❌ 1个读音 | 正常 |
| 身 | `shēn` | ❌ 1个读音 | 正常 |
| 浑 | `hún gǔn` | ✅ 2个读音 | ❗ 红色 |
| 不 | `bù fǒu` | ✅ 2个读音 | ❗ 红色 |
| 怕 | `pà` | ❌ 1个读音 | 正常 |
| 要 | `yào yāo` | ✅ 2个读音 | ❗ 红色 |
| 留 | `liú` | ❌ 1个读音 | 正常 |
| 清 | `qīng` | ❌ 1个读音 | 正常 |
| 白 | `bái` | ❌ 1个读音 | 正常 |
| 在 | `zài` | ❌ 1个读音 | 正常 |
| 人 | `rén` | ❌ 1个读音 | 正常 |
| 间 | `jiān jiàn` | ✅ 2个读音 | ❗ 红色 |

#### 4.2 标记示例

**数据库位置：** `data/duoyinzi.json`

**《石灰吟》多音字检查：**

| 字 | 数据库有? | readings数量 | 标记? |
|----|-----------|-------------|-------|
| 石 | ✅ 有 | 2 (shí/dàn) | ❗ 红色 |
| 灰 | ❌ 无 | - | 正常 |
| 吟 | ❌ 无 | - | 正常 |
| 千 | ❌ 无 | - | 正常 |
| 锤 | ❌ 无 | - | 正常 |
| 万 | ✅ 有 | 2 (wàn/wán) | ❗ 红色 |
| 凿 | ✅ 有 | 2 (záo/zuò) | ❗ 红色 |
| 出 | ❌ 无 | - | 正常 |
| 深 | ✅ 有 | 1 | 正常 |
| 山 | ❌ 无 | - | 正常 |
| 烈 | ❌ 无 | - | 正常 |
| 火 | ❌ 无 | - | 正常 |
| 焚 | ❌ 无 | - | 正常 |
| 烧 | ❌ 无 | - | 正常 |
| 若 | ❌ 无 | - | 正常 |
| 等 | ✅ 有 | 2 | ❗ 红色 |
| 闲 | ❌ 无 | - | 正常 |
| 粉 | ❌ 无 | - | 正常 |
| 骨 | ✅ 有 | 2 | ❗ 红色 |
| 碎 | ❌ 无 | - | 正常 |
| 身 | ✅ 有 | 1 | 正常 |
| 浑 | ✅ 有 | 2 (hún/gǔn) | ❗ 红色 |
| 不 | ✅ 有 | 2 (bù/fǒu) | ❗ 红色 |
| 怕 | ❌ 无 | - | 正常 |
| 要 | ✅ 有 | 2 (yào/yāo) | ❗ 红色 |
| 留 | ❌ 无 | - | 正常 |
| 清 | ✅ 有 | 1 | 正常 |
| 白 | ✅ 有 | 1 | 正常 |
| 在 | ✅ 有 | 1 | 正常 |
| 人 | ✅ 有 | 1 | 正常 |
| 间 | ✅ 有 | 2 (jiān/jiàn) | ❗ 红色 |

#### 4.2 HTML标记格式

```html
<!-- 多音字标记格式：拼音之间用|分隔，括号内可放组词示例 -->
<span class="word-container" data-char="石" data-duoyin="shí()|dàn()">
  <span class="pinyin">shí</span>
  <span class="hanzi duoyinzi">石</span>
</span>

<span class="word-container" data-char="要" data-duoyin="yào()|yāo()">
  <span class="pinyin">yào</span>
  <span class="hanzi duoyinzi">要</span>
</span>

<!-- 单音字正常格式 -->
<span class="word-container" data-char="山">
  <span class="pinyin">shān</span>
  <span class="hanzi">山</span>
</span>
```

**重要：只要数据库中该字有多个读音，就必须标记为红色！**

#### 4.3 API调用示例

**使用本地API处理诗句（推荐）：**
```bash
POST /api/poem
Content-Type: application/json

{
  "text": "千锤万凿出深山"
}
```

**返回结果：**
```json
{
  "success": true,
  "html": "...",
  "duoyinzis": [
    { "char": "万", "pinyins": ["wàn", "mò"] },
    { "char": "凿", "pinyins": ["záo", "zuò"] }
  ]
}
```
  
  return entry.readings.map(r => {
    const examples = entry.default === r.pinyin 
      ? r.examples.slice(0, 2)  // 默认读音取前2个组词
      : r.examples.slice(0, 2);    // 其他读音也取前2个
    return `${r.pinyin}(${examples.join(',')})`;
  }).join(' | ');
}
```

**生成HTML示例（以"间"字为例）：**

```html
<!-- "人间"的"间"在数据库中有2个读音(jiān/jiàn)，直接标记 -->
<span class="word-container" data-char="间" data-duoyin="jiān(中间,人间) | jiàn(间隔,间接)">
  <span class="pinyin">jiān</span>
  <span class="hanzi duoyinzi">间</span>
</span>
```

**步骤3：生成HTML示例**

以《石灰吟》为例：
- "千锤万凿出深山" - "凿"在数据库中有多音字
- "粉骨碎身浑不怕" - "浑"在数据库中有多音字

自动生成：
```html
<span class="word-container" data-char="凿" data-duoyin="záo(凿开,开凿) | zuò(做凿)">
  <span class="pinyin">záo</span>
  <span class="hanzi duoyinzi">凿</span>
</span>

<span class="word-container" data-char="浑" data-duoyin="hún(浑身,浑浊) | gǔn(浑珠子)">
  <span class="pinyin">hún</span>
  <span class="hanzi duoyinzi">浑</span>
</span>
```

---

## 完整HTML模板

使用下方的完整模板，填充内容后即可生成可用的HTML文件。

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1.0, user-scalable=no, maximum-scale=1.0"
    />
    <title>诗词标题 - 作者</title>
    <style>
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
        -webkit-tap-highlight-color: transparent;
      }
      body {
        min-height: 100vh;
        min-width: 320px;
        background: linear-gradient(135deg, #f5f0e6 0%, #e8dcc8 50%, #d4c4a8 100%);
        font-family: 'KaiTi', '楷体', 'STKaiti', 'SimSun', serif;
        padding: 20px;
        -webkit-user-select: none;
        user-select: none;
      }
      .controls {
        position: sticky;
        top: 0;
        z-index: 100;
        display: flex;
        justify-content: center;
        gap: 15px;
        padding: 15px;
        background: rgba(255, 255, 255, 0.98);
        border-radius: 12px;
        margin-bottom: 20px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
      }
      .btn {
        padding: 14px 28px;
        font-size: 17px;
        font-family: inherit;
        border: 2px solid #2c5aa0;
        background: #fff;
        color: #2c5aa0;
        border-radius: 10px;
        cursor: pointer;
        transition: all 0.2s;
        min-width: 90px;
        font-weight: bold;
      }
      .btn:hover {
        background: #2c5aa0;
        color: #fff;
      }
      .btn:active {
        transform: scale(0.95);
      }
      .btn.reading {
        background: #e74c3c;
        border-color: #e74c3c;
        color: #fff;
        animation: pulse 1s infinite;
      }
      @keyframes pulse {
        0%,
        100% {
          transform: scale(1);
        }
        50% {
          transform: scale(1.05);
        }
      }
      .selection-info {
        position: sticky;
        top: 90px;
        z-index: 90;
        text-align: center;
        color: #555;
        font-size: 15px;
        margin-bottom: 15px;
        padding: 12px;
        background: rgba(255, 255, 255, 0.98);
        border-radius: 10px;
        min-height: 45px;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      }
      .duoyinzi-info {
        position: sticky;
        top: 150px;
        z-index: 90;
        text-align: center;
        color: #e74c3c;
        font-size: 16px;
        margin-bottom: 15px;
        padding: 12px;
        background: rgba(253, 237, 236, 0.98);
        border-radius: 10px;
        border: 2px dashed #e74c3c;
        font-weight: bold;
        font-family: 'Microsoft YaHei', sans-serif;
        box-shadow: 0 4px 10px rgba(231, 76, 60, 0.1);
      }
      .selection-count {
        background: #e74c3c;
        color: #fff;
        padding: 2px 10px;
        border-radius: 12px;
        margin-left: 8px;
        font-size: 14px;
      }
      .content {
        max-width: 900px;
        margin: 0 auto;
        background: #fff;
        border-radius: 15px;
        padding: 40px 30px;
        box-shadow: 0 8px 40px rgba(0, 0, 0, 0.12);
      }
      .title-area {
        text-align: center;
        margin-bottom: 40px;
        padding-bottom: 25px;
        border-bottom: 3px solid #d4af37;
      }
      .title {
        font-size: 38px;
        color: #222;
        margin-bottom: 12px;
        letter-spacing: 6px;
      }
      .author {
        font-size: 19px;
        color: #666;
      }
      .poem-section {
        margin: 35px 0;
        padding: 25px 0;
      }
      .poem-line {
        display: flex;
        justify-content: center;
        align-items: flex-end;
        flex-wrap: wrap;
        margin-bottom: 22px;
        line-height: 2.2;
      }
      .word-container {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        margin: 0 4px;
        padding: 6px 4px;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.15s ease;
        min-width: 36px;
      }
      .word-container:hover {
        background: rgba(212, 175, 55, 0.15);
      }
      .word-container.selected {
        background: #e74c3c !important;
        color: #fff !important;
        box-shadow: 0 4px 12px rgba(231, 76, 60, 0.5);
        transform: scale(1.1);
        z-index: 10;
      }
      .word-container.selected .hanzi {
        color: #fff !important;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
      }
      .word-container.selected .pinyin {
        color: rgba(255, 255, 255, 0.9) !important;
      }
      .pinyin {
        font-size: 13px;
        color: #d4af37;
        height: 20px;
        line-height: 20px;
        font-family: 'Microsoft YaHei', Arial, sans-serif;
      }
      .hanzi {
        font-size: 30px;
        color: #333;
        line-height: 1.4;
        font-weight: 500;
      }
      .duoyinzi {
        color: #e74c3c;
        font-weight: bold;
      }
      .punctuation {
        font-size: 28px;
        color: #555;
        line-height: 1;
        margin: 0 4px;
        padding-bottom: 12px;
      }
      .yiwen-section {
        margin-top: 45px;
        padding-top: 25px;
        border-top: 2px dashed #d4c4a8;
      }
      .yiwen-title {
        font-size: 22px;
        color: #8b4513;
        margin-bottom: 18px;
        text-align: center;
        font-weight: bold;
        cursor: pointer;
      }
      .yiwen-toolbar {
        text-align: right;
        margin-bottom: 10px;
      }
      .yiwen-toolbar .btn-small {
        padding: 4px 12px;
        font-size: 13px;
        background: #4a90d9;
        color: #fff;
        border: none;
        border-radius: 5px;
        cursor: pointer;
      }
      .yiwen-toolbar .btn-small:hover {
        background: #357abd;
      }
      .yiwen-content {
        font-size: 19px;
        line-height: 2.2;
        color: #444;
        text-indent: 2em;
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
      }
      .copyright-footer {
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        text-align: center;
        padding: 12px 20px;
        background: linear-gradient(to top, rgba(212, 175, 55, 0.15), transparent);
        color: #8b4513;
        font-size: 13px;
        letter-spacing: 3px;
        border-top: 1px solid rgba(212, 175, 55, 0.3);
        z-index: 50;
        font-weight: 500;
      }
      @media (max-width: 600px) {
        body {
          padding: 10px;
        }
        .content {
          padding: 20px 12px;
          min-width: 280px;
        }
        .title {
          font-size: 26px;
          letter-spacing: 3px;
        }
        .author {
          font-size: 16px;
        }
        .hanzi {
          font-size: 20px;
        }
        .pinyin {
          font-size: 10px;
        }
        .word-container {
          min-width: 26px;
          margin: 0 1px;
          padding: 4px 2px;
        }
        .punctuation {
          font-size: 18px;
          margin: 0 2px;
          padding-bottom: 8px;
        }
        .poem-line {
          margin-bottom: 18px;
        }
        .btn {
          padding: 8px 10px;
          font-size: 13px;
          min-width: 60px;
          flex: 1;
          max-width: 90px;
        }
        .controls {
          gap: 6px;
          padding: 10px 8px;
          flex-wrap: wrap;
        }
        .yiwen-content {
          font-size: 16px;
        }
        .yiwen-title {
          font-size: 18px;
        }
        .yiwen-toolbar .btn-small {
          padding: 3px 10px;
          font-size: 12px;
        }
        .selection-info, .duoyinzi-info {
          font-size: 13px;
          padding: 10px;
        }
      }
      @media (max-width: 360px) {
        .title {
          font-size: 22px;
        }
        .hanzi {
          font-size: 18px;
        }
        .word-container {
          min-width: 22px;
        }
        .btn {
          padding: 8px 10px;
          font-size: 13px;
          min-width: 60px;
        }
        .yiwen-toolbar .btn-small {
          padding: 2px 8px;
          font-size: 11px;
        }
      }
    </style>
  </head>
  <body>
    <div class="controls">
      <button class="btn" id="readBtn" onclick="readText()">朗读</button>
      <button class="btn" id="stopBtn" onclick="stopReading()">停止</button>
      <button class="btn" id="pointReadBtn" onclick="pointRead()">点读</button>
      <button class="btn" id="clearBtn" onclick="clearSelection()">清空</button>
    </div>

    <div class="duoyinzi-info" id="duoyinziInfo" style="display:none;"></div>

    <div class="selection-info" id="selectionInfo">
      点击文字可选中，再次点击取消选中，可多选不连续文字
      <span class="selection-count" id="selectionCount" style="display:none">0</span>
    </div>

    <div class="content">
      <div class="title-area">
        <div class="title" id="titleArea">{{标题HTML}}</div>
        <div class="author" id="authorArea">{{作者HTML}}</div>
      </div>

      <div class="poem-section">{{正文HTML}}</div>

      <div class="yiwen-section">
        <h3 class="yiwen-title" onclick="toggleYiwen()"><span id="yiwenArrow">▶</span> 译文</h3>
        <div class="yiwen-content" id="yiwenContent" style="display:none">
          <div class="yiwen-toolbar">
            <button class="btn-small" onclick="selectAllYiwen(event)">全选</button>
          </div>
          {{译文HTML}}
        </div>
      </div>
    </div>

    <div class="copyright-footer">Copyright © 2024 大黄设计制作</div>
    <script>
      // 全局变量
      let selectedChars = []
      let speechSynthesis = window.speechSynthesis
      let currentUtterance = null
      let yiwenExpanded = false

      // 初始化
      document.addEventListener('DOMContentLoaded', function () {
        initWordContainers()
      })

      // 初始化字的可点击事件
      function initWordContainers() {
        document.querySelectorAll('.word-container').forEach(function (container) {
          // 鼠标点击
          container.addEventListener('click', function (e) {
            e.preventDefault()
            e.stopPropagation()
            toggleSelection(this)
          })
          // 触摸点击
          container.addEventListener('touchend', function (e) {
            e.preventDefault()
            e.stopPropagation()
            toggleSelection(this)
          })
        })
        // 初始化点读列表
        initPointRead()
      }

      // 切换选中状态
      function toggleSelection(container) {
        const char = container.getAttribute('data-char')
        const duoyinData = container.getAttribute('data-duoyin')
        const duoyinInfoEl = document.getElementById('duoyinziInfo')

        if (container.classList.contains('selected')) {
          container.classList.remove('selected')
          selectedChars = selectedChars.filter((c) => c !== char)
          
          // 如果取消选中的是当前正在展示的多音字，则隐藏状态栏
          if (duoyinData && duoyinInfoEl.innerHTML.indexOf('[' + char + ']') !== -1) {
            duoyinInfoEl.style.display = 'none'
          }
        } else {
          container.classList.add('selected')
          selectedChars.push(char)
          
          // 如果选中了多音字，则在顶部状态栏展示解析；若不是则隐藏
          if (duoyinData) {
            duoyinInfoEl.innerHTML = '多音字解析 [' + char + ']：' + duoyinData
            duoyinInfoEl.style.display = 'block'
          } else {
            duoyinInfoEl.style.display = 'none'
          }
        }
        updateSelectionInfo()
      }

      // 更新选中信息
      function updateSelectionInfo() {
        const info = document.getElementById('selectionInfo')
        if (selectedChars.length === 0) {
          info.innerHTML =
            '点击文字可选中，再次点击取消选中，可多选不连续文字<span class="selection-count" id="selectionCount" style="display:none">0</span>'
        } else {
          info.innerHTML =
            '已选: "' +
            selectedChars.join('') +
            '" <span class="selection-count">' +
            selectedChars.length +
            '字</span>'
        }
      }

      // 清空选择
      function clearSelection() {
        selectedChars = []
        document.querySelectorAll('.word-container.selected').forEach(function (el) {
          el.classList.remove('selected')
        })
        // 同时隐藏多音字提示栏
        document.getElementById('duoyinziInfo').style.display = 'none'
        updateSelectionInfo()
      }

      // 朗读功能
      function readText() {
        stopReading()
        let text = ''

        if (selectedChars.length > 0) {
          text = selectedChars.join('')
        } else {
          // 无选中时朗读正文（不含译文）
          text = '{{朗读正文}}'
        }

        if (text) {
          currentUtterance = new SpeechSynthesisUtterance(text)
          currentUtterance.lang = 'zh-CN'
          currentUtterance.rate = 0.8
          currentUtterance.pitch = 1
          currentUtterance.volume = 1

          // 选择中文语音
          var voices = speechSynthesis.getVoices()
          for (var i = 0; i < voices.length; i++) {
            if (voices[i].lang.indexOf('zh') !== -1 || voices[i].lang.indexOf('cmn') !== -1) {
              currentUtterance.voice = voices[i]
              break
            }
          }

          currentUtterance.onstart = function () {
            document.getElementById('readBtn').classList.add('reading')
            document.getElementById('readBtn').textContent = '朗读中...'
          }

          currentUtterance.onend = currentUtterance.onerror = function () {
            document.getElementById('readBtn').classList.remove('reading')
            document.getElementById('readBtn').textContent = '朗读'
          }

          speechSynthesis.speak(currentUtterance)
        }
      }

      // 停止朗读
      function stopReading() {
        speechSynthesis.cancel()
        document.getElementById('readBtn').classList.remove('reading')
        document.getElementById('readBtn').textContent = '朗读'
      }

      // 点读功能：逐字朗读
      var allWordContainers = []
      var isPointReading = false

      function initPointRead() {
        allWordContainers = []
        document
          .querySelectorAll(
            '#titleArea .word-container, #authorArea .word-container, .poem-section .word-container'
          )
          .forEach(function (container) {
            allWordContainers.push(container)
          })
      }

      function pointRead() {
        // 初始化点读列表
        if (allWordContainers.length === 0) {
          initPointRead()
        }

        // 找到当前选中的字
        var currentSelected = document.querySelector(
          '#titleArea .word-container.selected, #authorArea .word-container.selected, .poem-section .word-container.selected'
        )

        if (!currentSelected) {
          // 如果没有选中的字，选中第一个
          if (allWordContainers.length > 0) {
            allWordContainers[0].classList.add('selected')
            selectedChars = [allWordContainers[0].getAttribute('data-char')]
            updateSelectionInfo()
            currentSelected = allWordContainers[0]
            
            // 触发多音字检测
            const duoyinData = currentSelected.getAttribute('data-duoyin');
            const duoyinInfoEl = document.getElementById('duoyinziInfo');
            if(duoyinData) {
               duoyinInfoEl.innerHTML = '多音字解析 [' + selectedChars[0] + ']：' + duoyinData;
               duoyinInfoEl.style.display = 'block';
            } else {
               duoyinInfoEl.style.display = 'none';
            }
          } else {
            return
          }
        }

        // 获取当前字的索引
        var currentIndex = allWordContainers.indexOf(currentSelected)

        // 停止当前朗读
        speechSynthesis.cancel()

        // 朗读当前字
        var char = currentSelected.getAttribute('data-char')
        var utterance = new SpeechSynthesisUtterance(char)
        utterance.lang = 'zh-CN'
        utterance.rate = 0.6 // 点读模式稍慢，方便学习

        utterance.onend = function () {
          // 朗读完成后，取消选中当前字
          currentSelected.classList.remove('selected')

          // 选中下一个字
          var nextIndex = (currentIndex + 1) % allWordContainers.length
          var nextContainer = allWordContainers[nextIndex]

          nextContainer.classList.add('selected')
          var nextChar = nextContainer.getAttribute('data-char')
          selectedChars = [nextChar]
          updateSelectionInfo()
          
          // 自动点读切换时，更新多音字状态栏
          const nextDuoyinData = nextContainer.getAttribute('data-duoyin')
          const duoyinInfoEl = document.getElementById('duoyinziInfo')
          if (nextDuoyinData) {
            duoyinInfoEl.innerHTML = '多音字解析 [' + nextChar + ']：' + nextDuoyinData
            duoyinInfoEl.style.display = 'block'
          } else {
            duoyinInfoEl.style.display = 'none'
          }
        }

        speechSynthesis.speak(utterance)
      }

      // 译文折叠/展开
      function toggleYiwen() {
        var content = document.getElementById('yiwenContent')
        var arrow = document.getElementById('yiwenArrow')
        yiwenExpanded = !yiwenExpanded
        if (yiwenExpanded) {
          content.style.display = 'flex'
          arrow.textContent = '▼'
        } else {
          content.style.display = 'none'
          arrow.textContent = '▶'
        }
      }

      // 全选译文
      function selectAllYiwen(e) {
        if (e) e.stopPropagation()

        // 清空当前选择
        clearSelection()

        // 确保译文展开
        var content = document.getElementById('yiwenContent')
        var arrow = document.getElementById('yiwenArrow')
        if (!yiwenExpanded) {
          content.style.display = 'flex'
          arrow.textContent = '▼'
          yiwenExpanded = true
        }

        // 选中译文所有字
        content.querySelectorAll('.word-container').forEach(function (container) {
          container.classList.add('selected')
          var char = container.getAttribute('data-char')
          if (selectedChars.indexOf(char) === -1) {
            selectedChars.push(char)
          }
        })

        updateSelectionInfo()
      }
    </script>
  </body>
</html>
```

---

## 常用多音字参考

以下是古诗文中常见的多音字，供参考：

| 汉字 | 读音 | 组词示例 |
|------|------|----------|
| 还 | hái | 还有、还是 |
| | huán | 退还、还乡 |
| 行 | xíng | 行动、行走 |
| | háng | 银行、行业 |
| 得 | dé | 得到、获得 |
| | děi | 得要、就得 |
| | de | 跑得快 |
| 落 | luò | 落下、部落 |
| | là | 落下东西 |
| | lào | 落枕、落汗 |
| �� | y�� | 一个、第一 |
| | yì | 一致、统一 |
| 不 | bù | 不是、不能 |
| | fǒu | 不然、是否 |
| 重 | zhòng | 重要、轻重 |
| | chóng | 重复、重来 |
| 觉 | jué | 感觉、觉得 |
| | jiào | 睡觉、午觉 |
| 教 | jiào | 教师、教育 |
| | jiāo | 教书本 |
| 为 | wèi | 因为、为何 |
| | wéi | 成为、作为 |
| 折 | zhé | 折断、曲折 |
| | shé | 折本、折耗 |
| 兴 | xìng | 高兴、兴趣 |
| | xīng | 兴奋、振兴 |
| 丧 | sāng | 丧事、丧礼 |
| | sàng | 丧失、丧气 |
| 咽 | yān | 咽喉、咽炎 |
| | yàn | 吞咽、咽下 |
| | yè | 呜咽、悲咽 |
| 骑 | qí | 骑马、骑兵 |
| | jì | 骑缝 |
| 泊 | bó | 停泊、漂泊 |
| | pō | 湖泊、血泊 |

---

## 生成示例

以《静夜思》为例，生成后的HTML关键部分：

### 标题区

**⚠️ 注意：作者只需写一次，不要重复！**

```html
<div class="title">
  <span class="word-container" data-char="静">
    <span class="pinyin">jìng</span>
    <span class="hanzi">静</span>
  </span>
  <span class="word-container" data-char="夜">
    <span class="pinyin">yè</span>
    <span class="hanzi">夜</span>
  </span>
  <span class="word-container" data-char="思">
    <span class="pinyin">sī</span>
    <span class="hanzi">思</span>
  </span>
</div>
<div class="author">
  <span class="word-container" data-char="唐">
    <span class="pinyin">táng</span>
    <span class="hanzi">唐</span>
  </span>
  <span class="word-container" data-char="李">
    <span class="pinyin">lǐ</span>
    <span class="hanzi">李</span>
  </span>
  <span class="word-container" data-char="白">
    <span class="pinyin">bái</span>
    <span class="hanzi">白</span>
  </span>
</div>
<!-- 如果需要标注朝代，另起一个 author div -->
<div class="author" style="margin-top: 8px;">...</div>
```

### 正文区
```html
<div class="poem-line">
  <span class="word-container" data-char="床">
    <span class="pinyin">chuáng</span>
    <span class="hanzi">床</span>
  </span>
  <span class="word-container" data-char="前">
    <span class="pinyin">qián</span>
    <span class="hanzi">前</span>
  </span>
  <span class="word-container" data-char="明">
    <span class="pinyin">míng</span>
    <span class="hanzi">明</span>
  </span>
  <span class="word-container" data-char="月">
    <span class="pinyin">yuè</span>
    <span class="hanzi">月</span>
  </span>
  <span class="punctuation">，</span>
</div>
<div class="poem-line">
  <span class="word-container" data-char="疑">
    <span class="pinyin">yí</span>
    <span class="hanzi">疑</span>
  </span>
  <span class="word-container" data-char="是">
    <span class="pinyin">shì</span>
    <span class="hanzi">是</span>
  </span>
  <span class="word-container" data-char="地">
    <span class="pinyin">dì</span>
    <span class="hanzi">地</span>
  </span>
  <span class="word-container" data-char="上">
    <span class="pinyin">shàng</span>
    <span class="hanzi">上</span>
  </span>
  <span class="word-container" data-char="霜">
    <span class="pinyin">shuāng</span>
    <span class="hanzi">霜</span>
  </span>
  <span class="punctuation">。</span>
</div>
<div class="poem-line">
  <span class="word-container" data-char="举">
    <span class="pinyin">jǔ</span>
    <span class="hanzi">举</span>
  </span>
  <span class="word-container" data-char="头">
    <span class="pinyin">tóu</span>
    <span class="hanzi">头</span>
  </span>
  <span class="word-container" data-char="望">
    <span class="pinyin">wàng</span>
    <span class="hanzi">望</span>
  </span>
  <span class="word-container" data-char="明">
    <span class="pinyin">míng</span>
    <span class="hanzi">明</span>
  </span>
  <span class="word-container" data-char="月">
    <span class="pinyin">yuè</span>
    <span class="hanzi">月</span>
  </span>
  <span class="punctuation">，</span>
</div>
<div class="poem-line">
  <span class="word-container" data-char="低">
    <span class="pinyin">dī</span>
    <span class="hanzi">低</span>
  </span>
  <span class="word-container" data-char="头">
    <span class="pinyin">tóu</span>
    <span class="hanzi">头</span>
  </span>
  <span class="word-container" data-char="思">
    <span class="pinyin">sī</span>
    <span class="hanzi">思</span>
  </span>
  <span class="word-container" data-char="故">
    <span class="pinyin">gù</span>
    <span class="hanzi">故</span>
  </span>
  <span class="word-container" data-char="乡">
    <span class="pinyin">xiāng</span>
    <span class="hanzi">乡</span>
  </span>
  <span class="punctuation">。</span>
</div>
```

---

## 注意事项

1. **拼音标注**：每个字都需要标注拼音，包括标题、作者、正文、译文所有内容
2. **多音字**：只有在该字在当前诗句中有异读时才标记多音字，并添加 `data-duoyin` 属性
3. **朗读正文**：`{{朗读正文}}` 标签需要替换为纯文本（不含HTML标签），用于无选中时的朗读
4. **译文可选**：如果用户没有提供译文，可以删除整个 `yiwen-section` 部分
5. **响应式设计**：模板已适配移动端，字体和间距会自动调整
6. **单文件输出**：生成的HTML为单文件，所有CSS和JS都内联在文件中