// =====================================================================
// Code Dimension — 节点技能编辑系统
// 10. 节点系统：连接攻击/火焰/分裂/冰冻节点组合技能
// =====================================================================

import { useState } from 'react'
import { motion } from 'framer-motion'
import { SKILL_NODES } from './GameConfig'

const NODE_TYPES = {
  attack: { color: '#f87171', label: '攻击' },
  element: { color: '#60a5fa', label: '元素' },
  utility: { color: '#34d399', label: '辅助' },
  special: { color: '#a78bfa', label: '特殊' },
}

export default function GameNodes({ credits, ownedSkills, onBuy, onClose }) {
  const [selected, setSelected] = useState(null)
  const [connections, setConnections] = useState({})

  const buy = (skill) => {
    if (!skill) return
    const lv = (ownedSkills[skill.id] || 0)
    if (lv >= skill.maxLv) return
    const cost = skill.cost[lv]
    if (credits < cost) return
    onBuy(skill.id)
    setSelected(skill.id)
  }

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-800">✦ 技能编程</h3>
          <div className="text-xs text-gray-500 mt-0.5">连接节点组合技能 · 资金: <span className="font-bold text-yellow-600">{credits}</span></div>
        </div>
        <button onClick={onClose} className="px-3 py-1.5 text-xs rounded-lg bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200">
          ✕ 关闭
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        {SKILL_NODES.map(skill => {
          const lv = ownedSkills[skill.id] || 0
          const maxed = lv >= skill.maxLv
          const cost = skill.cost[lv]
          const canBuy = credits >= cost && !maxed

          return (
            <motion.div key={skill.id} whileHover={{ scale: 1.03 }}
              className={`p-3 rounded-xl border-2 cursor-pointer transition ${
                maxed ? 'border-emerald-300 bg-emerald-50' :
                selected === skill.id ? 'border-indigo-400 bg-indigo-50 shadow-md' :
                canBuy ? 'border-gray-200 bg-white hover:border-indigo-300' :
                'border-gray-200 bg-gray-50 opacity-60'
              }`}
              onClick={() => buy(skill)}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-lg">{skill.icon}</span>
                <div className="flex gap-0.5">
                  {Array.from({ length: skill.maxLv }, (_, i) => (
                    <div key={i} className={`w-2 h-2 rounded-full ${i < lv ? 'bg-indigo-400' : 'bg-gray-200'}`} />
                  ))}
                </div>
              </div>
              <div className="text-sm font-bold text-gray-800">{skill.name}</div>
              <div className="text-[10px] text-gray-500 mb-1">{skill.desc}</div>
              {!maxed && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-yellow-600">{cost} 💰</span>
                  <span className="text-[9px] text-gray-400">{skill.type === 'active' ? '主动技能' : '被动技能'}</span>
                </div>
              )}
              {maxed && <span className="text-xs font-bold text-emerald-600">✅ 已满级</span>}
            </motion.div>
          )
        })}
      </div>

      {/* 节点连线示意图 — 已购买技能显示连接 */}
      {Object.keys(ownedSkills).length > 0 && (
        <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-200">
          <div className="text-xs text-gray-500 mb-2 font-semibold">当前技能网络</div>
          <div className="flex flex-wrap gap-2">
            {SKILL_NODES.filter(s => ownedSkills[s.id] > 0).map(s => (
              <div key={s.id} className="flex items-center gap-1 px-2 py-1 rounded-full bg-white border border-indigo-200 text-xs">
                <span>{s.icon}</span>
                <span className="text-gray-700">{s.name}</span>
                <span className="text-gray-400">Lv{ownedSkills[s.id]}</span>
              </div>
            ))}
          </div>
          {Object.keys(ownedSkills).length >= 3 && (
            <div className="mt-2 text-[10px] text-indigo-500 font-mono">
              {Object.keys(ownedSkills).join(' → ')} · 技能链已激活
            </div>
          )}
        </div>
      )}
    </div>
  )
}
