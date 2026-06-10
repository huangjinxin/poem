import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GameEngine from './GameEngine'
import GameNodes from './GameNodes'
import { ThreeDBackground, ShaderOverlay } from './GameEffects'
import { initAudio, playShoot, playExplode, playPowerup, playLevelUp, playBossWarn, playNova, playClick, startBGM, stopBGM } from './GameAudio'
import { WAVES, DIMENSIONS, NPC_LINES, NPC_MOODS, SKILL_NODES } from './GameConfig'

export default function CodeDimension({ onBack }) {
  const [phase, setPhase] = useState('idle')
  const [dimIdx, setDimIdx] = useState(0)
  const [waveNum, setWaveNum] = useState(0)
  const [stats, setStats] = useState({ score: 0, kills: 0, credits: 0, combo: 0, shield: 0, hp: 100, maxHp: 100 })
  const [ownedSkills, setOwnedSkills] = useState({})
  const [ready, setReady] = useState(false)
  const [npcState, setNpcState] = useState({ mood: 'idle', msg: '欢迎来到代码维度！', eye: '◡', moodColor: '#818cf8' })
  const [gameData, setGameData] = useState({ score: 0, kills: 0, credits: 0, combo: 0, wave: 1, enemyCount: 0 })

  const canvasRef = useRef(null)
  const engineRef = useRef(null)
  const animRef = useRef(null)
  const [shaderActive, setShaderActive] = useState(false)
  const [flashActive, setFlashActive] = useState(false)

  const npcSay = useCallback((pool, mood) => {
    const lines = NPC_LINES[pool] || NPC_LINES.idle
    const msg = lines[Math.floor(Math.random() * lines.length)]
    const m = NPC_MOODS[mood] || NPC_MOODS.idle
    setNpcState({ mood, msg, eye: m.eyes, moodColor: m.color })
  }, [])

  // ---- 引擎回调 ----
  const cb = useMemo(() => ({
    onShoot: () => playShoot(),
    onKill: (e) => { playExplode(); if (Math.random() > 0.8) npcSay('battle', ['happy','excited'][Math.floor(Math.random()*2)]) },
    onBossKill: () => { playLevelUp(); npcSay('excited','excited'); setShaderActive(true); setTimeout(()=>setShaderActive(false),2000) },
    onPlayerHit: () => { setFlashActive(true); setTimeout(()=>setFlashActive(false),100) },
    onPickup: () => { playPowerup(); npcSay('pickup','happy') },
    onWaveClear: () => {
      const next = waveNum + 1
      if (next >= WAVES.length) { setPhase('gameover'); stopBGM(); npcSay('gameover','sad') }
      else { setWaveNum(next); setPhase('nodes'); playLevelUp(); npcSay('levelup','happy') }
    },
    onGameOver: () => { stopBGM(); npcSay('gameover','sad') },
    onNova: () => { playNova(); setShaderActive(true); setTimeout(()=>setShaderActive(false),300) },
  }), [waveNum, npcSay])

  // ---- 初始化引擎（canvas 就绪后执行） ----
  useEffect(() => {
    if (phase !== 'playing' || ready) return
    const canvas = canvasRef.current
    if (!canvas) return

    const engine = new GameEngine(canvas, cb)
    engine.waveIndex = 0
    engine.loadWave(WAVES[0])
    engineRef.current = engine
    setReady(true)
    startBGM(100)
    npcSay('battle', 'battle')

    return () => {
      stopBGM()
      if (animRef.current) cancelAnimationFrame(animRef.current)
      engineRef.current = null
      setReady(false)
    }
  }, [phase])

  // ---- 游戏循环 ----
  useEffect(() => {
    if (phase !== 'playing' || !ready) return
    const engine = engineRef.current
    if (!engine) return

    const loop = () => {
      const dim = DIMENSIONS[dimIdx] || DIMENSIONS[0]
      engine.update(engine.keys, dim)
      engine.render(engine.ctx, dim)
      const s = engine.getState()
      setStats(s)
      setGameData({ score: s.score, kills: s.kills, credits: s.credits, combo: s.combo, wave: s.wave, enemyCount: s.enemyCount })
      animRef.current = requestAnimationFrame(loop)
    }
    loop()

    return () => { if (animRef.current) cancelAnimationFrame(animRef.current) }
  }, [phase, ready, dimIdx])

  // ---- 加载下一波 ----
  useEffect(() => {
    if (phase !== 'playing' || !ready) return
    const engine = engineRef.current
    if (!engine) return

    if (waveNum > 0) setDimIdx(waveNum % DIMENSIONS.length)

    engine.waveIndex = waveNum
    engine.loadWave(WAVES[Math.min(waveNum, WAVES.length - 1)])
    engine.state = 'playing'

    engine.fireRate = Math.max(3, 8 - (ownedSkills.rapid || 0) * 3)
    engine.damage = 1
    engine.hasSpread = (ownedSkills.spread || 0) > 0
    engine.hasPierce = (ownedSkills.pierce || 0) > 0
    engine.hasNova = (ownedSkills.nova || 0) > 0
    engine.hasFreeze = (ownedSkills.freeze || 0) > 0
    engine.hasBeam = (ownedSkills.beam || 0) > 0
    engine.absorbEnabled = (ownedSkills.absorb || 0) > 0
    engine.player.shield = ownedSkills.shield || 0
    engine.player.hp = engine.player.maxHp

    const wave = WAVES[Math.min(waveNum, WAVES.length - 1)]
    if (wave.boss) {
      setTimeout(() => { engine.spawnBoss(wave.boss); playBossWarn(); npcSay('boss','battle') }, 1500)
    }
  }, [phase, ready, waveNum])

  const startGame = useCallback(async () => {
    await initAudio()
    setWaveNum(0)
    setOwnedSkills({})
    setStats({ score: 0, kills: 0, credits: 0, combo: 0, shield: 0, hp: 100, maxHp: 100 })
    setGameData({ score: 0, kills: 0, credits: 0, combo: 0, wave: 1, enemyCount: 0 })
    setDimIdx(0)
    setReady(false)
    setPhase('playing')
    npcSay('idle', 'idle')
  }, [npcSay])

  const buySkill = useCallback((skillId) => {
    const skill = SKILL_NODES.find(s => s.id === skillId)
    if (!skill) return
    const lv = ownedSkills[skillId] || 0
    if (lv >= skill.maxLv) return
    const cost = skill.cost[lv]
    if ((stats.credits || 0) < cost) return
    setStats(s => ({ ...s, credits: s.credits - cost }))
    setOwnedSkills(prev => ({ ...prev, [skillId]: lv + 1 }))
    playClick()
    npcSay('excited','excited')
    const engine = engineRef.current
    if (engine) {
      if (skillId === 'rapid') engine.fireRate = Math.max(3, 8 - (lv + 1) * 3)
      if (skillId === 'spread') engine.hasSpread = true
      if (skillId === 'pierce') engine.hasPierce = true
      if (skillId === 'nova') engine.hasNova = true
      if (skillId === 'freeze') engine.hasFreeze = true
      if (skillId === 'beam') engine.hasBeam = true
      if (skillId === 'absorb') engine.absorbEnabled = true
      if (skillId === 'shield') engine.player.shield = lv + 1
    }
  }, [ownedSkills, stats.credits, npcSay])

  const continueGame = useCallback(() => { setPhase('playing'); setReady(false); npcSay('battle','battle') }, [npcSay])
  const restartGame = useCallback(() => { stopBGM(); setPhase('idle') }, [])

  // ---- 15. 数据可视化 ----
  const DataBar = ({ label, value, max, color }) => (
    <div className="mb-1.5">
      <div className="flex justify-between text-[10px] text-gray-500 mb-0.5">
        <span>{label}</span><span className="font-mono font-bold text-gray-700">{value}</span>
      </div>
      <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, (value / max) * 100)}%` }}
          transition={{ duration: 0.5 }} className={`h-full rounded-full ${color}`} />
      </div>
    </div>
  )

  const dc = DIMENSIONS[dimIdx] || DIMENSIONS[0]

  const renderScene = () => {
    switch (phase) {
      case 'idle':
        return (
          <div className="flex flex-col items-center justify-center h-full p-8" style={{ minHeight: 520 }}>
            <ThreeDBackground visible={true} />
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center z-10">
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                className="w-20 h-20 mx-auto mb-6 rounded-full border-2 border-indigo-400 flex items-center justify-center">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 animate-pulse" />
              </motion.div>
              <h1 className="text-4xl md:text-6xl font-black mb-2 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 text-transparent bg-clip-text">
                CODE DIMENSION
              </h1>
              <p className="text-sm text-gray-500 mb-2 font-mono">AI NATIVE · INTERACTIVE · GAME</p>
              <p className="text-xs text-gray-400 mb-8 max-w-xs mx-auto">在由 AI 实时生成的数字宇宙中，收集数据碎片，击败混沌病毒，探索无限维度。</p>
              <svg className="w-48 h-8 mx-auto mb-6 opacity-30" viewBox="0 0 200 20">
                <path d="M0,10 Q25,0 50,10 T100,10 T150,10 T200,10" fill="none" stroke="#818cf8" strokeWidth="1">
                  <animate attributeName="d" values="M0,10 Q25,0 50,10 T100,10 T150,10 T200,10;M0,8 Q25,18 50,8 T100,8 T150,8 T200,8;M0,10 Q25,0 50,10 T100,10 T150,10 T200,10" dur="3s" repeatCount="indefinite" />
                </path>
              </svg>
              <button onClick={startGame}
                className="px-10 py-4 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold text-lg shadow-xl shadow-indigo-200/50 hover:shadow-indigo-300/50 transition hover:scale-105 active:scale-95">
                ✦ 进入代码维度
              </button>
              <div className="mt-4"><button onClick={onBack} className="text-xs text-gray-400 hover:text-gray-600 underline">返回实验室</button></div>
            </motion.div>
          </div>
        )

      case 'playing':
        return (
          <div className="relative">
            {shaderActive && <ShaderOverlay active={true} />}
            {flashActive && <div className="absolute inset-0 bg-white z-10 pointer-events-none" style={{ opacity: 0.3 }} />}
            <canvas ref={canvasRef} className="w-full rounded-xl border-2 border-indigo-200" style={{ height: 500 }} />
            <div className="absolute top-3 left-3 right-3 flex justify-between pointer-events-none z-20">
              <svg width="120" height="20" className="drop-shadow-lg">
                <rect x="0" y="4" width="120" height="12" rx="6" fill="rgba(0,0,0,0.5)" />
                <rect x="2" y="6" width={116 * Math.max(0, stats.hp / stats.maxHp)} height="8" rx="4" fill={stats.hp > 30 ? '#34d399' : '#f87171'} />
                <text x="60" y="14" textAnchor="middle" fill="#fff" fontSize="8" fontFamily="monospace">{Math.ceil(stats.hp)}/{stats.maxHp}</text>
              </svg>
              {stats.shield > 0 && (
                <svg width="60" height="20" className="drop-shadow-lg">
                  <rect x="0" y="4" width="60" height="12" rx="6" fill="rgba(0,0,0,0.5)" />
                  <rect x="2" y="6" width={56 * Math.min(1, stats.shield / 3)} height="8" rx="4" fill="#818cf8" />
                  <text x="30" y="14" textAnchor="middle" fill="#fff" fontSize="8" fontFamily="monospace">🛡️{stats.shield}</text>
                </svg>
              )}
              <div className="text-xs font-bold font-mono text-indigo-600 drop-shadow-lg">{gameData.score}</div>
            </div>
            <motion.div className="absolute bottom-20 right-3 z-20 pointer-events-none"
              animate={{ y: [0, -4, 0] }} transition={{ duration: 2, repeat: Infinity }}>
              <svg viewBox="0 0 40 40" className="w-10 h-10 drop-shadow-lg">
                <circle cx="20" cy="20" r="17" fill={npcState.moodColor + '33'} stroke={npcState.moodColor} strokeWidth="1.5" />
                <text x="20" y="22" textAnchor="middle" fontSize="11" fill={npcState.moodColor} fontFamily="monospace" fontWeight="bold">{npcState.eye}</text>
                <circle cx="13" cy="23" r="2.5" fill={npcState.moodColor + '44'} />
                <circle cx="27" cy="23" r="2.5" fill={npcState.moodColor + '44'} />
              </svg>
            </motion.div>
          </div>
        )

      case 'nodes':
        return (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4" style={{ minHeight: 520 }}>
            <div className="text-center mb-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-700 border border-green-300 text-xs mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />波次 {waveNum} 完成！
              </div>
              <div className="text-xs text-gray-500">选择技能升级，准备下一波战斗</div>
            </div>
            <GameNodes credits={stats.credits || 0} ownedSkills={ownedSkills} onBuy={buySkill} onClose={continueGame} />
            <div className="mt-4 p-3 rounded-xl bg-gray-50 border border-gray-200">
              <div className="text-xs font-semibold text-gray-500 mb-2">战斗统计</div>
              <DataBar label="击杀" value={stats.kills || 0} max={Math.max(stats.kills || 0, 10)} color="bg-indigo-400" />
              <DataBar label="得分" value={stats.score || 0} max={Math.max(stats.score || 0, 100)} color="bg-purple-400" />
              <DataBar label="连击" value={stats.combo || 0} max={Math.max(stats.combo || 0, 5)} color="bg-yellow-400" />
              <DataBar label="维度" value={dimIdx + 1} max={DIMENSIONS.length} color="bg-cyan-400" />
            </div>
            <button onClick={continueGame} className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold shadow-lg">▶ 继续战斗</button>
          </motion.div>
        )

      case 'gameover':
        return (
          <div className="flex flex-col items-center justify-center p-8" style={{ minHeight: 520 }}>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center">
              <div className="text-5xl mb-3">{waveNum >= WAVES.length - 1 ? '🏆' : '💫'}</div>
              <h2 className="text-2xl font-black text-gray-800 mb-1">{waveNum >= WAVES.length - 1 ? '维度突破成功！' : '连接中断'}</h2>
              <p className="text-sm text-gray-500 mb-6">在 {DIMENSIONS[dimIdx]?.name || '数字'} 维度中击败了 {stats.kills || 0} 个敌人</p>
              <div className="w-64 mb-6">
                <DataBar label="击杀数" value={stats.kills || 0} max={Math.max(stats.kills || 0, 20)} color="bg-indigo-400" />
                <DataBar label="最高连击" value={stats.combo || 0} max={Math.max(stats.combo || 0, 10)} color="bg-purple-400" />
                <DataBar label="总得分" value={stats.score || 0} max={Math.max(stats.score || 0, 500)} color="bg-pink-400" />
                <DataBar label="波次到达" value={waveNum + 1} max={WAVES.length} color="bg-emerald-400" />
                <DataBar label="技能数" value={Object.keys(ownedSkills).length} max={SKILL_NODES.length} color="bg-yellow-400" />
              </div>
              <div className="flex items-center gap-3 mb-6 p-3 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200">
                <svg viewBox="0 0 40 40" className="w-10 h-10 flex-shrink-0">
                  <circle cx="20" cy="20" r="17" fill={npcState.moodColor + '33'} stroke={npcState.moodColor} strokeWidth="1.5" />
                  <text x="20" y="22" textAnchor="middle" fontSize="11" fill={npcState.moodColor} fontFamily="monospace" fontWeight="bold">{npcState.eye}</text>
                </svg>
                <div className="text-xs text-gray-600">{npcState.msg}</div>
              </div>
              <div className="flex gap-3 justify-center">
                <button onClick={restartGame} className="px-6 py-2 rounded-xl bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200 text-sm">⟳ 重新开始</button>
                <button onClick={onBack} className="px-6 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold text-sm shadow-lg">返回实验室</button>
              </div>
            </motion.div>
          </div>
        )

      default: return null
    }
  }

  return (
    <div className="min-h-screen relative bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <div className="relative z-10 max-w-lg mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <button onClick={phase === 'playing' ? () => { stopBGM(); setPhase('gameover') } : onBack}
            className="text-xs px-3 py-1.5 rounded-lg bg-white/80 border border-gray-200 text-gray-600 hover:bg-gray-100 shadow-sm">
            ← {phase === 'playing' ? '结束' : '返回'}
          </button>
          <div className="text-[10px] text-gray-400 font-mono">
            {phase === 'playing' && `WAVE ${waveNum + 1}/${WAVES.length}`}
            {phase === 'idle' && 'DIMENSION 0'}
            {phase === 'gameover' && 'GAME OVER'}
            {phase === 'nodes' && 'UPGRADE'}
          </div>
        </div>

        <motion.div layout className="bg-white/90 backdrop-blur-sm rounded-2xl border border-indigo-200 shadow-xl overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div key={phase} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {renderScene()}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {phase === 'playing' && (
          <>
            <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mt-3 grid grid-cols-4 gap-2">
              {[
                { label: '击杀', value: gameData.kills, color: 'text-indigo-600' },
                { label: '连击', value: gameData.combo > 2 ? `x${gameData.combo}` : '-', color: gameData.combo > 2 ? 'text-yellow-600' : 'text-gray-400' },
                { label: '敌人', value: gameData.enemyCount, color: 'text-red-500' },
                { label: '资金', value: `${gameData.credits}💰`, color: 'text-yellow-600' },
              ].map((item, i) => (
                <div key={i} className="bg-white/80 rounded-xl p-2 border border-gray-200 text-center shadow-sm">
                  <div className="text-[9px] text-gray-500">{item.label}</div>
                  <div className={`text-sm font-bold ${item.color}`}>{item.value}</div>
                </div>
              ))}
            </motion.div>
            <div className="mt-2 text-center text-[9px] text-gray-400">WASD/方向键移动 · 自动射击 · Q/Nova W/Freeze E/Beam</div>
          </>
        )}
      </div>
      {phase === 'gameover' && <ShaderOverlay active={true} />}
    </div>
  )
}

