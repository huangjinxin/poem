import { useState, useRef, useCallback, useEffect } from 'react'

const STEPS = 16
const notes = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5']

export default function MIDITimeline() {
  const [steps, setSteps] = useState(() => Array.from({ length: STEPS }, () => Math.random() > 0.6))
  const [bpm, setBpm] = useState(120)
  const [playing, setPlaying] = useState(false)
  const [currentStep, setCurrentStep] = useState(-1)
  const timerRef = useRef(null)
  const synthsRef = useRef([])
  const initRef = useRef(false)

  const initAudio = useCallback(async () => {
    if (initRef.current) return
    try {
      const Tone = await import('tone')
      await Tone.start()
      synthsRef.current = [
        new Tone.Synth({ oscillator: { type: 'square' }, envelope: { attack: 0.01, decay: 0.1, sustain: 0, release: 0.1 } }).toDestination(),
        new Tone.Synth({ oscillator: { type: 'triangle' }, envelope: { attack: 0.01, decay: 0.1, sustain: 0, release: 0.1 } }).toDestination(),
      ]
      initRef.current = true
    } catch { /* ignore */ }
  }, [])

  const toggleStep = (i) => setSteps(prev => prev.map((s, j) => j === i ? !s : s))

  const play = useCallback(async () => {
    await initAudio()
    setPlaying(true)
    let step = 0
    const tick = () => {
      setCurrentStep(step)
      if (steps[step]) {
        const idx = Math.floor(Math.random() * notes.length)
        try {
          if (synthsRef.current[0]) synthsRef.current[0].triggerAttackRelease(notes[idx], '16n')
          if (Math.random() > 0.6 && synthsRef.current[1]) {
            synthsRef.current[1].triggerAttackRelease(notes[Math.floor(Math.random() * notes.length)], '16n')
          }
        } catch { /* ignore */ }
      }
      step = (step + 1) % STEPS
      timerRef.current = setTimeout(tick, 60000 / bpm / 4)
    }
    tick()
  }, [bpm, steps, initAudio])

  const stop = () => {
    setPlaying(false)
    setCurrentStep(-1)
    if (timerRef.current) clearTimeout(timerRef.current)
  }

  const randomize = () => setSteps(Array.from({ length: STEPS }, () => Math.random() > 0.5))

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    synthsRef.current.forEach(s => { try { s.dispose() } catch {} })
  }, [])

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <button onClick={playing ? stop : play}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition ${
            playing ? 'bg-red-100 text-red-700 border border-red-300' : 'bg-green-100 text-green-700 border border-green-300 hover:bg-green-200'
          }`}>{playing ? '停止' : '播放'}</button>
        <div className="flex items-center gap-2 flex-1">
          <span className="text-xs text-gray-500 font-medium w-20">节奏: {bpm} BPM</span>
          <input type="range" min="60" max="200" value={bpm} onChange={e => setBpm(Number(e.target.value))}
            className="flex-1 accent-indigo-500" />
        </div>
        <button onClick={randomize} className="px-3 py-1.5 text-xs rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200">随机</button>
      </div>

      <div className="grid grid-cols-16 gap-1 mb-1">
        {steps.map((on, i) => (
          <button key={i} onClick={() => toggleStep(i)}
            className={`aspect-square rounded transition-all ${
              currentStep === i ? (on ? 'bg-indigo-500 shadow-md scale-110' : 'bg-indigo-300 scale-110')
                : on ? 'bg-indigo-400 hover:bg-indigo-500' : 'bg-gray-200 hover:bg-gray-300'
            }`} />
        ))}
      </div>
      <div className="grid grid-cols-16 gap-1 mb-3">
        {Array.from({ length: STEPS }, (_, i) => (
          <div key={i} className="text-center text-[9px] text-gray-400">{i + 1}</div>
        ))}
      </div>

      <div className="flex justify-between text-xs text-gray-500">
        <span>{STEPS} 步音序器 · 自动即兴作曲</span>
        <span>{playing ? '▶ 播放中' : '⏸ 已暂停'}</span>
      </div>
    </div>
  )
}
