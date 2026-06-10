import { useState, useRef, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'

const defaultActions = [
  { time: 0, action: 'show', target: 'box', duration: 0.5 },
  { time: 1, action: 'move', target: 'box', x: 200, duration: 1 },
  { time: 2.5, action: 'rotate', target: 'box', degrees: 360, duration: 0.8 },
  { time: 3.5, action: 'scale', target: 'box', scale: 1.5, duration: 0.5 },
  { time: 4.5, action: 'move', target: 'box', x: 0, duration: 1 },
]

export default function TimelineAnimation() {
  const [actions, setActions] = useState(defaultActions)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [state, setState] = useState({ x: 0, rot: 0, scale: 1, opacity: 0 })
  const timerRef = useRef(null)
  const t0Ref = useRef(0)

  const play = useCallback(() => {
    setPlaying(true)
    setTime(0)
    t0Ref.current = performance.now()
    setState({ x: 0, rot: 0, scale: 1, opacity: 0 })

    const total = Math.max(...actions.map(a => a.time + (a.duration || 0.5)))

    const tick = () => {
      const elapsed = (performance.now() - t0Ref.current) / 1000
      if (elapsed >= total) {
        setPlaying(false)
        setTime(total)
        return
      }
      setTime(elapsed)

      const st = { x: 0, rot: 0, scale: 1, opacity: 0 }

      actions.forEach(a => {
        const local = elapsed - a.time
        const dur = a.duration || 0.5
        if (local >= 0 && local <= dur) {
          const p = Math.min(1, local / dur)
          const ease = p * p * (3 - 2 * p)
          if (a.action === 'show') st.opacity = ease
          else if (a.action === 'move') st.x = (a.x || 0) * ease
          else if (a.action === 'rotate') st.rot = (a.degrees || 0) * ease
          else if (a.action === 'scale') st.scale = 1 + ((a.scale || 1) - 1) * ease
        }
        if (a.action === 'show' && elapsed > a.time + dur) st.opacity = 1
        if (a.action === 'move' && elapsed > a.time + dur) st.x = a.x || 0
        if (a.action === 'rotate' && elapsed > a.time + dur) st.rot = a.degrees || 0
        if (a.action === 'scale' && elapsed > a.time + dur) st.scale = a.scale || 1
      })

      setState(st)
      timerRef.current = requestAnimationFrame(tick)
    }
    tick()
  }, [actions])

  const stop = () => {
    setPlaying(false)
    setTime(0)
    setState({ x: 0, rot: 0, scale: 1, opacity: 0 })
    if (timerRef.current) cancelAnimationFrame(timerRef.current)
  }

  useEffect(() => () => { if (timerRef.current) cancelAnimationFrame(timerRef.current) }, [])

  const addAction = () => {
    setActions(prev => [...prev, {
      time: prev.length > 0 ? prev[prev.length - 1].time + 1 : 0,
      action: 'move', target: 'box', x: 100, duration: 0.5
    }])
  }

  const totalDuration = Math.max(...actions.map(a => a.time + (a.duration || 0.5)))

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <button onClick={playing ? stop : play}
          className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${
            playing ? 'bg-red-100 text-red-700 border border-red-300' : 'bg-green-100 text-green-700 border border-green-300 hover:bg-green-200'
          }`}>{playing ? '停止' : '播放'}</button>
        <button onClick={addAction} className="px-3 py-1.5 text-xs rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200">+ 添加动作</button>
        <div className="text-xs font-mono text-gray-500 ml-auto">{time.toFixed(1)}s / {totalDuration.toFixed(1)}s</div>
      </div>

      <div className="relative h-20 rounded-xl bg-gray-50 border-2 border-indigo-200 mb-4 overflow-hidden">
        <motion.div
          className="absolute w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-lg"
          style={{
            left: `${(time / totalDuration) * 100}%`,
            top: '50%',
            transform: `translate(-50%, -50%) rotate(${state.rot}deg) scale(${state.scale})`,
            opacity: state.opacity,
            marginLeft: state.x,
          }}
        >
          AI
        </motion.div>
        <div className="absolute top-0 bottom-0 w-0.5 bg-indigo-400 shadow-sm"
          style={{ left: `${(time / totalDuration) * 100}%` }} />
      </div>

      <div className="space-y-0.5 max-h-28 overflow-y-auto">
        {actions.map((a, i) => (
          <div key={i} className="flex items-center gap-2 text-[11px]">
            <span className="text-gray-400 w-10 font-mono">{a.time.toFixed(1)}s</span>
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
              a.action === 'show' ? 'bg-cyan-100 text-cyan-700' :
              a.action === 'move' ? 'bg-indigo-100 text-indigo-700' :
              a.action === 'rotate' ? 'bg-purple-100 text-purple-700' :
              'bg-pink-100 text-pink-700'
            }`}>{a.action === 'show' ? '显示' : a.action === 'move' ? '移动' : a.action === 'rotate' ? '旋转' : '缩放'}</span>
            <span className="text-gray-500">{a.target}</span>
            {a.x && <span className="text-gray-400">x:{a.x}</span>}
            {a.degrees && <span className="text-gray-400">{a.degrees}°</span>}
          </div>
        ))}
      </div>

      <div className="text-[10px] text-gray-400 mt-2">JSON 驱动的动画系统 · 每个关键帧是一个数据点</div>
    </div>
  )
}
