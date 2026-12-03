import { useEffect, useMemo, useRef } from 'react'
import { flower } from '../lib/flowerSvg'

const R = 92          // نصف قطر توزيع الورد (أصغر من فوهة الورق عشان الورد ميطلعش برا)


export default function Bouquet3D({
  stems,
  wrap = '#FF8FB5',
  wrap2 = '#FFB3CC',
  rib = '#E11D48',
  spin = true,
  top = 190,
  tilt = 12,
  drag3d = false,
  interactive = false,
}) {
  const sceneRef = useRef(null)
  const rigRef = useRef(null)
  const spinRef = useRef(null)
  const st = useRef({ a: -20, t: tilt, tt: tilt, drag: false, x: 0, y: 0 })

  const html = useMemo(() => {
    const n = stems.length

    const fl = stems.map((k, i) => {
      const a = i * 2.39996
      const r = n < 2 ? 0 : R * Math.sqrt((i + 0.5) / n)
      const s = (k === 'lavender' ? 72 : k === 'sunflower' ? 98 : 88) + (i % 3) * 4
      const cx = Math.round(r * Math.cos(a))
      const z = Math.round(r * Math.sin(a))
      const cy = Math.round(40 - (R - r) * 0.55)
      const dist = Math.hypot(cx, z)                      // بُعد الوردة عن المحور
      const bottom = Math.max(cy + 18, 70 + 0.78 * 298 * (1 - dist / 120) * 0.75) // قاع العود حسب ضيق الورق
      const len = Math.max(14, bottom - cy)
      return `<div style="position:absolute;left:0;top:0;width:0;height:0;transform-style:preserve-3d;transform:translate3d(${cx}px,${cy}px,${z}px)">
        <div class="sb3d" style="position:absolute;left:-1.5px;top:0;width:3px;height:${len}px;background:linear-gradient(90deg,#1E6B47,#52B87F,#1E6B47);border-radius:2px"></div>
        <div class="hd3d" style="position:absolute;left:${-s / 2}px;top:${-s / 2}px;width:${s}px;height:${s}px">${flower(k, false)}</div>
      </div>`
    }).join('')

    let paper = ''
    for (let k = 0; k < 12; k++) {
      paper += `<div style="position:absolute;left:-36px;top:70px;width:72px;height:298px;transform-origin:50% 0;transform:rotateY(${k * 30}deg) translateZ(120px) rotateX(-19.6deg);background:linear-gradient(90deg,rgba(0,0,0,.22),rgba(255,255,255,.28) 35%,rgba(0,0,0,.08) 60%,rgba(0,0,0,.25)),linear-gradient(180deg,rgba(255,255,255,.2),rgba(0,0,0,.12)),${k % 2 ? wrap : wrap2};clip-path:polygon(0 0,100% 0,58.5% 100%,41.5% 100%)"></div><div style="position:absolute;left:-17px;top:258px;width:34px;height:24px;transform:rotateY(${k * 30}deg) translateZ(57px);background:linear-gradient(90deg,rgba(0,0,0,.3),rgba(255,255,255,.35) 50%,rgba(0,0,0,.3)),${rib}"></div>`
    }
    return paper + fl
  }, [stems, wrap, wrap2, rib])

  useEffect(() => { st.current.tt = tilt }, [tilt])

  useEffect(() => {
    const el = spinRef.current, rig = rigRef.current, scene = sceneRef.current
    if (!el || !rig || !scene) return
    const sb = [...el.querySelectorAll('.sb3d')]
    const hd = [...el.querySelectorAll('.hd3d')]
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf
    const tick = () => {
      const s = st.current
      if (!s.drag && spin && !reduce) s.a += 0.35
      s.t += (s.tt - s.t) * 0.08
      rig.style.transform = `rotateX(${-s.t}deg)`
      el.style.transform = `rotateY(${s.a}deg)`
      sb.forEach((b) => (b.style.transform = `rotateY(${-s.a}deg) translateZ(-2px)`))
      hd.forEach((b) => (b.style.transform = `rotateY(${-s.a}deg) rotateX(${s.t}deg)`))
      raf = requestAnimationFrame(tick)
    }
    tick()

    const down = (e) => { if (!interactive) return; const s = st.current; s.drag = true; s.x = e.clientX; s.y = e.clientY; scene.setPointerCapture(e.pointerId) }
    const move = (e) => {
      const s = st.current
      if (!s.drag) return
      s.a += (e.clientX - s.x) * 0.6
      if (drag3d) s.tt = Math.max(0, Math.min(80, s.tt + (e.clientY - s.y) * 0.3))
      s.x = e.clientX; s.y = e.clientY
    }
    const up = () => (st.current.drag = false)
    scene.addEventListener('pointerdown', down)
    scene.addEventListener('pointermove', move)
    scene.addEventListener('pointerup', up)
    scene.addEventListener('pointercancel', up)
    return () => {
      cancelAnimationFrame(raf)
      scene.removeEventListener('pointerdown', down)
      scene.removeEventListener('pointermove', move)
      scene.removeEventListener('pointerup', up)
      scene.removeEventListener('pointercancel', up)
    }
  }, [spin, html, drag3d, interactive])

  return (
   <div
    className="scene3d"
    ref={sceneRef}
    style={{
     touchAction: drag3d ? 'none' : 'pan-y',
       cursor: interactive ? undefined : 'default'
      }}
      role="img"
      aria-label="A bouquet rotating in 3D.">
      <div className="rig3d" ref={rigRef} style={{ top, transformOrigin: '0 150px' }}>
        <div ref={spinRef} className="spin3d" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </div>
  )
}