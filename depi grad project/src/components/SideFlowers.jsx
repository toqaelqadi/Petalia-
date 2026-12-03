import { useMemo } from 'react'
import { flower } from '../lib/flowerSvg'

const SF = [
  ['L','rosebg',180,8,-70,1,7], ['L','peony',150,33,-50,-1,9], ['L','lily',140,58,-55,1,8], ['L','fern',180,78,-65,-1,10],
  ['R','dahlia',170,12,-70,-1,8], ['R','sunflower',160,40,-65,1,9], ['R','lavender',160,64,-45,-1,7], ['R','eucalyptus',180,82,-65,1,11],
]
const PET = ['#E0457A','#A31F47','#FFD6E4','#F2B5C6','#FFF1EA','#D9B15C']

export default function SideFlowers() {
  const items = useMemo(() => SF.map((f) => ({ f, html: flower(f[1]) })), [])
  return (
    <div className="side-decor" aria-hidden="true">
      {items.map(({ f, html }, i) => (
        <div
          key={i}
          className="sf"
          style={{ [f[0] === 'L' ? 'left' : 'right']: f[4], top: `${f[3]}vh`, width: f[2], '--k': f[5] }}
        >
          <div style={{ animationDuration: `${f[6]}s` }} dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <i
          key={i}
          className="fp"
          style={{ left: `${(i * 83) % 100}vw`, '--dx': `${(i % 2 ? 1 : -1) * (60 + i * 9)}px`, animationDuration: `${22 + i * 2.5}s`, animationDelay: `-${i * 3.1}s` }}
        >
          <svg viewBox="0 0 20 30"><path d="M10 0C20 10 20 24 10 30 0 24 0 10 10 0z" fill={PET[i % 6]} /></svg>
        </i>
      ))}
    </div>
  )
}