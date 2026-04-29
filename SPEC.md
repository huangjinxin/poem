# 我的主页网站 - 规格文档

## 1. 项目概述

- **项目名称**: 我的主页 (My Home)
- **项目类型**: 单页Web应用
- **核心功能**: 为小学生提供备忘录、记事本、提醒事项、作业记录、日记记录等学习和生活记录功能
- **目标用户**: 小学生（7-12岁）
- **数据存储**: 浏览器 localStorage + JSON格式
- **设计风格**: 苹果+特斯拉浅色极简风格

---

## 2. UI/UX 规格

### 2.1 布局结构

**整体布局**
- 顶部固定导航栏（高度：64px）
- 左侧模块切换侧边栏（宽度：240px，可收起至64px）
- 主内容区域（自适应宽度）
- 底部无固定footer，内容区域自包含

**响应式断点**
- 桌面端：≥1024px（完整布局）
- 平板端：768px-1023px（侧边栏可收起）
- 移动端：<768px（侧边栏隐藏，汉堡菜单）

### 2.2 配色方案（浅色主题）

```
主色调（大面积背景）：
  --bg-primary: #FFFFFF          纯白
  --bg-secondary: #F5F5F7        浅灰白（苹果风）
  --bg-tertiary: #FEFEFA        暖白

强调色（交互元素）：
  --accent-blue: #007AFF         苹果蓝
  --accent-green: #34C759       成功绿
  --accent-orange: #FF9500      提醒橙
  --accent-red: #FF3B30        警示红
  --accent-purple: #AF52DE      创意紫

文字色：
  --text-primary: #1D1D1F      主要文字（接近黑色）
  --text-secondary: #86868B     次要文字（灰色）
  --text-tertiary: #AEAEB2      弱化文字

分割线：
  --divider: #E5E5EA           浅灰分割线

阴影：
  --shadow-light: 0 2px 8px rgba(0,0,0,0.08)
  --shadow-medium: 0 4px 16px rgba(0,0,0,0.12)
```

### 2.3 字体

```
主字体：-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", sans-serif
标题：font-weight: 600-700
正文：font-weight: 400

字号规格：
  --font-xxl: 34px             主标题（大）
  --font-xl: 28px              模块标题
  --font-lg: 20px              卡片标题
  --font-md: 17px              正文
  --font-sm: 15px              辅助文字
  --font-xs: 13px              标签/小字
```

### 2.4 间距系统

```
  --space-xs: 4px
  --space-sm: 8px
  --space-md: 16px
  --space-lg: 24px
  --space-xl: 32px
  --space-xxl: 48px
```

### 2.5 组件规范

**卡片组件**
- 背景：白色
- 圆角：12px
- 内边距：20px
- 阴影：--shadow-light
- hover状态：阴影变为--shadow-medium，过渡时间0.3s

**按钮**
- 主按钮：背景--accent-blue，白色文字，12px圆角，高度44px
- 次按钮：透明背景，边框1px --divider，20px圆角
- hover：background-opacity 0.9

**输入框**
- 高度：44px
- 圆角：10px
- 边框：1px --divider
- focus：边框变为--accent-blue

**标签**
- 圆角：6px
- 内边距：4px 10px
- 字号：13px

---

## 3. 功能模块规格

### 3.1 备忘录（Memo）

**功能**
- 快速记录临时想法
- 支持文字内容
- 创建时间自动记录

**数据结构**
```json
{
  "id": "时间戳-uuid",
  "content": "文字内容",
  "createdAt": "ISO时间",
  "isPinned": false
}
```

**UI设计**
- 列表展示，每行一个备忘录
- 左边固定小图标区域
- 文字自动换行
- 右侧删除按钮（hover显示）

### 3.2 记事本（Notes）

**功能**
- 长文本笔记记录
- 支持标题+内容
- 支持分类标签
- 支持搜索

**数据结构**
```json
{
  "id": "时间戳-uuid",
  "title": "标题",
  "content": "完整内容",
  "category": "分类标签",
  "createdAt": "ISO时间",
  "updatedAt": "ISO时间"
}
```

