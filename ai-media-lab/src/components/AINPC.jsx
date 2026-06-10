import { useState } from 'react'
import { motion } from 'framer-motion'

const moods = {
  happy: { label: '开心', color: '#22d3ee', eyes: '^_^', blush: true, sparkle: true },
  angry: { label: '生气', color: '#f87171', eyes: '>_<', blush: false, sparkle: false },
  thinking: { label: '思考', color: '#fbbf24', eyes: '? ?', blush: false, sparkle: false },
  sad: { label: '难过', color: '#a78bfa', eyes: 'u_u', blush: false, sparkle: false },
  excited: { label: '兴奋', color: '#f472b6', eyes: '☆_☆', blush: true, sparkle: true },
}

const replies = {
  happy: ['今天天气真好！', '我好开心呀！', '我们一起玩吧！', '太棒了！'],
  angry: ['哼！不理你了！', '我生气了！', '走开啦！', '不要跟我说话！'],
  thinking: ['嗯...让我想想', '这个问题好难', '我知道了！', '我有个好主意'],
  sad: ['好难过啊...', '呜呜呜', '我需要安慰', '抱抱我好吗'],
  excited: ['哇！！！', '太棒了！', '好激动！', '超级开心！'],
}

export default function AINPC() {
  const [mood, setMood] = useState('happy')
  const [msg, setMsg] = useState('你好！我是 AI 小助手！')
  const [chat, setChat] = useState([{ role: 'ai', text: '你好！我是 AI 小助手！' }])

  const changeMood = (m) => {
    setMood(m)
    const r = replies[m][Math.floor(Math.random() * replies[m].length)]
    setMsg(r)
    setChat(prev => [...prev, { role: 'ai', text: r }])
  }

  const handleChat = (e) => {
    if (e.key === 'Enter' && e.target.value) {
      const t = e.target.value
      setChat(prev => [...prev, { role: 'user', text: t }])
      e.target.value = ''
      const keys = Object.keys(moods)
      const nm = keys[Math.floor(Math.random() * keys.length)]
      setMood(nm)
      const r = replies[nm][Math.floor(Math.random() * replies[nm].length)]
      setTimeout(() => {
        setMsg(r)
        setChat(prev => [...prev, { role: 'ai', text: r }])
      }, 400)
    }
  }

  const m = moods[mood]

  return (
    <div>
      <div className="flex items-center gap-5 mb-4">
        <motion.div key={mood} initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="relative flex-shrink-0">
          <svg viewBox="0 0 120 120" className="w-20 h-20">
            <circle cx="60" cy="60" r="48" fill={m.color + '18'} stroke={m.color} strokeWidth="2" />
            {m.sparkle && <>
              <text x="22" y="25" fontSize="12" fill={m.color}>✦</text>
              <text x="82" y="35" fontSize="10" fill={m.color}>✦</text>
            </>}
            <text x="60" y="52" textAnchor="middle" fontSize="16" fill={m.color} fontFamily="monospace" fontWeight="bold">{m.eyes}</text>
            <ellipse cx="60" cy="72" rx="12" ry="7" fill="none" stroke={m.color} strokeWidth="2">
              <animate attributeName="ry" values="7;5;7" dur="2s" repeatCount="indefinite" />
            </ellipse>
            {m.blush && <>
              <circle cx="44" cy="66" r="5" fill={m.color + '33'} />
              <circle cx="76" cy="66" r="5" fill={m.color + '33'} />
            </>}
          </svg>
        </motion.div>

        <div className="flex-1 min-w-0">
          <div className="text-sm font-bold" style={{ color: m.color }}>{m.label}</div>
          <div className="text-sm text-gray-600 mt-0.5">{msg}</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {Object.entries(moods).map(([k, v]) => (
          <button key={k} onClick={() => changeMood(k)}
            className="px-3 py-1 rounded-lg text-xs font-medium transition"
            style={{
              backgroundColor: mood === k ? v.color + '30' : '#f3f4f6',
              color: mood === k ? v.color : '#6b7280',
              border: `1px solid ${mood === k ? v.color : '#e5e7eb'}`,
            }}>{v.label}</button>
        ))}
      </div>

      <div className="h-20 overflow-y-auto mb-3 p-2 rounded-lg bg-gray-50 border border-gray-200 text-xs">
        {chat.slice(-5).map((c, i) => (
          <div key={i} className={`mb-1 ${c.role === 'user' ? 'text-right' : ''}`}>
            <span className={c.role === 'user' ? 'text-cyan-600' : 'text-purple-600'}>
              {c.role === 'user' ? '你' : 'AI'}: {c.text}
            </span>
          </div>
        ))}
      </div>

      <input type="text" placeholder="输入消息后按 Enter 发送" onKeyDown={handleChat}
        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-300" />
    </div>
  )
}
