import { useState, useRef, useCallback } from 'react'

const types = {
  input: { label: '输入', color: '#22d3ee' },
  process: { label: '处理', color: '#818cf8' },
  output: { label: '输出', color: '#a78bfa' },
  logic: { label: '逻辑', color: '#f472b6' },
}

let idCounter = 4

export default function NodeSystem() {
  const [nodes, setNodes] = useState([
    { id: 1, type: 'input', x: 10, y: 20, label: '输入' },
    { id: 2, type: 'process', x: 140, y: 30, label: '处理' },
    { id: 3, type: 'output', x: 280, y: 40, label: '输出' },
  ])
  const [drag, setDrag] = useState(null)
  const svgRef = useRef(null)

  const addNode = useCallback((type) => {
    const nt = types[type]
    setNodes(prev => [...prev, {
      id: ++idCounter,
      type,
      x: 30 + Math.random() * 200,
      y: 20 + Math.random() * 100,
      label: nt.label,
    }])
  }, [])

  const onDown = (e, id) => {
    const svg = svgRef.current
    if (!svg) return
    const r = svg.getBoundingClientRect()
    setDrag({ id, ox: e.clientX - r.left, oy: e.clientY - r.top })
  }

  const onMove = (e) => {
    if (!drag) return
    const svg = svgRef.current
    if (!svg) return
    const r = svg.getBoundingClientRect()
    setNodes(prev => prev.map(n =>
      n.id === drag.id ? { ...n, x: Math.max(0, e.clientX - r.left - drag.ox), y: Math.max(0, e.clientY - r.top - drag.oy) } : n
    ))
  }

  const onUp = () => setDrag(null)

  const outputPos = (n) => ({ x: n.x + 80, y: n.y + 18 })
  const inputPos = (n) => ({ x: n.x, y: n.y + 18 })

  const connections = [{ from: 1, to: 2 }, { from: 2, to: 3 }]

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        {Object.entries(types).map(([k, v]) => (
          <button key={k} onClick={() => addNode(k)}
            className="px-3 py-1 text-xs rounded-full border border-gray-300 text-gray-600 hover:bg-gray-100 transition">
            + {v.label}
          </button>
        ))}
      </div>

      <div ref={svgRef} className="relative w-full rounded-xl bg-gray-50 border border-gray-200 overflow-hidden select-none"
        style={{ height: 180 }} onMouseMove={onMove} onMouseUp={onUp} onMouseLeave={onUp}>
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {connections.map((c, i) => {
            const fn = nodes.find(n => n.id === c.from)
            const tn = nodes.find(n => n.id === c.to)
            if (!fn || !tn) return null
            const f = outputPos(fn), t = inputPos(tn)
            const mx = (f.x + t.x) / 2
            return <path key={i} d={`M ${f.x} ${f.y} C ${mx} ${f.y}, ${mx} ${t.y}, ${t.x} ${t.y}`}
              fill="none" stroke="#818cf8" strokeWidth="2" opacity="0.4" />
          })}
        </svg>

        {nodes.map(n => {
          const t = types[n.type]
          return (
            <div key={n.id} onMouseDown={(e) => onDown(e, n.id)}
              className="absolute px-3 py-1.5 rounded-lg cursor-grab active:cursor-grabbing select-none shadow-sm"
              style={{ left: n.x, top: n.y, backgroundColor: t.color + '18', border: `1.5px solid ${t.color}55`, minWidth: 80 }}>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: t.color }} />
                <span className="text-xs font-medium text-gray-700">{n.label}</span>
              </div>
              {n.type === 'process' && <div className="mt-1 text-[10px] text-gray-500 font-mono">42</div>}
              {n.type === 'input' && <div className="flex justify-end mt-1"><div className="w-2 h-2 rounded-full bg-cyan-400" /></div>}
              {n.type === 'process' && <div className="flex justify-between mt-1">
                <div className="w-2 h-2 rounded-full bg-cyan-400" />
                <div className="w-2 h-2 rounded-full bg-purple-400" />
              </div>}
              {n.type === 'output' && <div className="flex justify-start mt-1"><div className="w-2 h-2 rounded-full bg-purple-400" /></div>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