**UI设计**
- 卡片网格展示（2-3列）
- 卡片内显示标题+摘要+标签
- 点击展开查看完整内容
- 底部统计：总数量饼图

### 3.3 提醒事项（Reminders）

**功能**
- 设置日期和时间提醒
- 支持重复（每天/每周）
- 支持标记完成
- 截止时间变色提醒

**数据结构**
```json
{
  "id": "时间戳-uuid",
  "title": "标题",
  "description": "描述",
  "dueDate": "ISO日期时间",
  "repeat": "none|daily|weekly",
  "completed": false,
  "createdAt": "ISO时间"
}
```

**UI设计**
- 列表+卡片混合
- 按时间排序（近在前）
- 过期项红色高亮
- 今日项橙色标记
- 底部统计：完成率环形图

### 3.4 作业记录（Homework）

**功能**
- 记录各科目作业
- 支持设置截止日期
- 支持优先级（高/中/低）
- 支持标记完成
- 支持按科目筛选

**数据结构**
```json
{
  "id": "时间戳-uuid",
  "subject": "科目",
  "title": "作业标题",
  "description": "详细描述",
  "dueDate": "ISO日期",
  "priority": "high|medium|low",
  "completed": false,
  "createdAt": "ISO时间"
}
```

**UI设计**
- 表格+卡片混合视图
- 科目标签颜色区分
- 优先级指示器
- 底部统计：科目分布柱状图

### 3.5 日记记录（Diary）

**功能**
- 每日日记记录
- 支持日期选择
- 支持天气/心情标签
- 支持月度日历视图

**数据结构**
```json
{
  "id": "时间戳-uuid",
  "date": "日期YYYY-MM-DD",
  "content": "日记内容",
  "mood": "happy|good|normal|sad",
  "weather": "sunny|cloudy|rainy|snowy",
  "tags": ["标签数组"],
  "createdAt": "ISO时间"
}
```

**UI设计**
- 日历视图+列表视图切换
- 日历上有点表示有日记
- 列表显示日期+摘要
- 底部统计：月度写日记天数柱状图

---

## 4. 通用功能

### 4.1 统计图表

- 使用纯CSS实现（无需额外库）
- 柱状图：CSS flexbox
- 饼图：CSS conic-gradient
- 环形图：SVG或CSS实现

### 4.2 数据持久化

- 所有数据存储在 localStorage
- 单独存储每个模块数据
- 数据键名：mydata_{模块名}
- 自动保存（无需手动保存按钮）

### 4.3 导航

- 侧边栏切换模块
- 顶部显示当前模块名称
- 平滑过渡动画

---

## 5. 验收标准

### 5.1 功能验收

- [ ] 备忘录可添加、查看、删除
- [ ] 记事本可添加、编辑、删除、搜索
- [ ] 提醒事项可设置时间、重复、完成
- [ ] 作业记录可添加、标记完成、筛选
- [ ] 日记可按日期记录、查看日历
- [ ] 所有数据持久化存储
- [ ] 刷新页面数据不丢失

### 5.2 视觉验收

- [ ] 整体配色为浅色系
- [ ] 字体清晰易读
- [ ] 卡片阴影和圆角正确
- [ ] hover状态有交互反馈
- [ ] 动画过渡平滑

### 5.3 性能验收

- [ ] 首屏加载无明显延迟
- [ ] 交互响应及时
- [ ] 无控制台错误

---

## 6. 文件结构

```
/
├── index.html          主入口文件
├── css/
│   └── style.css       样式文件
├── js/
│   ├── app.js          应用入口
│   ├── data.js         数据存储模块
│   ├── router.js       路由模块
│   └── modules/
│       ├── memo.js         备忘录模块
│       ├── notes.js        记事本模块
│       ├── reminders.js    提醒事项模块
│       ├── homework.js    作业记录模块
│       └── diary.js        日记模块
└── SPEC.md             规格文档
```