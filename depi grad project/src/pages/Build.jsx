import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Svg from '../components/Svg'
import Bouquet3D from '../components/Bouquet3D'
import { K, FLOWER_KEYS, flower } from '../lib/flowerSvg'
import { getProduct } from '../data/products'
import { WR, RB, GREEN, BASE, MAX } from '../data/builder'

const ICONS = Object.fromEntries(FLOWER_KEYS.map((k) => [k, flower(k)]))
const FLOWERS = FLOWER_KEYS.filter((k) => !GREEN.includes(k))
const GREENS = FLOWER_KEYS.filter((k) => GREEN.includes(k))

const eg = (n) => n.toLocaleString('en-US') + ' EGP'

function load(id) {
  const p = id ? getProduct(id) : null
  const c = Object.fromEntries(FLOWER_KEYS.map((k) => [k, 0]))
  if (p?.type === 'bouquet') {
    p.stems.forEach((k) => c[k]++)
    return { c, w: { n: 'Bouquet', c1: p.paper, c2: p.paper, x: 0 }, r: p.ribbon, name: p.name }
  }
  
  return { c, w: { n: WR[0][0], c1: WR[0][1], c2: WR[0][2], x: WR[0][3] }, r: RB[0], name: '' }
}

const KEY = 'pt_build'
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }

export default function Build({ onAdd }) {
  const [sp] = useSearchParams()
  const b = sp.get('b')


  const [s, setS] = useState(() => {
  if (b) return load(b)
  const saved = read()?.s
  return saved?.c ? { ...load(null), ...saved, c: { ...load(null).c, ...saved.c } } : load(null)
  })
 const [msg, setMsg] = useState(() => (b ? '' : read()?.msg || ''))
 const [above, setAbove] = useState(false)

 // لما تيجي من View 3D على بوكيه جاهز
 useEffect(() => { if (b) { setS(load(b)); setMsg('') } }, [b])
 // حفظ تلقائي
 useEffect(() => {
   try { localStorage.setItem(KEY, JSON.stringify({ s, msg })) } catch {}
  }, [s, msg])



  const { c, w, r } = s
  const total = FLOWER_KEYS.reduce((n, k) => n + c[k], 0)
  const price = BASE + FLOWER_KEYS.reduce((n, k) => n + c[k] * K[k][3], 0) + w.x

  const stems = useMemo(() => {
    const mix = []
    for (let i = 0; i < MAX; i++) FLOWER_KEYS.forEach((k) => { if (c[k] > i) mix.push(k) })
    return [...mix.filter((k) => !GREEN.includes(k)), ...mix.filter((k) => GREEN.includes(k))]
  }, [c])

  const change = (k, d) => setS((o) => ({ ...o, c: { ...o.c, [k]: o.c[k] + d } }))
  const papers = WR.some((x) => x[1] === w.c1) ? WR : [[w.n, w.c1, w.c2, 0], ...WR]
  const ribbons = RB.includes(r) ? RB : [r, ...RB]

  const add = () => {
    if (!total) return
    const m = msg.trim()
    const label = FLOWER_KEYS.filter((k) => c[k]).map((k) => c[k] + ' ' + K[k][2].toLowerCase()).join(', ')
    onAdd({
      id: ['custom', FLOWER_KEYS.map((k) => c[k]).join('.'), w.c1, r, m].join('|'),
      name: s.name ? s.name + ' (custom)' : 'Custom bouquet',
      desc: label + ' · ' + w.n + ' paper',
      price,
      msg: m,
    })
  }

  const row = (k) => (
    <div className="st" key={k}>
      <Svg className="ic" html={ICONS[k]} />
      <b className="nm">{K[k][2]} <small>+{K[k][3]} EGP</small></b>
      <button className="q" aria-label={'Remove ' + K[k][2]} disabled={c[k] <= 0} onClick={() => change(k, -1)}>−</button>
      <b className="cnt">{c[k]}</b>
      <button className="q" aria-label={'Add ' + K[k][2]} disabled={total >= MAX} onClick={() => change(k, 1)}>+</button>
    </div>
  )

  return (
    <section className="section">
      <div className="w">
        <p className="eyebrow">The 3D bouquet builder</p>
        <h2 className="d" style={{ marginBottom: 30 }}>Your bouquet, in <span className="s">three</span> dimensions.</h2>

        <div className="bld">
          <div className="bs">
            <Bouquet3D
             stems={stems}
             wrap={w.c1}
             wrap2={w.c2}
             rib={r}
              top={170}
              tilt={above ? 58 : 12}
              drag3d
             interactive
             />
            <button className="btn alt sm topv" onClick={() => setAbove(!above)}>
              {above ? '↕ Front view' : '↕ View from above'}
            </button>
            <span className="hint">Drag to spin</span>
          </div>

          <div>
            <p className="eyebrow" style={{ marginBottom: 6 }}>Flowers</p>
            <div className="stems">
              {FLOWERS.map(row)}
              <p className="eyebrow" style={{ margin: '16px 0 2px' }}>Greenery &amp; fillers</p>
              {GREENS.map(row)}
            </div>
            <p className="mini">{total} / {MAX} stems</p>

            <p className="opt-t">Paper</p>
            <div className="swatches">
              {papers.map((x) => (
                <button key={x[1]} title={x[0]} aria-label={x[0] + ' paper'} aria-pressed={w.c1 === x[1]}
                  style={{ background: x[1] }}
                  onClick={() => setS((o) => ({ ...o, w: { n: x[0], c1: x[1], c2: x[2], x: x[3] } }))} />
              ))}
            </div>

            <p className="opt-t">Ribbon</p>
            <div className="swatches">
              {ribbons.map((x) => (
                <button key={x} aria-label={'Ribbon ' + x} aria-pressed={r === x} style={{ background: x }}
                  onClick={() => setS((o) => ({ ...o, r: x }))} />
              ))}
            </div>

            <label className="opt-t" htmlFor="cm">Card message <small>(optional)</small></label>
            <textarea id="cm" className="cm" rows={3} maxLength={180} value={msg}
              onChange={(e) => setMsg(e.target.value)} placeholder="Write a message for the handwritten card…" />
            <p className="mini" style={{ textAlign: 'right' }}>{msg.length}/180</p>

            <div className="row" style={{ padding: 0 }}>
              <div>
                <small style={{ color: 'var(--mut)' }}>Your bouquet</small>
                <div className="d" style={{ fontSize: 34, fontWeight: 700 }}>{eg(price)}</div>
              </div>
              <button className="btn add-main" disabled={!total} onClick={add}>Add to cart</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}