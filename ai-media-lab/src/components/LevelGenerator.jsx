import { useState, useCallback } from 'react'

const TILES = {
  floor: { color: '#e0e7ff', char: '·', label: '地面' },
  wall: { color: '#818cf8', char: '▨', label: '墙壁' },
  obstacle: { color: '#f87171', char: 'X', label: '障碍' },
  treasure: { color: '#fbbf24', char: '$', label: '宝藏' },
  start: { color: '#34d399', char: '@', label: '起点' },
  exit: { color: '#60a5fa', char: 'E', label: '出口' },
}

function genLevel(w, h) {
  const grid = Array.from({ length: h }, () => Array(w).fill('floor'))

  for (let x = 0; x < w; x++) { grid[0][x] = 'wall'; grid[h - 1][x] = 'wall' }
  for (let y = 0; y < h; y++) { grid[y][0] = 'wall'; grid[y][w - 1] = 'wall' }

  const rooms = 2 + Math.floor(Math.random() * 4)
  for (let i = 0; i < rooms; i++) {
    const rw = 3 + Math.floor(Math.random() * 4), rh = 3 + Math.floor(Math.random() * 4)
    const rx = 2 + Math.floor(Math.random() * (w - rw - 3)), ry = 2 + Math.floor(Math.random() * (h - rh - 3))
    for (let y = ry; y < ry + rh; y++) {
      for (let x = rx; x < rx + rw; x++) {
        if (y > 0 && y < h - 1 && x > 0 && x < w - 1) {
          grid[y][x] = (x === rx || x === rx + rw - 1 || y === ry || y === ry + rh - 1) && Math.random() > 0.3 ? 'wall' : 'floor'
        }
      }
    }
    const dx = rx + Math.floor(rw / 2), dy = ry + rh - 1
    if (dy < h - 1) grid[dy][dx] = 'floor'
  }

  for (let i = 0; i < 4; i++) {
    let cx = 2 + Math.floor(Math.random() * (w - 4)), cy = 2 + Math.floor(Math.random() * (h - 4))
    for (let j = 0; j < 3 + Math.floor(Math.random() * 4); j++) {
      if (cx > 0 && cx < w - 1 && cy > 0 && cy < h - 1) grid[cy][cx] = 'floor'
      Math.random() > 0.5 ? cx++ : cy++
    }
  }

  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (grid[y][x] === 'floor') {
        if (Math.random() > 0.92) grid[y][x] = 'obstacle'
        if (Math.random() > 0.95) grid[y][x] = 'treasure'
      }

  grid[1][1] = 'start'
  grid[h - 2][w - 2] = 'exit'
  return grid
}

export default function LevelGenerator() {
  const [level, setLevel] = useState(() => genLevel(16, 10))
  const [seed, setSeed] = useState(() => Date.now())

  const regenerate = useCallback(() => {
    setLevel(genLevel(16, 10))
    setSeed(Date.now())
  }, [])

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="text-xs text-gray-500 font-mono">地图 16×10 · 种子 {seed % 10000}</div>
        <button onClick={regenerate} className="cyber-button text-sm">✦ 随机生成</button>
      </div>

      <div className="overflow-x-auto">
        <div className="inline-grid gap-[1px] border-2 border-indigo-200 rounded-lg overflow-hidden" style={{ gridTemplateColumns: `repeat(${level[0]?.length || 16}, 1fr)` }}>
          {level.flat().map((tile, i) => {
            const t = TILES[tile] || TILES.floor
            return (
              <div key={`${seed}-${i}`} className="aspect-square flex items-center justify-center text-[9px]"
                style={{ backgroundColor: t.color, minWidth: 20, opacity: tile === 'floor' ? 0.7 : 1 }}>
                <span style={{ color: tile === 'wall' ? '#fff' : tile === 'floor' ? '#a5b4fc' : '#fff' }}>{t.char}</span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mt-3 text-[10px] text-gray-500">
        {Object.entries(TILES).map(([k, v]) => (
          <div key={k} className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-sm border border-gray-300" style={{ backgroundColor: v.color }} />
            <span>{v.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
