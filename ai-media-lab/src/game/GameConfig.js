// =====================================================================
// Code Dimension — 全部 JSON 配置
// JSON 驱动：技能 / 敌人 / 关卡 / NPC / 节点 均可通过 JSON 快速扩展
// =====================================================================

export const DIMENSIONS = [
  { id: 'cyber', name: '赛博空间', bg: '#0a0a2e', accent: '#818cf8', enemyColor: '#f87171' },
  { id: 'data', name: '数据流域', bg: '#0a1a0a', accent: '#34d399', enemyColor: '#fbbf24' },
  { id: 'void', name: '虚空之境', bg: '#1a0a1a', accent: '#a78bfa', enemyColor: '#f472b6' },
]

export const ENEMIES = [
  { id: 'bug', name: '数据虫', hp: 8, speed: 1.2, score: 10, color: '#f87171', size: 14 },
  { id: 'virus', name: '混乱病毒', hp: 15, speed: 1.8, score: 20, color: '#fb923c', size: 16 },
  { id: 'error', name: '错误节点', hp: 25, speed: 1.0, score: 35, color: '#a78bfa', size: 18 },
  { id: 'corrupt', name: '数据腐败体', hp: 40, speed: 0.8, score: 50, color: '#f472b6', size: 22 },
]

export const BOSSES = [
  { id: 'bugKing', name: '虫群之王', hp: 80, speed: 0.6, score: 200, color: '#ef4444', size: 32, wave: 3 },
  { id: 'virusLord', name: '病毒领主', hp: 120, speed: 0.7, score: 350, color: '#f97316', size: 36, wave: 6 },
  { id: 'errorGod', name: '错误之神', hp: 200, speed: 0.5, score: 500, color: '#a855f7', size: 40, wave: 9 },
]

export const WAVES = [
  { wave: 1, enemies: 4, enemyTypes: ['bug'], spawnRate: 90, bonus: 0 },
  { wave: 2, enemies: 6, enemyTypes: ['bug', 'virus'], spawnRate: 80, bonus: 0 },
  { wave: 3, enemies: 5, enemyTypes: ['bug', 'virus'], spawnRate: 70, bonus: 0, boss: 'bugKing' },
  { wave: 4, enemies: 8, enemyTypes: ['bug', 'virus', 'error'], spawnRate: 65, bonus: 0 },
  { wave: 5, enemies: 10, enemyTypes: ['virus', 'error'], spawnRate: 55, bonus: 0 },
  { wave: 6, enemies: 8, enemyTypes: ['virus', 'error', 'corrupt'], spawnRate: 50, bonus: 0, boss: 'virusLord' },
  { wave: 7, enemies: 12, enemyTypes: ['error', 'corrupt'], spawnRate: 45, bonus: 0 },
  { wave: 8, enemies: 14, enemyTypes: ['bug', 'error', 'corrupt'], spawnRate: 40, bonus: 0 },
  { wave: 9, enemies: 10, enemyTypes: ['corrupt'], spawnRate: 35, bonus: 0, boss: 'errorGod' },
  { wave: 10, enemies: 16, enemyTypes: ['bug', 'virus', 'error', 'corrupt'], spawnRate: 30, bonus: 0 },
]

export const SKILL_NODES = [
  { id: 'rapid', name: '速射', desc: '射速 +30%', icon: '🔥', type: 'passive', maxLv: 3, cost: [50, 100, 200] },
  { id: 'spread', name: '散射', desc: '同时发射 2 颗子弹', icon: '✧', type: 'passive', maxLv: 1, cost: [150] },
  { id: 'pierce', name: '穿透', desc: '子弹穿透敌人', icon: '⚡', type: 'passive', maxLv: 2, cost: [120, 240] },
  { id: 'shield', name: '护盾', desc: '获得护盾层数', icon: '🛡️', type: 'passive', maxLv: 3, cost: [80, 160, 320] },
  { id: 'absorb', name: '吸收', desc: '击杀回血', icon: '💚', type: 'passive', maxLv: 2, cost: [100, 200] },
  { id: 'nova', name: '新星', desc: '击杀爆炸', icon: '💥', type: 'active', maxLv: 1, cost: [300], cooldown: 300 },
  { id: 'freeze', name: '冰冻', desc: '减速敌人 50%', icon: '❄️', type: 'active', maxLv: 2, cost: [200, 400], cooldown: 240 },
  { id: 'beam', name: '激光', desc: '穿透激光', icon: '🔦', type: 'active', maxLv: 1, cost: [350], cooldown: 180 },
]

export const NPC_LINES = {
  idle: ['周围很安静...', '准备好了吗？', '数据流正常。'],
  battle: ['小心！敌人来了！', '左边有敌人！', '干得漂亮！', '注意护盾！'],
  levelup: ['升级了！去选个新技能吧！', '又变强了！', '算法模块已就绪。'],
  boss: ['检测到高能量反应！', 'Boss 来了！准备战斗！', '集中火力！'],
  pickup: ['收集到数据碎片！', '能量补充中...', '算法模块已获取。'],
  gameover: ['连接中断了...', '我们下次再战。', '代码永不消亡。'],
  excited: ['太厉害了！', '你真的是天才！', '数据在跳舞！'],
}

export const NPC_MOODS = {
  idle: { eyes: '◡', color: '#818cf8' },
  battle: { eyes: '⊙⊙', color: '#f87171' },
  happy: { eyes: '◠◠', color: '#34d399' },
  sad: { eyes: '××', color: '#a78bfa' },
  excited: { eyes: '✧✧', color: '#fbbf24' },
}
