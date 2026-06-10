import { motion } from 'framer-motion'
import { useState } from 'react'

export default function FramerMotionDemo() {
  const [count, setCount] = useState(0)
  const [layout, setLayout] = useState('grid')

  return (
    <div>
      <div className="flex items-center justify-center gap-6 mb-6">
        <motion.div
          drag dragConstraints={{ left: -80, right: 80, top: -60, bottom: 60 }}
          whileDrag={{ scale: 1.1, zIndex: 10 }}
          className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center cursor-grab active:cursor-grabbing shadow-lg shadow-indigo-200/50"
        >
          <motion.span animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }} className="text-2xl text-white">⟳</motion.span>
        </motion.div>
        <div className="text-xs text-gray-500">← 拖拽我</div>
      </div>

      <div className="flex items-center justify-center gap-4 mb-6">
        <motion.button
          whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
          onClick={() => setCount(c => c + 1)}
          className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 text-2xl font-bold text-white shadow-lg shadow-cyan-200/50"
        >{count}</motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          onClick={() => setCount(0)}
          className="px-4 py-2 rounded-lg bg-gray-100 text-sm text-gray-600 hover:bg-gray-200 border border-gray-200"
        >重置</motion.button>
      </div>

      <div className="flex gap-2 mb-4">
        <button onClick={() => setLayout(l => l === 'grid' ? 'list' : 'grid')}
          className="px-3 py-1.5 text-xs rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-200">
          {layout === 'grid' ? '切换为列表' : '切换为网格'}
        </button>
      </div>

      <motion.div layout className={`flex gap-2 ${layout === 'grid' ? 'flex-wrap' : 'flex-col'}`}>
        {['✦', '◈', '◆', '★', '●', '▲'].map((s, i) => (
          <motion.div key={s} layout
            initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.08 }}
            className={`${layout === 'grid' ? 'w-10 h-10' : 'w-full h-8'} rounded-lg bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-lg text-indigo-600 border border-indigo-200`}>
            {s}
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}
