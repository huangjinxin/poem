import { useState } from 'react'
import { motion } from 'framer-motion'
import Background from './components/Background'
import Card from './components/Card'
import SVGGenerator from './components/SVGGenerator'
import ParticleSystem from './components/ParticleSystem'
import AudioLab from './components/AudioLab'
import MIDITimeline from './components/MIDITimeline'
import CSSAnimations from './components/CSSAnimations'
import FramerMotionDemo from './components/FramerMotionDemo'
import StateMachineUI from './components/StateMachineUI'
import JSONDrivenUI from './components/JSONDrivenUI'
import MiniGame from './components/MiniGame'
import LevelGenerator from './components/LevelGenerator'
import ThreeDScene from './components/ThreeDScene'
import ShaderEffects from './components/ShaderEffects'
import NodeSystem from './components/NodeSystem'
import AINPC from './components/AINPC'
import DataVisualization from './components/DataVisualization'
import TimelineAnimation from './components/TimelineAnimation'
import DemonGame from './components/DemonGame'
import CodeDimension from './game/CodeDimension'

const cards = [
  {
    id: 'svg', title: 'SVG 图形生成', icon: '🎨',
    description: '动态 SVG 图形、路径动画、几何变化、AI 生成图标',
    aiReason: 'SVG 本质是纯文本标记语言，AI 天然擅长生成结构化文本。路径数据、颜色值、变换矩阵都是 AI 可以精确控制的数值参数。通过调整控制点坐标，AI 可以创造无限变化的图形。',
    color: 'indigo', component: <SVGGenerator />
  },
  {
    id: 'particles', title: 'Canvas 粒子系统', icon: '✨',
    description: '星空粒子、鼠标追踪、爆炸特效、流体模拟',
    aiReason: '粒子系统本质是数学规则：位置、速度、加速度、生命周期。AI 可以精确计算每个粒子的运动轨迹，通过调整数学参数创造各种视觉效果。这是 AI 最擅长的数值优化问题。',
    color: 'cyan', component: <ParticleSystem />
  },
  {
    id: 'audio', title: '音频合成实验室', icon: '🎵',
    description: '电子音合成、波形切换、频率控制、钢琴键盘',
    aiReason: '声音在计算机中就是波形数据（正弦波、方波等），AI 可以精确合成和控制每个频率、振幅、包络。音乐理论也是结构化规则，AI 可以基于规则生成旋律。',
    color: 'cyan', component: <AudioLab />
  },
  {
    id: 'midi', title: 'MIDI 音乐序列', icon: '🎹',
    description: '节拍器、音符时间轴、AI 随机作曲',
    aiReason: 'MIDI 是结构化音乐数据：音符、力度、时值。AI 擅长处理这种时序数据，可以学习音乐模式并生成新的旋律。时间轴本质是一个二维数据结构。',
    color: 'cyan', component: <MIDITimeline />
  },
  {
    id: 'css', title: 'CSS 动画实验室', icon: '🌈',
    description: '加载动画、呼吸灯、霓虹效果、赛博按钮',
    aiReason: 'CSS 动画是声明式规则（keyframes、transitions），AI 可以组合这些规则创造出复杂的动画效果。CSS 本质就是属性和值的映射。',
    color: 'pink', component: <CSSAnimations />
  },
  {
    id: 'framer', title: '交互动画演示', icon: '🔄',
    description: '弹簧动画、拖拽交互、惯性效果、布局动画',
    aiReason: '物理动画参数（刚度、阻尼、质量）是 AI 可以优化的连续数值。AI 可以找到最自然的动画曲线，实现人眼最舒适的交互反馈。',
    color: 'pink', component: <FramerMotionDemo />
  },
  {
    id: 'state', title: '状态机 UI 演示', icon: '⚡',
    description: 'Idle / Loading / Success / Error / Battle 五种状态切换',
    aiReason: '状态机是 AI 最擅长的离散数学结构。状态、事件、转移构成有向图，AI 可以自动生成完整的状态转移表，确保所有状态可达且无死锁。',
    color: 'indigo', component: <StateMachineUI />
  },
  {
    id: 'json', title: 'JSON 驱动 UI', icon: '📄',
    description: 'JSON 编辑器实时生成 UI 组件',
    aiReason: 'AI 本质是 JSON 生成大师。JSON 的结构化特性完美匹配 AI 的 Token 预测机制。从 JSON 到 UI 的映射是确定性的，AI 可以精确控制每个 UI 属性。',
    color: 'indigo', component: <JSONDrivenUI />
  },
  {
    id: 'game', title: '飞船射击小游戏', icon: '🎮',
    description: '键盘控制 · 碰撞检测 · 粒子爆炸',
    aiReason: '游戏本质是规则系统：玩家输入→状态更新→碰撞检测→反馈。AI 可以自动生成游戏规则、关卡设计、难度曲线，甚至完整的游戏逻辑代码。',
    color: 'green', component: <MiniGame />
  },
  {
    id: '3d', title: 'Three.js 3D 场景', icon: '🌐',
    description: '旋转几何体、粒子球、3D 空间交互',
    aiReason: '3D 场景本质是数学描述：顶点坐标、变换矩阵、材质参数。AI 可以精确控制每个三维参数，生成复杂的几何形状和场景布局。',
    color: 'indigo', component: <ThreeDScene />
  },
  {
    id: 'shader', title: 'Shader 着色器特效', icon: '💫',
    description: '宇宙星云、流光波纹、赛博网格 — GPU 实时渲染',
    aiReason: 'Shader 是运行在 GPU 上的纯函数：输入坐标和时间，输出颜色。AI 可以生成和优化这些数学函数，创造令人惊叹的视觉效果。',
    color: 'purple', component: <ShaderEffects />
  },
  {
    id: 'nodes', title: '节点系统编辑器', icon: '🔗',
    description: '可视化节点编程 · 拖拽连接 · 数据流动',
    aiReason: '节点系统（DAG）是 AI 最理解的数据结构之一。每个节点是一个函数，边是数据流动。AI 可以自动组合节点创建复杂的工作流。',
    color: 'indigo', component: <NodeSystem />
  },
  {
    id: 'npc', title: 'AI 对话小机器人', icon: '🤖',
    description: '情绪切换 · SVG 表情 · 对话系统',
    aiReason: 'NPC 系统结合了状态机（情绪状态）和自然语言生成。AI 可以管理状态转换，同时生成符合角色设定的对话内容。',
    color: 'purple', component: <AINPC />
  },
  {
    id: 'data', title: '数据可视化图表', icon: '📊',
    description: '柱状图 / 折线图 · 动态增长动画 · 随机数据',
    aiReason: '数据可视化是将数据映射到视觉通道（位置、颜色、大小）。AI 可以自动选择最佳图表类型和配色方案，找到数据中的模式。',
    color: 'green', component: <DataVisualization />
  },
  {
    id: 'timeline', title: '时间轴动画系统', icon: '⏱️',
    description: 'JSON 驱动的动画序列 · 自动演示',
    aiReason: '时间轴是 AI 擅长的时序数据问题。每个关键帧是一个数据点，AI 可以在时间轴上生成平滑的插值曲线。',
    color: 'cyan', component: <TimelineAnimation />
  },
  {
    id: 'level', title: 'AI 关卡生成器', icon: '🗺️',
    description: '随机地图、房间、障碍物 — 纯代码程序化生成',
    aiReason: '程序化生成是 AI 的强项：定义规则→随机种子→生成内容。AI 可以生成无限变化的游戏关卡、地图和世界。',
    color: 'green', component: <LevelGenerator />
  },
]

