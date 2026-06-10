import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const colorStyles = {
  indigo: { border: 'border-indigo-200', bg: 'bg-indigo-50', accent: 'text-indigo-600', badge: 'bg-indigo-100 text-indigo-700' },
  cyan: { border: 'border-cyan-200', bg: 'bg-cyan-50', accent: 'text-cyan-600', badge: 'bg-cyan-100 text-cyan-700' },
  pink: { border: 'border-pink-200', bg: 'bg-pink-50', accent: 'text-pink-600', badge: 'bg-pink-100 text-pink-700' },
  green: { border: 'border-emerald-200', bg: 'bg-emerald-50', accent: 'text-emerald-600', badge: 'bg-emerald-100 text-emerald-700' },
  purple: { border: 'border-purple-200', bg: 'bg-purple-50', accent: 'text-purple-600', badge: 'bg-purple-100 text-purple-700' },
}

export default function Card({ title, description, aiReason, icon, children, color = 'indigo' }) {
  const [expanded, setExpanded] = useState(true)
  const [showAi, setShowAi] = useState(false)
  const cs = colorStyles[color] || colorStyles.indigo

  return (
    <motion.div
      layout
      className={`rounded-2xl overflow-hidden border ${cs.border} bg-white/80 backdrop-blur-sm shadow-sm hover:shadow-md transition-shadow`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.4 }}
    >
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{icon}</span>
            <div>
              <h3 className="text-lg font-bold text-gray-800">{title}</h3>
              <p className="text-sm text-gray-500 mt-0.5">{description}</p>
            </div>
          </div>
        </div>

        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setShowAi(!showAi)}
            className={`text-xs px-3 py-1 rounded-full border transition ${cs.badge}`}
          >
            {showAi ? '收起解析' : 'AI 解析'}
          </button>
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs px-3 py-1 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition"
          >
            {expanded ? '收起演示' : '展开演示'}
          </button>
        </div>

        <AnimatePresence>
          {showAi && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-4"
            >
              <div className={`p-4 rounded-xl ${cs.bg} border ${cs.border}`}>
                <div className="flex items-start gap-2">
                  <span className={`text-lg mt-0.5 ${cs.accent}`}>✦</span>
                  <div>
                    <p className={`text-xs font-semibold tracking-wider ${cs.accent} mb-1`}>为什么 AI 擅长这个？</p>
                    <p className="text-sm text-gray-700 leading-relaxed">{aiReason}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="p-4 rounded-xl bg-gradient-to-br from-white to-gray-50 border border-gray-200">
                {children}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
