import { useState } from 'react'

const animations = [
  { name: '旋转加载', icon: '⟳', css: 'animate-spin', color: '#818cf8' },
  { name: '呼吸脉冲', icon: '◉', css: 'animate-pulse', color: '#f472b6' },
  { name: '上下浮动', icon: '↕', css: 'animate-bounce', color: '#34d399' },
  { name: '霓虹闪烁', icon: '✦', css: '', color: '#fbbf24', custom: true },
]

export default function CSSAnimations() {
  const [active, setActive] = useState(0)

  return (
    <div>
      <div className="grid grid-cols-4 gap-2 mb-4">
        {animations.map((a, i) => (
          <button key={a.name} onClick={() => setActive(i)}
            className={`p-3 rounded-xl border transition text-center ${
              active === i ? 'bg-pink-50 border-pink-300 shadow-sm' : 'bg-white border-gray-200 hover:border-pink-200'
            }`}>
            <div className={`text-2xl mb-1 ${a.css}`} style={a.custom ? { animation: 'pulse 1s ease-in-out infinite', color: a.color } : { color: a.color }}>
              {a.icon}
            </div>
            <div className="text-[10px] text-gray-500">{a.name}</div>
          </button>
        ))}
      </div>

      <div className="flex items-center justify-center py-10 mb-4 rounded-xl bg-gradient-to-br from-pink-50 to-purple-50 border border-pink-200">
        <div className="flex flex-col items-center gap-3">
          <div className={`text-7xl ${animations[active].css}`}
            style={animations[active].custom ? {
              animation: 'pulse 1s ease-in-out infinite',
              color: animations[active].color,
              textShadow: `0 0 30px ${animations[active].color}60`,
            } : {
              color: animations[active].color,
              textShadow: `0 0 30px ${animations[active].color}40`,
            }}>
            {animations[active].icon}
          </div>
          <span className="text-sm font-medium text-gray-600">{animations[active].name}</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: '渐变悬停', icon: '✦', from: 'from-pink-400', to: 'to-purple-400' },
          { label: '流光边框', icon: '◈', from: 'from-cyan-400', to: 'to-blue-400' },
          { label: '赛博按钮', icon: '◆', from: 'from-emerald-400', to: 'to-teal-400' },
        ].map((item, i) => (
          <div key={i} className="group relative cursor-pointer">
            <div className={`absolute inset-0 bg-gradient-to-r ${item.from} ${item.to} rounded-xl opacity-0 group-hover:opacity-20 transition duration-300`} />
            <div className="relative p-3 rounded-xl border border-gray-200 bg-white group-hover:shadow-md transition text-center">
              <div className="text-xl mb-1">{item.icon}</div>
              <div className="text-xs text-gray-500">{item.label}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
