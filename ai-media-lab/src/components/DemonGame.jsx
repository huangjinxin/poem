import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// =====================================================================
// 1. JSON 驱动配置 — 关卡 / 敌人 / 升级数据全部由 JSON 定义
// =====================================================================
const GAME_CONFIG = {
  levels: [
    { wave: 1, enemies: 5, speed: 1.2, spawnRate: 80, label: '侦察前哨' },
    { wave: 2, enemies: 8, speed: 1.5, spawnRate: 70, label: '小行星带' },
    { wave: 3, enemies: 12, speed: 1.8, spawnRate: 60, label: '敌舰编队' },
    { wave: 4, enemies: 15, speed: 2.0, spawnRate: 50, label: '太空要塞' },
    { wave: 5, enemies: 20, speed: 2.3, spawnRate: 40, label: '最终决战' },
  ],
  upgrades: [
    { id: 'speed', name: '引擎加速', desc: '提升移动速度 20%', icon: '⚡', cost: 100, effect: 0.2, max: 3 },
    { id: 'fireRate', name: '速射火炮', desc: '射速提升 25%', icon: '🔥', cost: 150, effect: 0.25, max: 3 },
    { id: 'shield', name: '能量护盾', desc: '增加护盾 1 层', icon: '🛡️', cost: 200, effect: 1, max: 3 },
    { id: 'damage', name: '穿甲弹头', desc: '伤害提升 30%', icon: '💥', cost: 180, effect: 0.3, max: 3 },
  ],
}

// =====================================================================
// 2. 状态机 — idle / briefing / playing / upgrade / gameover
// =====================================================================
const STATES = ['idle', 'briefing', 'playing', 'upgrade', 'gameover']

// =====================================================================
// 16. 关卡生成器 — 程序化生成敌人波形
// =====================================================================
function generateWave(waveNum) {
  const cfg = GAME_CONFIG.levels[Math.min(waveNum - 1, GAME_CONFIG.levels.length - 1)]
  const enemies = []
  for (let i = 0; i < cfg.enemies; i++) {
    enemies.push({
      x: 50 + Math.random() * 300,
      y: -40 - Math.random() * 100 - i * 30,
      hp: 1 + Math.floor(waveNum / 3),
      speed: cfg.speed * (0.8 + Math.random() * 0.4),
      type: Math.random() > 0.7 ? 'tank' : 'normal',
    })
  }
  return { ...cfg, enemies }
}

