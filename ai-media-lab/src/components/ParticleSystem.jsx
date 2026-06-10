import { useEffect, useRef, useCallback } from 'react'

export default function ParticleSystem() {
  const canvasRef = useRef(null)
  const particlesRef = useRef([])

  const explode = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const p = particlesRef.current
    if (!p) return
    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = 2 + Math.random() * 6
      p.push({
        x: rect.width / 2 + Math.cos(angle) * 10,
        y: rect.height / 2 + Math.sin(angle) * 10,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 2 + Math.random() * 4,
        life: 1,
        decay: 0.008 + Math.random() * 0.015,
        color: `hsl(${260 + Math.random() * 60}, 80%, 65%)`,
      })
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animId
    let mouse = { x: -1000, y: -1000 }
    const p = particlesRef.current

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect()
      canvas.width = rect.width - 32
      canvas.height = 280
    }
    resize()

    const ro = new ResizeObserver(resize)
    ro.observe(canvas.parentElement)

    for (let i = 0; i < 100; i++) {
      p.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        r: Math.random() * 2.5 + 1,
        color: `hsl(${240 + Math.random() * 60}, 70%, 60%)`,
      })
    }

    const onMouse = (e) => {
      const rect = canvas.getBoundingClientRect()
      mouse.x = e.clientX - rect.left
      mouse.y = e.clientY - rect.top
    }
    const onLeave = () => { mouse.x = -1000; mouse.y = -1000 }
    canvas.addEventListener('mousemove', onMouse)
    canvas.addEventListener('mouseleave', onLeave)

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      for (let i = p.length - 1; i >= 0; i--) {
        const pt = p[i]
        const dx = mouse.x - pt.x
        const dy = mouse.y - pt.y
        const dist = Math.sqrt(dx * dx + dy * dy)

        if (dist < 150 && dist > 0) {
          const force = (150 - dist) / 150 * 0.2
          pt.vx += (dx / dist) * force
          pt.vy += (dy / dist) * force
        }

        pt.vx *= 0.97
        pt.vy *= 0.97
        pt.x += pt.vx
        pt.y += pt.vy

        if (pt.x < -20) pt.x = canvas.width + 20
        if (pt.x > canvas.width + 20) pt.x = -20
        if (pt.y < -20) pt.y = canvas.height + 20
        if (pt.y > canvas.height + 20) pt.y = -20

        if (pt.decay) {
          pt.life -= pt.decay
          if (pt.life <= 0) { p.splice(i, 1); continue }
        }

        const alpha = pt.decay ? pt.life : 1
        const radius = pt.decay ? pt.r * pt.life : pt.r

        ctx.beginPath()
        ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2)
        ctx.fillStyle = pt.color.replace('hsl', 'hsla').replace(')', `, ${alpha})`)
        ctx.fill()
      }

      while (p.length < 80 && !p.some(pt => pt.decay)) {
        p.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          r: Math.random() * 2 + 1,
          color: `hsl(${240 + Math.random() * 60}, 70%, 60%)`,
        })
      }

      animId = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      cancelAnimationFrame(animId)
      ro.disconnect()
      canvas.removeEventListener('mousemove', onMouse)
      canvas.removeEventListener('mouseleave', onLeave)
      particlesRef.current.length = 0
    }
  }, [])

  return (
    <div>
      <canvas ref={canvasRef} className="w-full rounded-lg cursor-crosshair" style={{ height: 280 }} />
      <p className="text-xs text-gray-500 mt-2 text-center">移动鼠标吸引粒子 · 点击触发爆炸</p>
      <div className="flex gap-2 mt-3">
        <button onClick={explode} className="cyber-button flex-1 text-sm py-2">✦ 点击爆炸</button>
      </div>
    </div>
  )
}
