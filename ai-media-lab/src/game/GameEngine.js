// =====================================================================
// Code Dimension — Canvas 游戏引擎
// 2. Canvas 粒子系统 / 7. Phaser 风格主循环 / 9. 射击系统
// =====================================================================

import { ENEMIES, BOSSES } from './GameConfig'

export default class GameEngine {
  constructor(canvas, callbacks) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.cb = callbacks || {}
    this.width = 500
    this.height = 600
    canvas.width = this.width
    canvas.height = this.height
    this.reset()
  }

  reset() {
    this.player = { x: 250, y: 520, r: 10, hp: 100, maxHp: 100, shield: 0, speed: 3 }
    this.bullets = []
    this.enemies = []
    this.particles = []
    this.items = []
    this.score = 0
    this.credits = 0
    this.kills = 0
    this.combo = 0
    this.maxCombo = 0
    this.frame = 0
    this.shotTimer = 0
    this.spawnTimer = 0
    this.waveEnemies = []
    this.waveIndex = 0
    this.bossActive = false
    this.boss = null
    this.state = 'idle'
    this.keys = {}
    this.fireRate = 8
    this.damage = 1
    this.hasSpread = false
    this.hasPierce = false
    this.hasNova = false
    this.hasFreeze = false
    this.hasBeam = false
    this.novaCooldown = 0
    this.freezeCooldown = 0
    this.beamCooldown = 0
    this.absorbEnabled = false
    this.dimIdx = 0
    this.screenShake = 0
  }

  loadWave(waveData) {
    this.waveEnemies = []
    for (let i = 0; i < waveData.enemies; i++) {
      const typeId = waveData.enemyTypes[Math.floor(Math.random() * waveData.enemyTypes.length)]
      const cfg = ENEMIES.find(e => e.id === typeId) || ENEMIES[0]
      this.waveEnemies.push({
        ...cfg, id: typeId,
        x: 30 + Math.random() * (this.width - 60),
        y: -20 - Math.random() * 80,
        hp: cfg.hp, maxHp: cfg.hp, speed: cfg.speed * (0.85 + Math.random() * 0.3),
        state: 'enter', timer: 0, angle: 0,
      })
    }
    this.spawnTimer = 0
    this.waveSpawned = 0
    this.spawnRate = waveData.spawnRate
    this.bossActive = false
    this.boss = null
  }

  spawnBoss(bossId) {
    const cfg = BOSSES.find(b => b.id === bossId)
    if (!cfg) return
    this.boss = {
      ...cfg, x: this.width / 2, y: -40,
      hp: cfg.hp, maxHp: cfg.hp, speed: cfg.speed,
      state: 'enter', timer: 0, angle: 0,
    }
    this.bossActive = true
  }

  update(keys, dimColors) {
    this.frame++
    this.keys = keys
    if (this.state === 'gameover') return

    // Shake decay
    if (this.screenShake > 0) this.screenShake *= 0.9
    if (this.screenShake < 0.1) this.screenShake = 0

    const dc = dimColors || { accent: '#818cf8', bg: '#0a0a2e' }

    // Player movement
    const spd = this.player.speed
    if (keys['ArrowLeft'] || keys['a']) this.player.x -= spd
    if (keys['ArrowRight'] || keys['d']) this.player.x += spd
    if (keys['ArrowUp'] || keys['w']) this.player.y -= spd
    if (keys['ArrowDown'] || keys['s']) this.player.y += spd
    this.player.x = Math.max(15, Math.min(this.width - 15, this.player.x))
    this.player.y = Math.max(15, Math.min(this.height - 15, this.player.y))

    // Auto shoot
    this.shotTimer++
    if (this.shotTimer >= this.fireRate) {
      this.shotTimer = 0
      this.fireBullet()
      if (this.hasSpread) {
        this.fireBullet(-6)
        this.fireBullet(6)
      }
    }

    // Cooldowns
    if (this.novaCooldown > 0) this.novaCooldown--
    if (this.freezeCooldown > 0) this.freezeCooldown--
    if (this.beamCooldown > 0) this.beamCooldown--

    // Active skills
    if ((keys[' '] || keys['q']) && this.hasNova && this.novaCooldown === 0) { this.triggerNova() }
    if ((keys[' '] || keys['w']) && this.hasFreeze && this.freezeCooldown === 0) { this.triggerFreeze() }
    if ((keys[' '] || keys['e']) && this.hasBeam && this.beamCooldown === 0) { this.triggerBeam() }

    // Spawn enemies
    this.spawnTimer++
    if (this.spawnTimer >= this.spawnRate && this.waveSpawned < this.waveEnemies.length) {
      const e = this.waveEnemies[this.waveSpawned]
      e.x = 30 + Math.random() * (this.width - 60)
      e.y = -20
      this.enemies.push(e)
      this.waveSpawned++
      this.spawnTimer = this.spawnRate - 10
    }

    // Update bullets
    this.bullets = this.bullets.filter(b => {
      b.y += b.vy * (b.vy < 0 ? 1 : 1)
      b.x += b.vx || 0
      if (b.type === 'beam') b.life--
      if (b.type === 'laser') b.life--
      return b.life > 0 && b.y > -10 && b.y < this.height + 10 && b.x > -10 && b.x < this.width + 10
    })

    // Update enemies
    this.enemies = this.enemies.filter(e => {
      if (e.state === 'enter') { e.timer++; if (e.timer > 30) e.state = 'attack'; return true }
      e.angle += 0.03
      const spd = e.speed * (e.frozen ? 0.3 : 1)
      e.y += spd
      e.x += Math.sin(e.angle) * 0.5
      if (e.y > this.height + 30) return false

      // Enemy shoots player
      if (e.y > 100 && this.frame % 60 === 0 && Math.random() > 0.95) {
        this.enemyBullets = this.enemyBullets || []
        this.enemyBullets.push({ x: e.x, y: e.y, vy: 2 })
      }

      // Collision with player
      const dx = e.x - this.player.x, dy = e.y - this.player.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < e.size + this.player.r) {
        this.player.hp -= 8
        this.screenShake = 5
        if (this.cb.onPlayerHit) this.cb.onPlayerHit()
        if (this.player.hp <= 0) {
          this.state = 'gameover'
          if (this.cb.onGameOver) this.cb.onGameOver()
        }
        return false
      }
      e.frozen = e.frozen ? e.frozen - 1 : 0
      return true
    })

    // Collision bullets → enemies
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const b = this.bullets[i], e = this.enemies[j]
        if (!b || !e) continue
        if (Math.abs(b.x - e.x) < e.size + 4 && Math.abs(b.y - e.y) < e.size + 4) {
          e.hp -= b.dmg || 1
          if (this.hasPierce && b.type !== 'laser') { this.bullets.splice(i, 1); break }
          if (b.type === 'laser') break
          if (b.type !== 'beam') { this.bullets.splice(i, 1); break }
        }
      }
    }

    // Kill dead enemies
    this.enemies = this.enemies.filter(e => {
      if (e.hp <= 0) {
        this.score += e.score || 10
        this.credits += 5
        this.kills++
        this.combo++
        if (this.combo > this.maxCombo) this.maxCombo = this.combo
        if (this.cb.onKill) this.cb.onKill(e)
        this.spawnExplosion(e.x, e.y, e.color || '#f87171')
        if (this.absorbEnabled) this.player.hp = Math.min(this.player.maxHp, this.player.hp + 3)
        if (this.hasNova && this.novaCooldown === 0) this.triggerNova(e.x, e.y)
        return false
      }
      return true
    })

    // Combo timeout
    if (this.frame % 120 === 0) this.combo = 0

    // Update boss
    if (this.boss) {
      const b = this.boss
      if (b.state === 'enter') { b.timer++; b.y += 0.5; if (b.timer > 80) b.state = 'attack' }
      if (b.state === 'attack') {
        b.x += Math.sin(b.angle) * 1.5
        b.angle += 0.02
        if (b.y < 80) b.y += 0.3
        // Boss shoots
        if (this.frame % 30 === 0) {
          this.enemyBullets = this.enemyBullets || []
          this.enemyBullets.push({ x: b.x, y: b.y + 20, vy: 3 })
        }
      }
      // Boss collision with player
      const dx = b.x - this.player.x, dy = b.y - this.player.y
      if (Math.sqrt(dx * dx + dy * dy) < b.size + this.player.r) {
        this.player.hp -= 15
        this.screenShake = 10
        if (this.cb.onPlayerHit) this.cb.onPlayerHit()
        if (this.player.hp <= 0) { this.state = 'gameover'; if (this.cb.onGameOver) this.cb.onGameOver() }
      }
      // Boss hit by bullets
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const bu = this.bullets[i]
        if (Math.abs(bu.x - b.x) < b.size + 4 && Math.abs(bu.y - b.y) < b.size + 4) {
          b.hp -= bu.dmg || 1
          if (b.hp <= 0) {
            this.score += b.score
            this.credits += 30
            this.bossActive = false
            this.boss = null
            this.spawnExplosion(b.x, b.y, '#a855f7', 50)
            if (this.cb.onBossKill) this.cb.onBossKill()
          }
          if (!this.hasPierce) { this.bullets.splice(i, 1); break }
        }
      }
    }

    // Enemy bullets vs player
    this.enemyBullets = (this.enemyBullets || []).filter(b => {
      b.y += b.vy
      if (Math.abs(b.x - this.player.x) < 12 && Math.abs(b.y - this.player.y) < 12) {
        if (this.player.shield > 0) this.player.shield--
        else this.player.hp -= 5
        this.screenShake = 3
        if (this.cb.onPlayerHit) this.cb.onPlayerHit()
        if (this.player.hp <= 0) { this.state = 'gameover'; if (this.cb.onGameOver) this.cb.onGameOver() }
        return false
      }
      return b.y < this.height + 10
    })

    // Update particles
    this.particles = this.particles.filter(p => {
      p.x += p.vx; p.y += p.vy; p.life -= p.decay
      p.vx *= 0.97; p.vy *= 0.97
      return p.life > 0
    })

    // Spawn items / data fragments
    if (this.frame % 90 === 0 && Math.random() > 0.7) {
      this.items.push({ x: 30 + Math.random() * (this.width - 60), y: -10, type: 'fragment', vy: 0.8 })
    }
    this.items = this.items.filter(it => {
      it.y += it.vy
      const dx = it.x - this.player.x, dy = it.y - this.player.y
      if (Math.sqrt(dx * dx + dy * dy) < 20) {
        this.credits += 10
        if (this.cb.onPickup) this.cb.onPickup()
        return false
      }
      return it.y < this.height + 10
    })

    // Check wave clear
    if (this.waveSpawned >= this.waveEnemies.length && this.enemies.length === 0 && !this.boss) {
      if (this.cb.onWaveClear) this.cb.onWaveClear()
    }
  }

  fireBullet(offset = 0) {
    this.bullets.push({
      x: this.player.x + offset, y: this.player.y - 12,
      vy: -7, vx: offset * 0.1, dmg: this.damage, life: 60, type: 'normal',
    })
    if (this.cb.onShoot) this.cb.onShoot()
  }

  triggerNova(x, y) {
    const cx = x || this.player.x, cy = y || this.player.y
    for (let i = 0; i < 30; i++) {
      const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 4
      this.particles.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 3 + Math.random() * 4, life: 1, decay: 0.015 + Math.random() * 0.02, color: '#fbbf24' })
    }
    // Damage nearby enemies
    this.enemies.forEach(e => { const d = Math.sqrt((e.x - cx) ** 2 + (e.y - cy) ** 2); if (d < 60) e.hp -= 5 })
    this.novaCooldown = 300
    if (this.cb.onNova) this.cb.onNova()
  }

  triggerFreeze() {
    this.enemies.forEach(e => e.frozen = 120)
    this.freezeCooldown = 240
    if (this.cb.onFreeze) this.cb.onFreeze()
  }

  triggerBeam() {
    for (let i = 0; i < 30; i++) {
      this.bullets.push({
        x: this.player.x - 3 + Math.random() * 6, y: this.player.y - 12,
        vy: -10 - Math.random() * 5, vx: (Math.random() - 0.5) * 0.5,
        dmg: 3, life: 20, type: 'laser',
      })
    }
    this.beamCooldown = 180
    if (this.cb.onBeam) this.cb.onBeam()
  }

  spawnExplosion(x, y, color, count = 15) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 4
      this.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        r: 2 + Math.random() * 4, life: 1, decay: 0.008 + Math.random() * 0.02, color,
      })
    }
  }

  render(ctx, dimColors) {
    const dc = dimColors || { accent: '#818cf8', bg: '#0a0a2e', enemyColor: '#f87171' }

    // BG
    ctx.fillStyle = dc.bg
    ctx.fillRect(0, 0, this.width, this.height)

    // Grid
    ctx.strokeStyle = dc.accent + '15'
    ctx.lineWidth = 0.5
    for (let x = 0; x < this.width; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.height); ctx.stroke() }
    for (let y = 0; y < this.height; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.width, y); ctx.stroke() }

    // Shake offset
    const shakeX = this.screenShake ? (Math.random() - 0.5) * this.screenShake : 0
    const shakeY = this.screenShake ? (Math.random() - 0.5) * this.screenShake : 0
    ctx.save()
    ctx.translate(shakeX, shakeY)

    // Particles
    this.particles.forEach(p => {
      ctx.globalAlpha = p.life
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2)
      ctx.fillStyle = p.color
      ctx.fill()
    })
    ctx.globalAlpha = 1

    // Items
    this.items.forEach(it => {
      ctx.fillStyle = '#fbbf24'
      ctx.beginPath(); ctx.arc(it.x, it.y, 6, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fff'
      ctx.font = '7px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('◈', it.x, it.y + 2.5)
    })

    // Enemies
    this.enemies.forEach(e => {
      ctx.save()
      ctx.shadowColor = e.color; ctx.shadowBlur = 8
      if (e.frozen > 0) { ctx.shadowColor = '#60a5fa'; ctx.shadowBlur = 15 }
      // SVG-style enemy shape
      ctx.beginPath()
      const s = e.size
      ctx.moveTo(e.x, e.y + s); ctx.lineTo(e.x - s * 0.8, e.y); ctx.lineTo(e.x - s * 0.4, e.y - s * 0.6)
      ctx.lineTo(e.x, e.y - s * 0.3); ctx.lineTo(e.x + s * 0.4, e.y - s * 0.6)
      ctx.lineTo(e.x + s * 0.8, e.y)
      ctx.closePath()
      ctx.fillStyle = e.frozen > 0 ? '#60a5fa88' : (e.color + 'cc')
      ctx.fill()
      ctx.restore()
      // HP bar
      if (e.hp < e.maxHp) {
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(e.x - 12, e.y - s - 6, 24, 3)
        ctx.fillStyle = '#34d399'; ctx.fillRect(e.x - 12, e.y - s - 6, 24 * (e.hp / e.maxHp), 3)
      }
    })

    // Boss
    if (this.boss) {
      const b = this.boss
      ctx.save()
      ctx.shadowColor = '#a855f7'; ctx.shadowBlur = 25
      ctx.beginPath()
      ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2)
      ctx.fillStyle = '#a855f788'
      ctx.fill()
      ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 3
      ctx.stroke()
      // Boss inner
      ctx.beginPath(); ctx.arc(b.x, b.y, b.size * 0.6, 0, Math.PI * 2)
      ctx.fillStyle = '#a855f744'
      ctx.fill()
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'
      ctx.fillText('BOSS', b.x, b.y + 5)
      ctx.restore()
      // Boss HP bar
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(this.width / 2 - 80, 8, 160, 12)
      ctx.fillStyle = '#a855f7'; ctx.fillRect(this.width / 2 - 80, 8, 160 * (b.hp / b.maxHp), 12)
      ctx.fillStyle = '#fff'; ctx.font = '8px sans-serif'; ctx.textAlign = 'center'
      ctx.fillText(`${b.name}`, this.width / 2, 8)
    }

    // Enemy bullets
    ;(this.enemyBullets || []).forEach(b => {
      ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, Math.PI * 2)
      ctx.fillStyle = '#f87171'
      ctx.fill()
    })

    // Player
    ctx.save()
    ctx.shadowColor = dc.accent; ctx.shadowBlur = 20
    ctx.beginPath()
    ctx.moveTo(this.player.x, this.player.y - 16)
    ctx.lineTo(this.player.x - 12, this.player.y + 10)
    ctx.lineTo(this.player.x, this.player.y + 2)
    ctx.lineTo(this.player.x + 12, this.player.y + 10)
    ctx.closePath()
    ctx.fillStyle = dc.accent
    ctx.fill()
    ctx.restore()

    // Player shield
    if (this.player.shield > 0) {
      ctx.beginPath(); ctx.arc(this.player.x, this.player.y, 20, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(129, 140, 248, ${0.3 + 0.2 * Math.sin(this.frame * 0.05)})`
      ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([])
    }

    // Bullets
    this.bullets.forEach(b => {
      ctx.beginPath()
      if (b.type === 'laser') {
        ctx.shadowColor = '#22d3ee'; ctx.shadowBlur = 10
        ctx.fillStyle = '#22d3ee'
        ctx.fillRect(b.x - 1.5, b.y - 6, 3, 12)
      } else {
        ctx.shadowColor = dc.accent; ctx.shadowBlur = 8
        ctx.arc(b.x, b.y, 3, 0, Math.PI * 2)
        ctx.fillStyle = dc.accent
        ctx.fill()
      }
      ctx.shadowBlur = 0
    })

    ctx.restore()

    // Wave info
    ctx.fillStyle = 'rgba(255,255,255,0.6)'
    ctx.font = '10px monospace'
    ctx.textAlign = 'left'
    ctx.fillText(`WAVE ${this.waveIndex + 1}`, 10, 22)
    ctx.textAlign = 'right'
    ctx.fillText(`SCORE ${this.score}`, this.width - 10, 22)
    ctx.textAlign = 'center'
    if (this.combo > 2) {
      ctx.fillStyle = '#fbbf24'
      ctx.font = 'bold 12px monospace'
      ctx.fillText(`COMBO x${this.combo}`, this.width / 2, 22)
    }
  }

  getState() {
    return {
      playerHp: this.player.hp,
      playerMaxHp: this.player.maxHp,
      shield: this.player.shield,
      score: this.score,
      credits: this.credits,
      kills: this.kills,
      combo: this.combo,
      maxCombo: this.maxCombo,
      wave: this.waveIndex + 1,
      bossActive: this.bossActive,
      enemyCount: this.enemies.length,
      particleCount: this.particles.length,
      state: this.state,
    }
  }
}
