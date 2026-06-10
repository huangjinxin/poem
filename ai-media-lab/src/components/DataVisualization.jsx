import { useEffect, useRef, useState } from 'react'

function genData() {
  return Array.from({ length: 12 }, (_, i) => ({
    label: `${i + 1}月`,
    value: Math.random() * 70 + 15,
    color: `hsl(${220 + i * 5}, 70%, ${60 + Math.random() * 15}%)`,
  }))
}

export default function DataVisualization() {
  const [data, setData] = useState(genData)
  const [chartType, setChartType] = useState('bar')
  const canvasRef = useRef(null)
  const animRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const rect = canvas.parentElement.getBoundingClientRect()
    canvas.width = rect.width - 32
    canvas.height = 220

    let progress = 0
    const maxV = Math.max(...data.map(d => d.value))

    const draw = () => {
      progress = Math.min(1, progress + 0.02)
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const p = { top: 20, bottom: 30, left: 35, right: 20 }
      const cw = canvas.width - p.left - p.right
      const ch = canvas.height - p.top - p.bottom

      ctx.strokeStyle = '#e0e7ff'
      ctx.lineWidth = 0.5
      for (let i = 0; i <= 4; i++) {
        const y = p.top + (ch / 4) * i
        ctx.beginPath(); ctx.moveTo(p.left, y); ctx.lineTo(canvas.width - p.right, y); ctx.stroke()
        ctx.fillStyle = '#9ca3af'
        ctx.font = '9px sans-serif'
        ctx.textAlign = 'right'
        ctx.fillText(Math.round(maxV * (1 - i / 4)), p.left - 4, y + 3)
      }

      if (chartType === 'bar') {
        data.forEach((d, i) => {
          const x = p.left + (cw / data.length) * i + 4
          const bw = cw / data.length - 8
          const h = (d.value / maxV) * ch * progress
          const y = p.top + ch - h

          ctx.fillStyle = d.color
          ctx.beginPath()
          ctx.fillRect(x, y, bw, h)

          ctx.fillStyle = '#6b7280'
          ctx.font = '8px sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText(d.label, x + bw / 2, canvas.height - 8)
          ctx.fillStyle = d.color
          ctx.fillText(Math.round(d.value), x + bw / 2, y - 4)
        })
      } else {
        ctx.beginPath()
        data.forEach((d, i) => {
          const x = p.left + (cw / (data.length - 1)) * i
          const y = p.top + ch - (d.value / maxV) * ch * progress
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
        })
        ctx.strokeStyle = '#818cf8'
        ctx.lineWidth = 2.5
        ctx.stroke()

        data.forEach((d, i) => {
          const x = p.left + (cw / (data.length - 1)) * i
          const y = p.top + ch - (d.value / maxV) * ch * progress
          ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2)
          ctx.fillStyle = '#fff'
          ctx.fill()
          ctx.strokeStyle = '#818cf8'
          ctx.lineWidth = 2
          ctx.stroke()
        })
      }

      animRef.current = requestAnimationFrame(draw)
    }
    progress = 0
    draw()

    return () => { if (animRef.current) cancelAnimationFrame(animRef.current) }
  }, [data, chartType])

  const refresh = () => setData(genData())

  return (
    <div>
      <div className="flex gap-2 mb-3">
        <button onClick={() => setChartType('bar')}
          className={`px-3 py-1 text-xs rounded-full border transition ${
            chartType === 'bar' ? 'bg-emerald-500 text-white border-emerald-500' : 'border-gray-300 text-gray-600 hover:border-emerald-400'
          }`}>柱状图</button>
        <button onClick={() => setChartType('line')}
          className={`px-3 py-1 text-xs rounded-full border transition ${
            chartType === 'line' ? 'bg-emerald-500 text-white border-emerald-500' : 'border-gray-300 text-gray-600 hover:border-emerald-400'
          }`}>折线图</button>
        <button onClick={refresh} className="px-3 py-1 text-xs rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200 ml-auto">随机数据</button>
      </div>
      <canvas ref={canvasRef} className="w-full rounded-xl border border-emerald-200" style={{ height: 220 }} />
    </div>
  )
}
