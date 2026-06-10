import { useEffect, useRef, useState, useCallback } from 'react'

export default function MiniGame() {
  const canvasRef = useRef(null)
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [playing, setPlaying] = useState(false)
  const stateRef = useRef({ player: { x: 200, y: 240 }, bullets: [], enemies: [], score: 0, gameOver: false, frame: 0 })

  const startGame = useCallback(() => {
    setPlaying(true)
    setGameOver(false)
    setScore(0)
    stateRef.current = { player: { x: 200, y: 240 }, bullets: [], enemies: [], score: 0, gameOver: false, frame: 0 }
  }, [])

  useEffect(() => {
    if (!playing) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animId
    const keys = {}
    canvas.width = 400
    canvas.height = 260

    const onKey = (e, pressed) => { keys[e.key] = pressed }
    window.addEventListener('keydown', e => onKey(e, true))
    window.addEventListener('keyup', e => onKey(e, false))

    const draw = () => {
      const st = stateRef.current
      st.frame++
      ctx.clearRect(0, 0, 400, 260)

      // Grid
      ctx.strokeStyle = '#e0e7ff'
      ctx.lineWidth = 0.5
      for (let x = 0; x < 400; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 260); ctx.stroke() }
      for (let y = 0; y < 260; y += 20) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(400, y); ctx.stroke() }

      // Player
      if (keys['ArrowLeft'] || keys['a']) st.player.x -= 4
      if (keys['ArrowRight'] || keys['d']) st.player.x += 4
      if (keys['ArrowUp'] || keys['w']) st.player.y -= 4
      if (keys['ArrowDown'] || keys['s']) st.player.y += 4
      st.player.x = Math.max(18, Math.min(382, st.player.x))
      st.player.y = Math.max(18, Math.min(242, st.player.y))

      if (st.frame % 12 === 0) {
        st.bullets.push({ x: st.player.x, y: st.player.y - 12, vy: -5 })
      }
      st.bullets = st.bullets.filter(b => b.y > -10).map(b => ({ ...b, y: b.y + b.vy }))

      if (st.frame % 45 === 0 && st.enemies.length < 8) {
        st.enemies.push({ x: 30 + Math.random() * 340, y: -15, vx: (Math.random() - 0.5) * 1.2, vy: 1 + Math.random() * 1.2 })
      }
      st.enemies = st.enemies.filter(e => e.y < 280).map(e => ({ ...e, x: e.x + e.vx, y: e.y + e.vy }))

      // Collision
      for (let i = st.bullets.length - 1; i >= 0; i--) {
        for (let j = st.enemies.length - 1; j >= 0; j--) {
          const b = st.bullets[i], e = st.enemies[j]
          if (b && e && Math.abs(b.x - e.x) < 16 && Math.abs(b.y - e.y) < 16) {
            st.bullets.splice(i, 1)
            st.enemies.splice(j, 1)
            st.score += 10
            setScore(st.score)
            break
          }
        }
      }

      for (const e of st.enemies) {
        if (Math.abs(e.x - st.player.x) < 20 && Math.abs(e.y - st.player.y) < 20) {
          st.gameOver = true
          setGameOver(true)
          setPlaying(false)
          cancelAnimationFrame(animId)
          return
        }
      }

      // Draw player
      ctx.save()
      ctx.shadowColor = '#818cf8'
      ctx.shadowBlur = 15
      ctx.beginPath()
      ctx.moveTo(st.player.x, st.player.y - 16)
      ctx.lineTo(st.player.x - 12, st.player.y + 10)
      ctx.lineTo(st.player.x + 12, st.player.y + 10)
      ctx.closePath()
      ctx.fillStyle = '#818cf8'
      ctx.fill()
      ctx.restore()

      // Bullets
      ctx.fillStyle = '#22d3ee'
      for (const b of st.bullets) {
        ctx.beginPath()
        ctx.arc(b.x, b.y, 3, 0, Math.PI * 2)
        ctx.fill()
      }

      // Enemies
      for (const e of st.enemies) {
        ctx.save()
        ctx.shadowColor = '#f87171'
        ctx.shadowBlur = 10
        ctx.beginPath()
        ctx.moveTo(e.x, e.y + 12)
        ctx.lineTo(e.x - 10, e.y - 8)
        ctx.lineTo(e.x + 10, e.y - 8)
        ctx.closePath()
        ctx.fillStyle = '#f87171'
        ctx.fill()
        ctx.restore()
      }

      ctx.fillStyle = '#6366f1'
      ctx.font = 'bold 12px monospace'
      ctx.fillText(`分数: ${st.score}`, 10, 20)

      animId = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKey)
    }
  }, [playing])

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm font-mono font-bold text-indigo-600">分数: {score}</div>
        {!playing && !gameOver && (
          <button onClick={startGame} className="cyber-button text-sm">✦ 开始游戏</button>
        )}
        {gameOver && (
          <div className="flex gap-3 items-center">
            <span className="text-red-500 text-sm font-bold">游戏结束!</span>
            <button onClick={startGame} className="cyber-button text-sm">⟳ 重新开始</button>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="w-full rounded-xl border-2 border-indigo-200" style={{ height: 260 }} />

      {playing && (
        <div className="text-center text-xs text-gray-500 mt-2">
          方向键 / WASD 移动 · 自动射击 · 躲避红色敌人
        </div>
      )}
    </div>
  )
}