function Header({ onPlayGame, onPlayCode }) {
  return (
    <header className="relative z-10 pt-12 pb-8 px-4 text-center">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 mb-6">
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
          <span className="text-xs text-indigo-600 font-semibold">AI 原生 · 交互 · 多媒体实验室</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-bold mb-4">
          <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-transparent bg-clip-text">
            AI 原生交互
          </span>
          <br />
          <span className="bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-transparent bg-clip-text">
            多媒体实验室
          </span>
        </h1>

        <p className="text-gray-500 text-sm md:text-base max-w-2xl mx-auto mb-6">
          展示所有适合 AI 用纯代码生成的多媒体交互能力
        </p>

        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          onClick={onPlayCode}
          className="px-8 py-3 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-bold text-lg shadow-xl shadow-indigo-200/50 mb-4 hover:shadow-indigo-300/50 transition">
          🎮 CODE DIMENSION — 完整 AI 原生游戏
        </motion.button>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          onClick={onPlayGame}
          className="px-6 py-2 rounded-xl bg-white/80 border border-indigo-200 text-indigo-600 font-bold text-sm shadow-sm hover:shadow-md transition mb-8">
          🚀 Star Defender — 轻量游戏
        </motion.button>

        <svg className="w-full max-w-3xl mx-auto h-12 opacity-40" viewBox="0 0 800 60" preserveAspectRatio="none">
          <defs>
            <linearGradient id="wave1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="50%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#f472b6" />
            </linearGradient>
          </defs>
          <path d="M0,30 Q100,0 200,30 T400,30 T600,30 T800,30" fill="none" stroke="url(#wave1)" strokeWidth="2">
            <animate attributeName="d" values="M0,30 Q100,0 200,30 T400,30 T600,30 T800,30;M0,20 Q100,50 200,20 T400,20 T600,20 T800,20;M0,30 Q100,0 200,30 T400,30 T600,30 T800,30" dur="3s" repeatCount="indefinite" />
          </path>
          <path d="M0,35 Q100,10 200,35 T400,35 T600,35 T800,35" fill="none" stroke="url(#wave1)" strokeWidth="1" opacity="0.5">
            <animate attributeName="d" values="M0,35 Q100,10 200,35 T400,35 T600,35 T800,35;M0,25 Q100,55 200,25 T400,25 T600,25 T800,25;M0,35 Q100,10 200,35 T400,35 T600,35 T800,35" dur="4s" repeatCount="indefinite" />
          </path>
        </svg>
      </motion.div>
    </header>
  )
}

export default function App() {
  const [view, setView] = useState('lab')

  if (view === 'game') {
    return <DemonGame onBack={() => setView('lab')} />
  }
  if (view === 'code') {
    return <CodeDimension onBack={() => setView('lab')} />
  }

  return (
    <div className="min-h-screen relative">
      <Background />

      <div className="relative z-10">
        <Header onPlayGame={() => setView('game')} onPlayCode={() => setView('code')} />

        <main className="max-w-7xl mx-auto px-4 pb-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cards.map(card => (
              <Card
                key={card.id}
                title={card.title}
                description={card.description}
                aiReason={card.aiReason}
                icon={card.icon}
                color={card.color}
              >
                {card.component}
              </Card>
            ))}
          </div>

          <footer className="mt-20 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 border border-gray-200 text-xs text-gray-500">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
              AI 原生交互多媒体实验室 · 展示 AI 如何用代码创造交互体验
            </div>
          </footer>
        </main>
      </div>
    </div>
  )
}