// =====================================================================
// 主游戏组件
// =====================================================================
export default function DemonGame({ onBack }) {
  // ---- 状态机 ----
  const [phase, setPhase] = useState('idle')
  const [waveNum, setWaveNum] = useState(1)
  const [score, setScore] = useState(0)
  const [credits, setCredits] = useState(0)
  const [upgradeLevels, setUpgradeLevels] = useState({ speed: 0, fireRate: 0, shield: 0, damage: 0 })
  const [shieldHp, setShieldHp] = useState(0)
  const [stats, setStats] = useState({ kills: 0, waves: 0, damage: 0 })
  const [briefMsg, setBriefMsg] = useState('')
  const [npcMood, setNpcMood] = useState('happy')

  const canvasRef = useRef(null)
  const bgCanvasRef = useRef(null)
  const threeContainerRef = useRef(null)
  const animRef = useRef(null)
  const gameStateRef = useRef(null)
  const audioCtxRef = useRef(null)

  // ---- 13. AI NPC 对话 ----
  const npcLines = {
    idle: '指挥官，欢迎回来！准备好出发了吗？',
    briefing: [
      '任务目标：清除前方星域的敌军势力。',
      '敌军正在集结，我们必须在他们完成部署前出击！',
      '这次任务危险程度很高，建议先升级装备。',
      '收到最新情报，敌方新增了重型装甲单位。',
    ],
    upgrade: '来升级你的飞船吧，我有一些好建议！',
    gameover: '任务结束了…但你的英勇表现将被铭记！',
  }

  // ---- 10. Three.js 3D 背景 ----
  useEffect(() => {
    let scene, camera, renderer, knot, particles, wireframe
    let anim3d

    const init3d = async () => {
      const THREE = await import('three')
      const container = threeContainerRef.current
      if (!container) return

      scene = new THREE.Scene()
      camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 100)
      camera.position.z = 4

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      renderer.setSize(container.clientWidth, container.clientHeight)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      container.appendChild(renderer.domElement)

      const ambient = new THREE.AmbientLight(0xffffff, 0.5)
      scene.add(ambient)
      const light = new THREE.PointLight(0x818cf8, 2, 10)
      light.position.set(2, 3, 4)
      scene.add(light)

      const geo = new THREE.TorusKnotGeometry(0.8, 0.25, 64, 12)
      const mat = new THREE.MeshPhongMaterial({ color: 0x818cf8, emissive: 0x6366f1, emissiveIntensity: 0.3, metalness: 0.5, roughness: 0.3 })
      knot = new THREE.Mesh(geo, mat)
      scene.add(knot)

      const wg = new THREE.TorusKnotGeometry(0.83, 0.28, 64, 12)
      const wm = new THREE.MeshBasicMaterial({ color: 0xa78bfa, wireframe: true, transparent: true, opacity: 0.15 })
      wireframe = new THREE.Mesh(wg, wm)
      scene.add(wireframe)

      const pCount = 800
      const pg = new THREE.BufferGeometry()
      const pos = new Float32Array(pCount * 3)
      for (let i = 0; i < pCount * 3; i += 3) {
        const r = 2 + Math.random() * 3
        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos(2 * Math.random() - 1)
        pos[i] = r * Math.sin(phi) * Math.cos(theta)
        pos[i + 1] = r * Math.sin(phi) * Math.sin(theta)
        pos[i + 2] = r * Math.cos(phi)
      }
      pg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
      const pm = new THREE.PointsMaterial({ color: 0xa78bfa, size: 0.03, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending })
      particles = new THREE.Points(pg, pm)
      scene.add(particles)

      const animate = () => {
        if (knot) { knot.rotation.x += 0.01; knot.rotation.y += 0.015 }
        if (wireframe) { wireframe.rotation.x = knot.rotation.x; wireframe.rotation.y = knot.rotation.y }
        if (particles) { particles.rotation.y += 0.002; particles.rotation.x += 0.001 }
        if (renderer && scene && camera) renderer.render(scene, camera)
        anim3d = requestAnimationFrame(animate)
      }
      animate()
    }

    const onResize = () => {
      const container = threeContainerRef.current
      if (container && camera && renderer) {
        camera.aspect = container.clientWidth / container.clientHeight
        camera.updateProjectionMatrix()
        renderer.setSize(container.clientWidth, container.clientHeight)
      }
    }
    window.addEventListener('resize', onResize)

    if (phase === 'idle' || phase === 'upgrade') init3d()

    return () => {
      if (anim3d) cancelAnimationFrame(anim3d)
      window.removeEventListener('resize', onResize)
      if (renderer) {
        renderer.dispose()
        const container = threeContainerRef.current
        if (container && renderer.domElement.parentElement === container) {
          container.removeChild(renderer.domElement)
        }
      }
    }
  }, [phase])

  // ---- 11. Shader 特效 — 爆炸闪光效果 ----
  const triggerFlash = useCallback(() => {
    const overlay = document.getElementById('shader-overlay')
    if (!overlay) return
    overlay.style.opacity = '0.6'
    overlay.style.transition = 'opacity 0.3s'
    setTimeout(() => { overlay.style.opacity = '0' }, 100)
  }, [])

  // ---- 3/4. 音频系统 — Web Audio + Tone.js ----
  const initAudio = useCallback(async () => {
    if (audioCtxRef.current) return
    try {
      const Tone = await import('tone')
      await Tone.start()
      audioCtxRef.current = Tone
    } catch {
      const ac = new (window.AudioContext || window.webkitAudioContext)()
      audioCtxRef.current = { ctx: ac, fallback: true }
    }
  }, [])

  const playSfx = useCallback((type) => {
    try {
      if (audioCtxRef.current?.fallback) {
        const ac = audioCtxRef.current.ctx
        const osc = ac.createOscillator()
        const gain = ac.createGain()
        osc.connect(gain); gain.connect(ac.destination)
        const now = ac.currentTime
        if (type === 'shoot') {
          osc.type = 'square'; osc.frequency.value = 800
          gain.gain.setValueAtTime(0.1, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1)
          osc.start(now); osc.stop(now + 0.1)
        } else if (type === 'explode') {
          osc.type = 'sawtooth'; osc.frequency.setValueAtTime(200, now); osc.frequency.exponentialRampToValueAtTime(20, now + 0.3)
          gain.gain.setValueAtTime(0.2, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3)
          osc.start(now); osc.stop(now + 0.3)
        } else if (type === 'powerup') {
          osc.type = 'sine'; osc.frequency.setValueAtTime(400, now); osc.frequency.exponentialRampToValueAtTime(800, now + 0.2)
          gain.gain.setValueAtTime(0.15, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3)
          osc.start(now); osc.stop(now + 0.3)
        } else if (type === 'wave') {
          osc.type = 'sine'; osc.frequency.setValueAtTime(300, now); osc.frequency.linearRampToValueAtTime(600, now + 0.5)
          gain.gain.setValueAtTime(0.15, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6)
          osc.start(now); osc.stop(now + 0.6)
        }
      } else if (audioCtxRef.current?.triggerAttackRelease) {
        const Tone = audioCtxRef.current
        if (type === 'shoot') {
          new Tone.Synth({ oscillator: { type: 'square' }, envelope: { attack: 0.01, decay: 0.1, sustain: 0, release: 0.05 } }).toDestination().triggerAttackRelease('C6', '32n')
        } else if (type === 'explode') {
          new Tone.NoiseSynth({ envelope: { attack: 0.01, decay: 0.2, sustain: 0, release: 0.1 } }).toDestination().triggerAttackRelease('8n')
        }
      }
    } catch { /* audio not critical */ }
  }, [])

  // ---- 14. 胜利音效（MIDI 序列）----
  const playFanfare = useCallback(async () => {
    try {
      const Tone = await import('tone')
      await Tone.start()
      const notes = ['C4', 'E4', 'G4', 'C5', 'E5', 'G5', 'C6']
      notes.forEach((n, i) => {
        setTimeout(() => {
          new Tone.Synth({ oscillator: { type: 'triangle' }, envelope: { attack: 0.02, decay: 0.3, sustain: 0, release: 0.2 } }).toDestination().triggerAttackRelease(n, '8n')
        }, i * 100)
      })
    } catch {}
  }, [])

  // ---- 9. 主游戏循环 — Canvas 渲染 ----
  useEffect(() => {
    if (phase !== 'playing') return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    canvas.width = 400; canvas.height = 500

    const gs = {
      player: { x: 200, y: 440, w: 20, h: 20 },
      bullets: [],
      enemies: [],
      particles: [],
      powerups: [],
      score: 0,
      credits: 0,
      kills: 0,
      wave: waveNum,
      frame: 0,
      state: 'playing',
      spawnTimer: 0,
      shotTimer: 0,
      shieldHp: upgradeLevels.shield,
    }
    gameStateRef.current = gs

    const wave = generateWave(waveNum)
    gs.enemies = wave.enemies
    const waveSpeed = wave.speed
    const keys = {}

    const onKey = (e, v) => { keys[e.key] = v }
    window.addEventListener('keydown', e => onKey(e, true))
    window.addEventListener('keyup', e => onKey(e, false))

    const fireRate = 8 - upgradeLevels.fireRate * 2
    const speedBonus = 1 + upgradeLevels.speed * 0.2
    const damageBonus = 1 + upgradeLevels.damage * 0.3

    const draw = () => {
      gs.frame++
      ctx.clearRect(0, 0, 400, 500)

      // ---- 12. 粒子背景（Canvas）----
      for (let i = 0; i < 3; i++) {
        if (gs.particles.length < 80) {
          gs.particles.push({
            x: Math.random() * 400, y: Math.random() * 500,
            vx: (Math.random() - 0.5) * 0.3, vy: -0.3 - Math.random() * 0.5,
            r: Math.random() * 1.5 + 0.5, life: 1, decay: 0.003 + Math.random() * 0.005,
            color: `hsl(${220 + Math.random() * 40}, 70%, 70%)`,
          })
        }
      }

      gs.particles = gs.particles.filter(p => {
        p.x += p.vx; p.y += p.vy; p.life -= p.decay
        if (p.x < -5) p.x = 405; if (p.x > 405) p.x = -5
        if (p.y < -5) p.y = 505; if (p.y > 505) p.y = -5
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2)
        ctx.fillStyle = p.color.replace('hsl', 'hsla').replace(')', `, ${p.life})`)
        ctx.fill()
        return p.life > 0
      })

      // Player movement
      const speed = 3.5 * speedBonus
      if (keys['ArrowLeft'] || keys['a']) gs.player.x -= speed
      if (keys['ArrowRight'] || keys['d']) gs.player.x += speed
      if (keys['ArrowUp'] || keys['w']) gs.player.y -= speed
      if (keys['ArrowDown'] || keys['s']) gs.player.y += speed
      gs.player.x = Math.max(15, Math.min(385, gs.player.x))
      gs.player.y = Math.max(20, Math.min(480, gs.player.y))

      // Auto fire
      gs.shotTimer++
      if (gs.shotTimer >= fireRate) {
        gs.shotTimer = 0
        gs.bullets.push({ x: gs.player.x, y: gs.player.y - 12, vy: -6 * damageBonus })
        playSfx('shoot')
      }
      gs.bullets = gs.bullets.filter(b => b.y > -10).map(b => ({ ...b, y: b.y + b.vy }))

      // Spawn enemies
      gs.spawnTimer++
      if (gs.spawnTimer >= wave.spawnRate && gs.enemies.length < wave.enemies) {
        gs.enemies.push({
          x: 40 + Math.random() * 320, y: -30,
          hp: 1 + Math.floor(waveNum / 3), speed: waveSpeed * (0.8 + Math.random() * 0.4), maxHp: 1 + Math.floor(waveNum / 3),
        })
        gs.spawnTimer = 0
      }

      // Update enemies
      gs.enemies = gs.enemies.filter(e => e.y < 530).map(e => ({
        ...e, y: e.y + e.speed,
        x: e.x + Math.sin(e.y * 0.02) * 0.8,
      }))

      // Collision: bullets → enemies
      for (let i = gs.bullets.length - 1; i >= 0; i--) {
        for (let j = gs.enemies.length - 1; j >= 0; j--) {
          const b = gs.bullets[i], e = gs.enemies[j]
          if (Math.abs(b.x - e.x) < 18 && Math.abs(b.y - e.y) < 18) {
            gs.bullets.splice(i, 1)
            e.hp--
            if (e.hp <= 0) {
              // Explosion particles
              for (let k = 0; k < 15; k++) {
                const a = Math.random() * Math.PI * 2
                const s = 1 + Math.random() * 3
                gs.particles.push({
                  x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
                  r: 2 + Math.random() * 3, life: 1, decay: 0.01 + Math.random() * 0.02,
                  color: `hsl(${30 + Math.random() * 30}, 100%, 60%)`,
                })
              }
              gs.enemies.splice(j, 1)
              gs.score += 10 + waveNum * 5
              gs.credits += 5 + waveNum * 2
              gs.kills++
              triggerFlash()
              playSfx('explode')
              if (Math.random() > 0.8) {
                gs.powerups.push({ x: e.x, y: e.y, type: 'credit' })
                playSfx('powerup')
              }
            }
            break
          }
        }
      }

      // Collision: enemies → player
      for (const e of gs.enemies) {
        if (Math.abs(e.x - gs.player.x) < 20 && Math.abs(e.y - gs.player.y) < 20) {
          if (gs.shieldHp > 0) {
            gs.shieldHp--
          } else {
            gs.state = 'gameover'
          }
          gs.enemies.splice(gs.enemies.indexOf(e), 1)
          for (let k = 0; k < 20; k++) {
            const a = Math.random() * Math.PI * 2; const s = 1 + Math.random() * 4
            gs.particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 2 + Math.random() * 4, life: 1, decay: 0.015 + Math.random() * 0.02, color: `hsl(0, 100%, 60%)` })
          }
          triggerFlash()
          playSfx('explode')
          break
        }
      }

      // Powerups
      gs.powerups = gs.powerups.filter(p => {
        p.y += 0.5
        if (Math.abs(p.x - gs.player.x) < 20 && Math.abs(p.y - gs.player.y) < 20) {
          gs.credits += 20
          playSfx('powerup')
          return false
        }
        return p.y < 510
      })

      // Draw powerups
      gs.powerups.forEach(p => {
        ctx.fillStyle = '#fbbf24'
        ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#fff'; ctx.font = '8px sans-serif'; ctx.textAlign = 'center'
        ctx.fillText('$', p.x, p.y + 3)
      })

      // ---- 1. SVG-style 飞船绘制 (Canvas) ----
      ctx.save()
      ctx.shadowColor = '#818cf8'; ctx.shadowBlur = 15
      ctx.beginPath()
      ctx.moveTo(gs.player.x, gs.player.y - 18)
      ctx.lineTo(gs.player.x - 14, gs.player.y + 12)
      ctx.lineTo(gs.player.x, gs.player.y + 4)
      ctx.lineTo(gs.player.x + 14, gs.player.y + 12)
      ctx.closePath()
      ctx.fillStyle = '#818cf8'
      ctx.fill()
      ctx.restore()

      // Shield
      if (gs.shieldHp > 0) {
        ctx.beginPath(); ctx.arc(gs.player.x, gs.player.y, 22, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(129, 140, 248, ${0.3 + 0.2 * Math.sin(gs.frame * 0.05)})`
        ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([])
      }

      // Draw bullets
      ctx.fillStyle = '#22d3ee'
      gs.bullets.forEach(b => {
        ctx.beginPath(); ctx.arc(b.x, b.y, 3, 0, Math.PI * 2); ctx.fill()
      })

      // Draw enemies
      gs.enemies.forEach(e => {
        ctx.save()
        ctx.shadowColor = '#f87171'; ctx.shadowBlur = 8
        ctx.beginPath()
        ctx.moveTo(e.x, e.y + 14); ctx.lineTo(e.x - 12, e.y - 10); ctx.lineTo(e.x + 12, e.y - 10)
        ctx.closePath()
        ctx.fillStyle = e.hp > 1 ? '#fb923c' : '#f87171'
        ctx.fill()
        ctx.restore()
        if (e.hp > 1) {
          ctx.fillStyle = '#fff'; ctx.font = '7px sans-serif'; ctx.textAlign = 'center'
          ctx.fillText('❤️'.repeat(e.hp), e.x, e.y - 14)
        }
      })

      // ---- 5. CSS 风格 HUD (Canvas绘制) ----
      ctx.fillStyle = 'rgba(255,255,255,0.9)'
      ctx.font = 'bold 14px monospace'; ctx.textAlign = 'left'
      ctx.fillText(`分数 ${gs.score}`, 10, 22)
      ctx.textAlign = 'right'
      ctx.fillText(`波次 ${gs.wave}`, 390, 22)

      // Shield bar
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(10, 32, 100, 8)
      ctx.fillStyle = '#818cf8'
      ctx.fillRect(10, 32, 33 * (gs.shieldHp), 8)

      // Update React state periodically
      setScore(gs.score)
      setCredits(gs.credits)
      setStats(s => ({ ...s, kills: gs.kills, damage: gs.kills * 10 }))
      setShieldHp(gs.shieldHp)

      // Check win
      if (gs.enemies.length === 0 && gs.bullets.length === 0) {
        const remaining = gs.enemies.filter(e => e.y < 490)
        if (remaining.length === 0) {
          gs.state = 'won'
        }
      }

      // Game state transitions
      if (gs.state === 'gameover') {
        setStats(s => ({ ...s, waves: waveNum }))
        setPhase('gameover')
        playFanfare()
        return
      }
      if (gs.state === 'won') {
        setStats(s => ({ ...s, waves: waveNum }))
        if (waveNum >= 5) {
          setPhase('gameover')
          playFanfare()
          return
        }
        setWaveNum(w => w + 1)
        setPhase('upgrade')
        playSfx('wave')
        return
      }

      animRef.current = requestAnimationFrame(draw)
    }

    gs.particles = []
    for (let i = 0; i < 50; i++) {
      gs.particles.push({
        x: Math.random() * 400, y: Math.random() * 500,
        vx: (Math.random() - 0.5) * 0.3, vy: -0.3 - Math.random() * 0.5,
        r: Math.random() * 1.5 + 0.5, life: 1, decay: 0.003 + Math.random() * 0.005,
        color: `hsl(${220 + Math.random() * 40}, 70%, 70%)`,
      })
    }

    initAudio()
    draw()

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKey)
    }
  }, [phase, waveNum, upgradeLevels])

  // ---- 15. 时间轴 — 开场动画 ----
  const [introPhase, setIntroPhase] = useState(0)
  useEffect(() => {
    if (phase !== 'idle') return
    const timeline = [0, 0.5, 1, 1.5, 2]
    setIntroPhase(0)
    timeline.forEach((t, i) => {
      setTimeout(() => setIntroPhase(i), t * 1000)
    })
  }, [phase])

  // ---- 7. 升级节点系统 ----
  const buyUpgrade = (id) => {
    const upg = GAME_CONFIG.upgrades.find(u => u.id === id)
    if (!upg) return
    const level = upgradeLevels[id]
    if (level >= upg.max) return
    const cost = upg.cost * (level + 1)
    if (credits < cost) return
    setCredits(c => c - cost)
    setUpgradeLevels(prev => ({ ...prev, [id]: level + 1 }))
    playSfx('powerup')
  }

  // ---- 视图渲染 ----
  const renderScene = () => {
    switch (phase) {
      // ===== IDLE / 标题画面 =====
      case 'idle':
        return (
          <div className="relative w-full h-full flex flex-col items-center justify-center">
            {/* 3D背景由 ThreeContainer 渲染 */}
            <motion.div initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} className="text-center z-10">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-100 border border-indigo-300 mb-6">
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
                <span className="text-xs font-semibold text-indigo-700">⭐ {GAME_CONFIG.levels.length} 波次挑战</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-black mb-4 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-transparent bg-clip-text">
                STAR DEFENDER
              </h1>
              <p className="text-gray-500 text-sm mb-8">整合 16 项 Web 多媒体技术的太空射击游戏</p>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={async () => { await initAudio(); setPhase('briefing'); setNpcMood('happy'); setBriefMsg(npcLines.briefing[0]) }}
                className="px-10 py-4 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold text-lg shadow-xl shadow-indigo-200/50 hover:shadow-indigo-300/50 transition">
                ✦ 开始任务
              </motion.button>
            </motion.div>
            {/* 15. 时间轴动画指示 */}
            <motion.div className="absolute bottom-8 flex gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}>
              {[0, 1, 2, 3, 4].map(i => (
                <div key={i} className={`w-2 h-2 rounded-full transition-all duration-500 ${introPhase >= i ? 'bg-indigo-400 scale-125' : 'bg-gray-300'}`} />
              ))}
            </motion.div>
          </div>
        )

      // ===== BRIEFING / AI NPC 对话 =====
      case 'briefing':
        return (
          <div className="w-full h-full flex flex-col items-center justify-center p-8">
            <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex flex-col items-center gap-4 mb-6">
              {/* 13. AI NPC SVG表情 */}
              <svg viewBox="0 0 100 100" className="w-20 h-20">
                <circle cx="50" cy="50" r="45" fill="#818cf818" stroke="#818cf8" strokeWidth="2" />
                {npcMood === 'happy' && <>
                  <text x="50" y="42" textAnchor="middle" fontSize="14" fill="#818cf8" fontFamily="monospace" fontWeight="bold">^_^</text>
                  <ellipse cx="50" cy="60" rx="10" ry="6" fill="none" stroke="#818cf8" strokeWidth="1.5" />
                </>}
              </svg>
              <div className="text-sm font-bold text-indigo-600">任务控制中心</div>
            </motion.div>
            <motion.div key={briefMsg} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center text-gray-700 mb-8 max-w-md text-sm leading-relaxed">
              {briefMsg}
            </motion.div>
            <div className="flex gap-3">
              <button onClick={() => { const idx = Math.floor(Math.random() * npcLines.briefing.length); setBriefMsg(npcLines.briefing[idx]); setNpcMood(Math.random() > 0.5 ? 'happy' : 'thinking') }}
                className="px-4 py-2 rounded-xl bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200 text-sm">再说一遍</button>
              <button onClick={() => { setPhase('playing'); playSfx('wave') }}
                className="px-6 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold text-sm shadow-lg">出发！</button>
            </div>
          </div>
        )

      // ===== PLAYING / 主游戏 =====
      case 'playing':
        return (
          <div className="relative w-full h-full">
            <canvas ref={canvasRef} className="w-full h-full rounded-xl border-2 border-indigo-200" style={{ height: 500 }} />
            <div id="shader-overlay" className="absolute inset-0 pointer-events-none bg-white opacity-0 rounded-xl" style={{ transition: 'opacity 0.3s' }} />
            {/* 11. Shader 闪白效果 */}
          </div>
        )

      // ===== UPGRADE / 升级节点系统 =====
      case 'upgrade':
        return (
          <div className="w-full h-full p-6 overflow-y-auto">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-700 border border-green-300 text-xs mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />波次 {waveNum - 1} 完成
              </div>
              <div className="text-2xl font-bold text-gray-800">飞船升级</div>
              <div className="text-sm text-gray-500 mt-1">可用资金: <span className="font-bold text-yellow-600">{credits}</span></div>
              {/* 13. NPC 提示 */}
              <div className="text-xs text-gray-400 mt-1">{npcLines.upgrade}</div>
            </motion.div>
            {/* 12. 节点系统 */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {GAME_CONFIG.upgrades.map(upg => {
                const level = upgradeLevels[upg.id]
                const maxed = level >= upg.max
                const cost = upg.cost * (level + 1)
                const canBuy = credits >= cost && !maxed
                return (
                  <motion.div key={upg.id} whileHover={{ scale: 1.02 }}
                    className={`p-4 rounded-xl border-2 transition cursor-pointer ${maxed ? 'border-emerald-300 bg-emerald-50' : canBuy ? 'border-indigo-300 bg-white hover:shadow-md' : 'border-gray-200 bg-gray-50 opacity-60'}`}
                    onClick={() => buyUpgrade(upg.id)}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xl">{upg.icon}</span>
                      <div className="flex gap-0.5">
                        {Array.from({ length: upg.max }, (_, i) => (
                          <div key={i} className={`w-2.5 h-2.5 rounded-full ${i < level ? 'bg-indigo-400' : 'bg-gray-200'}`} />
                        ))}
                      </div>
                    </div>
                    <div className="text-sm font-bold text-gray-800">{upg.name}</div>
                    <div className="text-[10px] text-gray-500 mb-2">{upg.desc}</div>
                    {!maxed && <div className="text-xs font-bold text-yellow-600">{cost}💰</div>}
                    {maxed && <div className="text-xs font-bold text-emerald-600">✅ 已满级</div>}
                  </motion.div>
                )
              })}
            </div>
            <div className="flex gap-3 justify-center">
              <button onClick={() => { setPhase('playing'); playSfx('wave') }}
                className="px-6 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold text-sm shadow-lg">继续战斗</button>
            </div>
          </div>
        )

      // ===== GAMEOVER / 结果数据可视化 =====
      case 'gameover':
        return (
          <div className="w-full h-full p-6 flex flex-col items-center justify-center">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center mb-6">
              <div className="text-5xl mb-2">{waveNum >= 5 ? '🏆' : '💫'}</div>
              <div className="text-2xl font-black text-gray-800">{waveNum >= 5 ? '任务完成！' : '任务结束'}</div>
              <div className="text-sm text-gray-500 mt-1">你成功完成了 {stats.waves} 波战斗</div>
            </motion.div>
            {/* 14. 数据可视化统计 */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="w-full max-w-xs mb-6">
              <div className="text-xs font-semibold text-gray-500 mb-3 text-center">战斗统计</div>
              {[
                { label: '击杀数', value: stats.kills, max: Math.max(stats.kills, 10), color: 'bg-indigo-400' },
                { label: '波次', value: stats.waves, max: GAME_CONFIG.levels.length, color: 'bg-purple-400' },
                { label: '总伤害', value: stats.damage, max: Math.max(stats.damage, 100), color: 'bg-pink-400' },
                { label: '最终得分', value: score, max: Math.max(score, 100), color: 'bg-yellow-400' },
              ].map(row => (
                <div key={row.label} className="mb-2">
                  <div className="flex justify-between text-xs text-gray-600 mb-0.5">
                    <span>{row.label}</span><span className="font-bold">{row.value}</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, (row.value / row.max) * 100)}%` }}
                      transition={{ duration: 1, delay: 0.5 }} className={`h-full rounded-full ${row.color}`} />
                  </div>
                </div>
              ))}
            </motion.div>
            <div className="flex gap-3">
              <button onClick={() => { setWaveNum(1); setScore(0); setCredits(0); setUpgradeLevels({ speed: 0, fireRate: 0, shield: 0, damage: 0 }); setStats({ kills: 0, waves: 0, damage: 0 }); setPhase('idle') }}
                className="px-6 py-2 rounded-xl bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200 text-sm">返回主菜单</button>
              <button onClick={onBack}
                className="px-6 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold text-sm shadow-lg">返回实验室</button>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen relative bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* 10. Three.js 3D 背景 */}
      <div ref={threeContainerRef} className="fixed inset-0 z-0 pointer-events-none" style={{ opacity: phase === 'idle' || phase === 'upgrade' ? 0.4 : 0.15 }} />

      <div className="relative z-10 max-w-lg mx-auto px-4 py-6">
        {/* 返回按钮 */}
        <div className="flex items-center justify-between mb-4">
          <button onClick={onBack}
            className="text-xs px-3 py-1.5 rounded-lg bg-white/80 border border-gray-200 text-gray-600 hover:bg-gray-100 shadow-sm">
            ← 返回实验室
          </button>
          <div className="text-[10px] text-gray-400 font-mono">
            {phase === 'playing' && `波次 ${waveNum}/${GAME_CONFIG.levels.length}`}
            {phase === 'idle' && '按 Enter 开始'}
            {phase === 'gameover' && 'GAME OVER'}
          </div>
        </div>

        {/* 游戏主区域 */}
        <motion.div layout className="bg-white/90 backdrop-blur-sm rounded-2xl border border-indigo-200 shadow-xl overflow-hidden"
          style={{ minHeight: 520 }}>
          <AnimatePresence mode="wait">
            <motion.div key={phase} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full" style={{ minHeight: 520 }}>
              {renderScene()}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* 游戏中 HUD */}
        {phase === 'playing' && (
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mt-4 grid grid-cols-4 gap-2">
            {[
              { label: '分数', value: score, color: 'text-indigo-600' },
              { label: '波次', value: `${waveNum}/${GAME_CONFIG.levels.length}`, color: 'text-purple-600' },
              { label: '护盾', value: '🛡️'.repeat(Math.max(0, shieldHp)) || '无', color: 'text-cyan-600' },
              { label: '资金', value: `${credits}💰`, color: 'text-yellow-600' },
            ].map(item => (
              <div key={item.label} className="bg-white/80 rounded-xl p-2 border border-gray-200 text-center shadow-sm">
                <div className="text-[10px] text-gray-500">{item.label}</div>
                <div className={`text-sm font-bold ${item.color}`}>{item.value}</div>
              </div>
            ))}
          </motion.div>
        )}

        {/* 底部操作提示 */}
        {phase === 'playing' && (
          <div className="mt-3 text-center text-[10px] text-gray-400">
            方向键 / WASD 移动 · 自动射击 · 击败所有敌人进入下一波
          </div>
        )}
      </div>
    </div>
  )
}
