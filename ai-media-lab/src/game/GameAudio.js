// =====================================================================
// Code Dimension — 音频系统 (WebAudio + Tone.js)
// 3. Tone.js / WebAudio: 所有音效实时合成，无音频文件
// =====================================================================

let audioCtx = null
let toneReady = false

export async function initAudio() {
  if (audioCtx) return
  try {
    const Tone = await import('tone')
    await Tone.start()
    toneReady = true
  } catch {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)()
    await audioCtx.resume()
  }
}

function playWithTone(fn) {
  if (!toneReady) return
  import('tone').then(Tone => fn(Tone))
}

function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)()
  return audioCtx
}

export function playShoot() {
  playWithTone(Tone => {
    const s = new Tone.Synth({ oscillator: { type: 'square' }, envelope: { attack: 0.01, decay: 0.08, sustain: 0, release: 0.05 } }).toDestination()
    s.triggerAttackRelease('C6', '32n')
  })
}

export function playHit() {
  playWithTone(Tone => {
    const s = new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.01, decay: 0.15, sustain: 0, release: 0.05 } }).toDestination()
    s.triggerAttackRelease('16n')
  })
}

export function playExplode() {
  playWithTone(Tone => {
    const n = new Tone.NoiseSynth({ noise: { type: 'brown' }, envelope: { attack: 0.01, decay: 0.3, sustain: 0, release: 0.1 } }).toDestination()
    n.triggerAttackRelease('8n')
    const s = new Tone.Synth({ oscillator: { type: 'sawtooth' }, envelope: { attack: 0.01, decay: 0.2, sustain: 0, release: 0.1 } }).toDestination()
    s.triggerAttackRelease('C2', '8n')
  })
}

export function playPowerup() {
  playWithTone(Tone => {
    const s = new Tone.Synth({ oscillator: { type: 'sine' }, envelope: { attack: 0.01, decay: 0.2, sustain: 0, release: 0.1 } }).toDestination()
    s.triggerAttackRelease('C5', '16n')
    setTimeout(() => s.triggerAttackRelease('E5', '16n'), 80)
    setTimeout(() => s.triggerAttackRelease('G5', '16n'), 160)
  })
}

export function playLevelUp() {
  playWithTone(Tone => {
    ;['C4', 'E4', 'G4', 'C5'].forEach((n, i) => {
      setTimeout(() => new Tone.Synth({ oscillator: { type: 'triangle' }, envelope: { attack: 0.02, decay: 0.3, sustain: 0, release: 0.2 } }).toDestination().triggerAttackRelease(n, '8n'), i * 120)
    })
  })
}

export function playBossWarn() {
  playWithTone(Tone => {
    const s = new Tone.Synth({ oscillator: { type: 'square' }, envelope: { attack: 0.01, decay: 0.5, sustain: 0, release: 0.1 } }).toDestination()
    s.triggerAttackRelease('C3', '4n')
    setTimeout(() => s.triggerAttackRelease('G2', '4n'), 300)
  })
}

export function playNova() {
  playWithTone(Tone => {
    ;['C3', 'E3', 'G3', 'C4', 'E4', 'G4', 'C5'].forEach((n, i) => {
      setTimeout(() => new Tone.Synth({ oscillator: { type: 'sawtooth' }, envelope: { attack: 0.01, decay: 0.15, sustain: 0, release: 0.1 } }).toDestination().triggerAttackRelease(n, '32n'), i * 40)
    })
  })
}

let bgmInterval = null

export function startBGM(bpm = 120) {
  stopBGM()
  const interval = 60000 / bpm
  let step = 0
  const notes = ['C3', 'D3', 'E3', 'G3', 'A3', 'C4']
  const bass = ['C2', 'G1', 'A1', 'E1']

  bgmInterval = setInterval(() => {
    playWithTone(Tone => {
      if (step % 4 === 0) {
        new Tone.Synth({ oscillator: { type: 'square' }, envelope: { attack: 0.01, decay: 0.1, sustain: 0, release: 0.05 } }).toDestination().triggerAttackRelease(bass[Math.floor(step / 4) % bass.length], '8n')
      }
      if (step % 2 === 0) {
        new Tone.Synth({ oscillator: { type: 'triangle' }, envelope: { attack: 0.01, decay: 0.05, sustain: 0, release: 0.03 } }).toDestination().triggerAttackRelease(notes[step % notes.length] + '', '16n')
      }
      step = (step + 1) % 16
    })
  }, interval / 2)
}

export function stopBGM() {
  if (bgmInterval) { clearInterval(bgmInterval); bgmInterval = null }
}

export function playClick() {
  playWithTone(Tone => {
    new Tone.Synth({ oscillator: { type: 'sine' }, envelope: { attack: 0.01, decay: 0.05, sustain: 0, release: 0.02 } }).toDestination().triggerAttackRelease('C7', '64n')
  })
}
