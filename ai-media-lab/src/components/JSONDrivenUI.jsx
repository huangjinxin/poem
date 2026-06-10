import { useState } from 'react'
import { motion } from 'framer-motion'

const defaultJSON = JSON.stringify({
  type: 'button',
  text: '你好，AI 世界',
  color: 'indigo',
  size: 'medium',
  icon: '✦'
}, null, 2)

const components = {
  button: (props) => (
    <button className={`px-6 py-3 rounded-xl font-bold text-white transition hover:scale-105 active:scale-95 shadow-md ${
      props.color === 'indigo' ? 'bg-gradient-to-r from-indigo-500 to-purple-600' :
      props.color === 'cyan' ? 'bg-gradient-to-r from-cyan-500 to-blue-600' :
      props.color === 'pink' ? 'bg-gradient-to-r from-pink-500 to-rose-600' :
      'bg-gradient-to-r from-gray-600 to-gray-700'
    } ${props.size === 'large' ? 'text-lg px-8 py-4' : props.size === 'small' ? 'text-xs px-3 py-1.5' : ''}`}>
      {props.icon && <span className="mr-2">{props.icon}</span>}{props.text}
    </button>
  ),
  text: (props) => (
    <div className={`${props.size === 'large' ? 'text-2xl' : 'text-base'} font-bold text-gray-800`}>
      {props.text}
    </div>
  ),
  card: (props) => (
    <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-200 shadow-sm">
      <div className="text-lg font-bold text-gray-800 mb-2">{props.title}</div>
      <div className="text-sm text-gray-600">{props.content}</div>
    </div>
  ),
  badge: (props) => (
    <div className={`inline-flex px-4 py-2 rounded-full text-sm font-bold ${
      props.variant === 'success' ? 'bg-green-100 text-green-700 border border-green-300' :
      props.variant === 'error' ? 'bg-red-100 text-red-700 border border-red-300' :
      props.variant === 'info' ? 'bg-cyan-100 text-cyan-700 border border-cyan-300' :
      'bg-indigo-100 text-indigo-700 border border-indigo-300'
    }`}>{props.text}</div>
  ),
}

const examples = [
  { label: '按钮', json: JSON.stringify({ type: 'button', text: '点击我', color: 'indigo', icon: '✦' }, null, 2) },
  { label: '卡片', json: JSON.stringify({ type: 'card', title: 'AI 卡片', content: '由 JSON 动态生成' }, null, 2) },
  { label: '徽章', json: JSON.stringify({ type: 'badge', text: 'AI 已就绪', variant: 'info' }, null, 2) },
  { label: '文字', json: JSON.stringify({ type: 'text', text: '你好，世界', size: 'large' }, null, 2) },
]

export default function JSONDrivenUI() {
  const [jsonStr, setJsonStr] = useState(defaultJSON)
  const [parsed, setParsed] = useState(() => JSON.parse(defaultJSON))
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const val = e.target.value
    setJsonStr(val)
    try {
      setParsed(JSON.parse(val))
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  const Comp = components[parsed?.type]

  return (
    <div>
      <div className="flex gap-2 mb-3 flex-wrap">
        {examples.map(ex => (
          <button key={ex.label} onClick={() => { setJsonStr(ex.json); setParsed(JSON.parse(ex.json)); setError('') }}
            className="px-2 py-1 text-[10px] rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200">{ex.label}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <div className="text-xs text-gray-500 mb-1 font-mono font-semibold">✎ JSON 编辑器</div>
          <textarea value={jsonStr} onChange={handleChange}
            className="w-full h-28 bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs font-mono text-gray-800 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400"
            spellCheck={false} />
          {error && <div className="text-red-500 text-[10px] mt-1">{error}</div>}
        </div>

        <div>
          <div className="text-xs text-gray-500 mb-1 font-mono font-semibold">▶ 实时预览</div>
          <div className="h-28 bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center justify-center">
            {Comp ? (
              <motion.div key={jsonStr} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <Comp {...parsed} />
              </motion.div>
            ) : (
              <div className="text-gray-400 text-xs">未知组件类型: {parsed?.type}</div>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <div className="px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-[10px] text-indigo-600 font-mono">
          支持: {Object.keys(components).join(' · ')}
        </div>
      </div>
    </div>
  )
}
