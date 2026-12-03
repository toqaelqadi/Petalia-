import { useEffect, useMemo, useState } from 'react'
import Svg from './Svg'
import { renderGift, giftPrice, giftLabels } from '../data/gifts'

export default function GiftModal({ g, onClose, onAdd }) {
  const [sel, setSel] = useState(() => g.options.map(() => 0))
  const [text, setText] = useState('')

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [onClose])

  const vals = g.options.map((o, i) => o.values[sel[i]][1])
  const showText = g.text && g.text.when(vals)
  const t = showText ? text.trim().toUpperCase() : ''
  const html = useMemo(() => renderGift(g, sel, t), [g, sel, t])
  const price = giftPrice(g, sel)

  const add = () => {
    const labels = giftLabels(g, sel)
    onAdd({
      id: ['gift', g.id, ...sel, t].join('|'),
      name: g.name,
      desc: labels.join(' · ') + (t ? ` · “${t}”` : ''),
      price,
      gift: { id: g.id, sel, text: t },
    })
    onClose()
  }

  return (
    <div className="mdl" onClick={onClose}>
      <div className="mdl-box" role="dialog" aria-modal="true" aria-label={g.name} onClick={(e) => e.stopPropagation()}>
        <Svg className="mdl-art pic" html={html} style={{ background: g.bg }} />
        <div>
          <button className="ib mdl-x" onClick={onClose} aria-label="Close">✕</button>
          <p className="eyebrow">Make it yours</p>
          <h2 className="d" style={{ fontSize: 30 }}>{g.name}</h2>

          {g.options.map((o, i) => {
            const isColor = /^#/.test(o.values[0][1])
            return (
              <div key={o.label}>
                <p className="opt-l"><b>{o.label}</b> — {o.values[sel[i]][0]}</p>
                <div className={isColor ? 'opt-sw' : 'chips opt'}>
                  {o.values.map((v, j) => (
                    <button
                      key={v[0]}
                      className={isColor ? '' : 'chip'}
                      style={isColor ? { background: v[1] } : undefined}
                      title={v[0]}
                      aria-label={v[0]}
                      aria-pressed={sel[i] === j}
                      onClick={() => setSel((s) => s.map((x, k) => (k === i ? j : x)))}
                    >
                       {isColor ? '' : v[0]}
                    </button>
                  ))}
                </div>
              </div>
            )
          })}

          {showText && (
            <label className="txt-in">
              <b>{g.text.label}</b>
              <input value={text} maxLength={2} onChange={(e) => setText(e.target.value)} placeholder="P" />
            </label>
          )}

          <div className="mdl-foot">
            <b className="d" style={{ fontSize: 28 }}>{price.toLocaleString('en-US')} EGP</b>
            <span style={{ display: 'flex', gap: 8 }}>
              <button className="btn alt sm" onClick={onClose}>Cancel</button>
              <button className="btn sm" onClick={add}>Add to cart</button>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}