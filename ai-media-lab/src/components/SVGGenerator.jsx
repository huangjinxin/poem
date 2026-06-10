import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const shapeTypes = ['polygon', 'circle', 'star', 'hexagon', 'spiral', 'wave']

function genPath(type) {
  const w = 120, h = 120, cx = w / 2, cy = h / 2
  switch (type) {
    case 'polygon': {
      const n = 3 + Math.floor(Math.random() * 6)
      const r = 30 + Math.random() * 25
      return Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2
        return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`
      }).join(' ')
    }
    case 'circle':
      return `${cx},${cy},${(20 + Math.random() * 25).toFixed(1)}`
    case 'star': {
      const n = 5, r1 = 35, r2 = 15
      return Array.from({ length: n * 2 }, (_, i) => {
        const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2
        const r = i % 2 === 0 ? r1 : r2
        return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`
      }).join(' ')
    }
    case 'hexagon':
      return Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2
        return `${(cx + 35 * Math.cos(a)).toFixed(1)},${(cy + 35 * Math.sin(a)).toFixed(1)}`
      }).join(' ')
    case 'spiral': {
      let d = `M ${cx} ${cy}`
      for (let i = 0; i < 360; i += 15) {
        const rad = i * Math.PI / 180
        const r = 5 + (i / 360) * 35
        d += ` L ${(cx + r * Math.cos(rad)).toFixed(1)} ${(cy + r * Math.sin(rad)).toFixed(1)}`
      }
      return d
    }
    case 'wave': {
      let d = `M 10 ${h / 2}`
      for (let x = 10; x <= w - 10; x += 5) {
        const y = h / 2 + 25 * Math.sin(x * 0.15)
        d += ` Q ${(x + 2.5).toFixed(1)} ${(y + 15 * Math.cos(x * 0.15)).toFixed(1)} ${(x + 5).toFixed(1)} ${(h / 2).toFixed(1)}`
      }
      return d
    }
    default:
      return ''
  }
}

const colors = ['#818cf8', '#a78bfa', '#f472b6', '#34d399', '#fbbf24', '#60a5fa', '#e879f9']

export default function SVGGenerator() {
  const [type, setType] = useState('star')
  const [data, setData] = useState(() => genPath('star'))
  const [icons, setIcons] = useState(() =>
    Array.from({ length: 6 }, () => ({
      t: shapeTypes[Math.floor(Math.random() * shapeTypes.length)],
      d: genPath(shapeTypes[Math.floor(Math.random() * shapeTypes.length)]),
      c: colors[Math.floor(Math.random() * colors.length)],
    }))
  )

  const generate = useCallback(() => {
    const newIcons = Array.from({ length: 6 }, () => ({
      t: shapeTypes[Math.floor(Math.random() * shapeTypes.length)],
      d: genPath(shapeTypes[Math.floor(Math.random() * shapeTypes.length)]),
      c: colors[Math.floor(Math.random() * colors.length)],
    }))
    setIcons(newIcons)
    const t = shapeTypes[Math.floor(Math.random() * shapeTypes.length)]
    setType(t)
    setData(genPath(t))
  }, [])

  const selectType = (t) => {
    setType(t)
    setData(genPath(t))
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4">
        {shapeTypes.map(s => (
          <button key={s} onClick={() => selectType(s)}
            className={`px-3 py-1 text-xs rounded-full border transition ${
              type === s ? 'bg-indigo-500 text-white border-indigo-500' : 'border-gray-300 text-gray-600 hover:border-indigo-400 hover:text-indigo-600'
            }`}>{s === 'polygon' ? '多边形' : s === 'circle' ? '圆形' : s === 'star' ? '星形' : s === 'hexagon' ? '六边形' : s === 'spiral' ? '螺旋' : '波浪'}</button>
        ))}
      </div>

      <div className="flex items-center justify-center mb-4">
        <svg viewBox="0 0 120 120" className="w-28 h-28">
          {type === 'circle' ? (
            <motion.circle key={data} cx={data.split(',')[0]} cy={data.split(',')[1]} r={data.split(',')[2]}
              fill="none" stroke={colors[Math.floor(Math.random() * colors.length)]} strokeWidth="2.5"
              initial={{ r: 0, opacity: 0 }} animate={{ r: Number(data.split(',')[2]), opacity: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }} />
          ) : (
            <motion.path d={data} fill="none" stroke={colors[Math.floor(Math.random() * colors.length)]} strokeWidth="2.5"
              initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.6, ease: 'easeInOut' }} />
          )}
        </svg>
      </div>

      <div className="grid grid-cols-6 gap-2 mb-4">
        <AnimatePresence mode="popLayout">
          {icons.map((ic, i) => (
            <motion.div key={`${ic.t}-${i}`} layout
              initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              className="aspect-square rounded-lg bg-indigo-50 flex items-center justify-center p-1">
              <svg viewBox="0 0 120 120" className="w-full h-full">
                {ic.t === 'circle' ? (
                  <circle cx="60" cy="60" r="35" fill="none" stroke={ic.c} strokeWidth="2" />
                ) : (
                  <path d={ic.d} fill="none" stroke={ic.c} strokeWidth="2" />
                )}
              </svg>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <button onClick={generate} className="cyber-button w-full text-sm py-2">
        ✦ 随机生成 SVG 图形
      </button>
    </div>
  )
}
