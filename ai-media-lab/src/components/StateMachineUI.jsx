import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const states = {
  idle: { label: '等待中', color: 'bg-gray-400', text: 'text-gray-600', icon: '◌', desc: '系统就绪，等待指令' },
  loading: { label: '加载中', color: 'bg-yellow-400', text: 'text-yellow-600', icon: '⟳', desc: 'AI 正在处理请求...' },
  success: { label: '成功', color: 'bg-green-400', text: 'text-green-600', icon: '✓', desc: '操作成功完成' },
  error: { label: '错误', color: 'bg-red-400', text: 'text-red-600', icon: '✕', desc: '发生错误，请重试' },
  battle: { label: '战斗中', color: 'bg-purple-400', text: 'text-purple-600', icon: '⚔', desc: 'Boss 战进行中！' },
}

export default function StateMachineUI() {
  const [current, setCurrent] = useState('idle')
  const [history, setHistory] = useState(['idle'])
  const s = states[current]

  const transition = (to) => {
    setCurrent(to)
    setHistory(prev => [...prev.slice(-6), to])
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-4">
        <AnimatePresence mode="wait">
          <motion.div key={current}
            initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 180 }}
            className={`w-12 h-12 rounded-xl ${s.color} flex items-center justify-center text-xl text-white shadow-md`}>
            {s.icon}
          </motion.div>
        </AnimatePresence>
        <div>
          <div className={`text-lg font-bold ${s.text}`}>{s.label}</div>
          <div className="text-xs text-gray-500">{s.desc}</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {Object.entries(states).map(([key, val]) => (
          <button key={key} onClick={() => transition(key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              current === key ? `${val.color} text-white shadow-sm` : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200'
            }`}>{val.icon} {val.label}</button>
        ))}
      </div>

      <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
        <div className="text-xs text-gray-500 mb-2 font-semibold">状态历史</div>
        <div className="flex flex-wrap gap-1">
          {history.map((h, i) => (
            <div key={i} className={`px-2 py-0.5 rounded text-[10px] text-white ${states[h].color}`}>{states[h].label}</div>
          ))}
        </div>
      </div>
    </div>
  )
}
