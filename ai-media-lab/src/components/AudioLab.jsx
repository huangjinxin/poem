import { useState, useRef, useCallback } from 'react'

const waveforms = ['sine', 'square', 'sawtooth', 'triangle']
const noteLabels = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do']
const noteFreqs = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25]

export default function AudioLab() {
  const [waveform, setWaveform] = useState('sine')
  const [freq, setFreq] = useState(440)
  const [playing, setPlaying] = useState(false)
  const [init, setInit] = useState(false)
  const ctxRef = useRef(null)
  const oscRef = useRef(null)
  const gainRef = useRef(null)

  const initAudio = useCallback(async () => {
    if (init) return
    try {
      const Tone = await import('tone')
      await Tone.start()
      const synth = new Tone.Synth({
        oscillator: { type: waveform },
        envelope: { attack: 0.01, decay: 0.1, sustain: 0.2, release: 0.3 }
      }).toDestination()
      ctxRef.current = synth
      setInit(true)
    } catch (e) {
      // Fallback: Web Audio API directly
      const ac = new (window.AudioContext || window.webkitAudioContext)()
      await ac.resume()
      const osc = ac.createOscillator()
      const gain = ac.createGain()
      osc.connect(gain)
      gain.connect(ac.destination)
      osc.type = waveform
      osc.frequency.value = freq
      gain.gain.value = 0
      osc.start()
      ctxRef.current = { ac, osc, gain }
      oscRef.current = osc
      gainRef.current = gain
      setInit(true)
    }
  }, [waveform, freq, init])

  const playNote = useCallback(async (idx) => {
    await initAudio()
    try {
      const synth = ctxRef.current
      if (synth && synth.triggerAttackRelease) {
        synth.triggerAttackRelease(noteFreqs[idx], '8n')
      }
    } catch (e) {
      // Fallback: use oscillator
      const { ac, osc, gain } = ctxRef.current
      const now = ac.currentTime
      const o = ac.createOscillator()
      const g = ac.createGain()
      o.connect(g)
      g.connect(ac.destination)
      o.type = waveform
      o.frequency.value = noteFreqs[idx]
      g.gain.setValueAtTime(0.3, now)
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3)
      o.start(now)
      o.stop(now + 0.3)
    }
  }, [initAudio, waveform])

  const playFreq = useCallback(async () => {
    await initAudio()
    setPlaying(true)
    try {
      const synth = ctxRef.current
      if (synth && synth.triggerAttackRelease) {
        synth.triggerAttackRelease(freq, '8n')
      } else {
        const { ac } = ctxRef.current
        const o = ac.createOscillator()
        const g = ac.createGain()
        o.connect(g)
        g.connect(ac.destination)
        o.type = waveform
        o.frequency.value = freq
        const now = ac.currentTime
        g.gain.setValueAtTime(0.3, now)
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.5)
        o.start(now)
        o.stop(now + 0.5)
      }
    } catch (e) {
      // ignore
    }
    setTimeout(() => setPlaying(false), 500)
  }, [freq, waveform, initAudio])

  const waveNames = { sine: '正弦波', square: '方波', sawtooth: '锯齿波', triangle: '三角波' }

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4">
        {waveforms.map(w => (
          <button key={w} onClick={() => setWaveform(w)}
            className={`px-3 py-1 text-xs rounded-full border transition ${
              waveform === w ? 'bg-cyan-500 text-white border-cyan-500' : 'border-gray-300 text-gray-600 hover:border-cyan-400 hover:text-cyan-600'
            }`}>{waveNames[w]}</button>
        ))}
      </div>

      <div className="flex items-center gap-4 mb-4">
        <span className="text-xs text-gray-500 w-20">频率: {freq} Hz</span>
        <input type="range" min="100" max="1000" value={freq} onChange={e => setFreq(Number(e.target.value))}
          className="flex-1 accent-cyan-500" />
        <button onClick={playFreq}
          className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${
            playing ? 'bg-cyan-100 text-cyan-700' : 'bg-cyan-50 text-cyan-600 hover:bg-cyan-100 border border-cyan-200'
          }`}>{playing ? '播放中' : '试音'}</button>
      </div>

      <div className="grid grid-cols-8 gap-1.5 mb-4">
        {noteLabels.map((label, i) => (
          <button key={i} onClick={() => playNote(i)}
            className="aspect-square rounded-lg text-xs font-medium bg-gradient-to-b from-white to-gray-100 border border-gray-200 text-gray-700 hover:from-cyan-50 hover:to-cyan-100 hover:border-cyan-300 transition active:scale-95 shadow-sm">
            {label}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-center gap-2 text-xs">
        <span className={`w-2 h-2 rounded-full ${init ? 'bg-green-400' : 'bg-gray-300'} animate-pulse`} />
        <span className="text-gray-500">{init ? '音频引擎已就绪' : '点击按钮启动音频'}</span>
      </div>
    </div>
  )
}
