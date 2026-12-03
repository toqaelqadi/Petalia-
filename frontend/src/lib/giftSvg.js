import { flower } from './flowerSvg.js'

let U = 0
const sd = (h, a) => {
  const n = parseInt(h.slice(1), 16)
  const f = (x) => Math.max(0, Math.min(255, Math.round(a > 0 ? x + (255 - x) * a : x * (1 + a))))
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(f).map((x) => x.toString(16).padStart(2, '0')).join('')
}
const cg = (id, c) =>
  `<linearGradient id='${id}' x1='0' x2='1'><stop offset='0' stop-color='${sd(c, -0.32)}'/><stop offset='.3' stop-color='${sd(c, 0.28)}'/><stop offset='.65' stop-color='${c}'/><stop offset='1' stop-color='${sd(c, -0.5)}'/></linearGradient>`
const ink = (c) => {
  const n = parseInt(c.slice(1), 16)
  return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.6 + (n & 255) * 0.1 > 150 ? '#2A0E1A' : '#FFF4EC'
}
const S = (defs, body) =>
  `<svg class='gs' viewBox='0 0 100 100' aria-hidden='true'><defs>${defs}</defs><ellipse cx='50' cy='92' rx='32' ry='4' fill='rgba(0,0,0,.28)'/>${body}</svg>`

export function mug(c, p = 'heart', t = 'P') {
  const id = 'm' + ++U, i = ink(c)
  const pr =
    p === 'heart'
      ? `<path d='M46 74C33 64 38 51 46 59c8-8 13 5 0 15z' fill='${i}'/>`
      : p === 'init'
      ? `<text x='46' y='68' text-anchor='middle' font-family='Playfair Display,serif' font-style='italic' font-weight='700' font-size='26' fill='${i}'>${t}</text>`
      : `<g transform='translate(46 62) scale(.3)'>${flower('rose').replace(/^<svg[^>]*>/, '').replace('</svg>', '')}</g>`
  return S(
    cg(id, c),
    `<path d='M67 42q22 0 22 17t-22 17' fill='none' stroke='${sd(c, -0.25)}' stroke-width='7.5'/><path d='M67 42q22 0 22 17t-22 17' fill='none' stroke='${sd(c, 0.25)}' stroke-width='1.6' opacity='.6'/><rect x='24' y='30' width='44' height='56' rx='9' fill='url(#${id})'/><ellipse cx='46' cy='30' rx='22' ry='6' fill='${sd(c, 0.35)}'/><ellipse cx='46' cy='31' rx='19' ry='4.6' fill='#3A1A10'/><ellipse cx='42' cy='30' rx='8' ry='1.4' fill='#fff' opacity='.2'/>${pr}<rect x='29' y='38' width='4' height='42' rx='2' fill='#fff' opacity='.35'/>`
  )
}

export function candle(jar, scent, label = 'Rose') {
  const id = 'k' + ++U, w = sd(scent, 0.55)
  return S(
    cg(id, jar) +
      `<radialGradient id='${id}f' cx='.5' cy='.7'><stop offset='0' stop-color='#FFF6C2'/><stop offset='.5' stop-color='#FFB63D'/><stop offset='1' stop-color='#FF6A1F'/></radialGradient><radialGradient id='${id}g'><stop offset='0' stop-color='#FFD36B' stop-opacity='.55'/><stop offset='1' stop-color='#FFD36B' stop-opacity='0'/></radialGradient>`,
    `<circle cx='50' cy='30' r='26' fill='url(#${id}g)'/><rect x='24' y='40' width='52' height='48' rx='9' fill='url(#${id})'/><ellipse cx='50' cy='42' rx='26' ry='5' fill='${w}'/><ellipse cx='50' cy='42.5' rx='22' ry='3.4' fill='${sd(w, -0.12)}'/><path d='M50 42V33' stroke='#2A0E1A' stroke-width='1.5'/><path d='M50 14c7 9 7 15 0 19-7-4-7-10 0-19z' fill='url(#${id}f)'/><rect x='33' y='56' width='34' height='20' rx='3' fill='#FFF3DE'/><text x='50' y='68' text-anchor='middle' font-family='Playfair Display,serif' font-style='italic' font-size='8' fill='#4A0E27'>${label}</text><rect x='29' y='47' width='4' height='36' rx='2' fill='#fff' opacity='.3'/>`
  )
}

export function bear(shape = 'bear', f = '#D9A066', tie = '#A31F47') {
  const id = 'b' + ++U, pa = shape === 'panda', fur = pa ? '#F7F4F0' : f, dk = '#1C1620'
  const U1 = `url(#${id})`, L = pa ? dk : U1
  const ears =
    shape === 'bunny'
      ? `<ellipse cx='36' cy='18' rx='7' ry='19' fill='${U1}' transform='rotate(-10 36 30)'/><ellipse cx='64' cy='18' rx='7' ry='19' fill='${U1}' transform='rotate(10 64 30)'/><ellipse cx='36' cy='19' rx='3.4' ry='14' fill='#F2B5C6' transform='rotate(-10 36 30)'/><ellipse cx='64' cy='19' rx='3.4' ry='14' fill='#F2B5C6' transform='rotate(10 64 30)'/>`
      : `<circle cx='29' cy='27' r='10' fill='${L}'/><circle cx='71' cy='27' r='10' fill='${L}'/>${pa ? '' : `<circle cx='29' cy='27' r='5' fill='${sd(f, 0.4)}'/><circle cx='71' cy='27' r='5' fill='${sd(f, 0.4)}'/>`}`
  return S(
    `<radialGradient id='${id}' cx='.4' cy='.3' r='.9'><stop offset='0' stop-color='${sd(fur, 0.35)}'/><stop offset='.6' stop-color='${fur}'/><stop offset='1' stop-color='${sd(fur, -0.3)}'/></radialGradient>`,
    `${ears}<ellipse cx='50' cy='74' rx='25' ry='21' fill='${U1}'/><ellipse cx='27' cy='70' rx='7.5' ry='13' fill='${L}' transform='rotate(22 27 70)'/><ellipse cx='73' cy='70' rx='7.5' ry='13' fill='${L}' transform='rotate(-22 73 70)'/><ellipse cx='36' cy='90' rx='9' ry='6' fill='${L}'/><ellipse cx='64' cy='90' rx='9' ry='6' fill='${L}'/><ellipse cx='50' cy='78' rx='13' ry='12' fill='${sd(fur, 0.3)}' opacity='.6'/><circle cx='50' cy='46' r='23' fill='${U1}'/>${pa ? `<ellipse cx='40' cy='43' rx='6' ry='8' fill='${dk}' transform='rotate(20 40 43)'/><ellipse cx='60' cy='43' rx='6' ry='8' fill='${dk}' transform='rotate(-20 60 43)'/>` : ''}<ellipse cx='50' cy='54' rx='10.5' ry='8' fill='${sd(fur, 0.4)}'/><ellipse cx='50' cy='50.5' rx='3.6' ry='2.6' fill='#2A1208'/><path d='M50 53v3M46 57q4 3 8 0' stroke='#2A1208' stroke-width='1' fill='none' stroke-linecap='round'/><circle cx='41' cy='43' r='2.6' fill='#1A0A06'/><circle cx='59' cy='43' r='2.6' fill='#1A0A06'/><circle cx='40.2' cy='42.2' r='.9' fill='#fff'/><circle cx='58.2' cy='42.2' r='.9' fill='#fff'/><path d='M50 68l-10-5v10zM50 68l10-5v10z' fill='${tie}'/><circle cx='50' cy='68' r='3' fill='${sd(tie, -0.3)}'/>`
  )
}

export function choc(a = 'dark', n = 6, bc = '#4A0E27') {
  const id = 'c' + ++U
  const TY = { dark: ['#8A5230', '#24100A'], milk: ['#C58352', '#5A2F18'], ruby: ['#F7B3C6', '#B8456B'] }
  const ks3 = ['dark', 'milk', 'ruby']
  const cols = n === 12 ? 4 : 3, rows = n / cols, w = 68 / cols, h = 46 / rows, r = Math.min(w, h) / 2 - 1.4
  let p = ''
  for (let i = 0; i < n; i++) {
    const t = a === 'mix' ? ks3[i % 3] : a, x = 16 + w * (i % cols) + w / 2, y = 40 + h * (Math.floor(i / cols) + 0.5)
    p +=
      `<circle cx='${x}' cy='${y}' r='${r + 1.2}' fill='#C9A24B' opacity='.7'/>` +
      (i % 3 === 1
        ? `<rect x='${x - r}' y='${y - r}' width='${2 * r}' height='${2 * r}' rx='${r * 0.45}' fill='url(#${id}${t})'/>`
        : `<circle cx='${x}' cy='${y}' r='${r}' fill='url(#${id}${t})'/>`) +
      `<ellipse cx='${x - r * 0.3}' cy='${y - r * 0.4}' rx='${r * 0.38}' ry='${r * 0.2}' fill='#fff' opacity='.5'/>` +
      (i % 2
        ? `<path d='M${x - r * 0.7} ${y + r * 0.2}l${r * 1.4} ${-r * 0.5}M${x - r * 0.5} ${y + r * 0.6}l${r} ${-r * 0.4}' stroke='${t === 'dark' ? '#E8C98A' : '#FFF1EA'}' stroke-width='.9' opacity='.8'/>`
        : '')
  }
  return S(
    cg(id, bc) +
      Object.keys(TY).map((t) => `<radialGradient id='${id}${t}' cx='.35' cy='.3'><stop offset='0' stop-color='${TY[t][0]}'/><stop offset='1' stop-color='${TY[t][1]}'/></radialGradient>`).join(''),
    `<rect x='10' y='26' width='80' height='14' rx='4' fill='${sd(bc, -0.3)}'/><rect x='10' y='34' width='80' height='56' rx='5' fill='url(#${id})'/><rect x='15' y='39' width='70' height='46' rx='3' fill='#1B0A05'/>${p}<rect x='10' y='30' width='80' height='2' fill='#D9B15C'/>`
  )
}

export function box(c = '#7A1E47', rb = '#D9B15C') {
  const id = 'x' + ++U
  return S(
    cg(id, c) + cg(id + 'r', rb),
    `<rect x='14' y='46' width='72' height='44' rx='3' fill='url(#${id})'/><rect x='10' y='34' width='80' height='16' rx='3' fill='${sd(c, 0.14)}'/><rect x='10' y='34' width='80' height='4' rx='2' fill='#fff' opacity='.25'/><rect x='44' y='34' width='12' height='56' fill='url(#${id}r)'/><g fill='url(#${id}r)' stroke='${sd(rb, -0.45)}' stroke-width='.8'><ellipse cx='38' cy='27' rx='13' ry='7' transform='rotate(-24 38 27)'/><ellipse cx='62' cy='27' rx='13' ry='7' transform='rotate(24 62 27)'/><circle cx='50' cy='32' r='5'/></g>`
  )
}

export function perfume(c = '#E58AA6', label = '50 ml') {
  const id = 'p' + ++U
  return S(
    cg(id, c) + cg(id + 'g', '#D9B15C'),
    `<rect x='44' y='32' width='12' height='12' fill='url(#${id}g)'/><rect x='39' y='12' width='22' height='22' rx='4' fill='url(#${id}g)'/><rect x='29' y='44' width='42' height='44' rx='8' fill='url(#${id})' opacity='.94'/><rect x='34' y='50' width='5' height='32' rx='2.5' fill='#fff' opacity='.4'/><rect x='38' y='60' width='28' height='18' rx='2' fill='#FFF3DE'/><text x='52' y='70' text-anchor='middle' font-family='Playfair Display,serif' font-style='italic' font-size='6.5' fill='#4A0E27'>Petalia</text><text x='52' y='76' text-anchor='middle' font-size='4' fill='#6B4A57'>${label}</text>`
  )
}

export function frame(c = '#C9A24B') {
  const id = 'f' + ++U
  return S(
    cg(id, c),
    `<rect x='14' y='14' width='72' height='74' fill='url(#${id})'/><rect x='24' y='24' width='52' height='54' fill='#F6EFE6'/><rect x='24' y='24' width='52' height='54' fill='none' stroke='rgba(0,0,0,.3)' stroke-width='2'/>${flower('rose').replace('width="100%" height="100%"', 'x="30" y="32" width="40" height="40"')}`
  )
}
export function card(c = '#FFF1D6') {
  return S(
    '',
    `<rect x='12' y='28' width='76' height='56' rx='4' fill='${c}' stroke='${sd(c, -0.15)}'/><path d='M12 30L50 60L88 30' fill='${sd(c, -0.06)}' stroke='${sd(c, -0.15)}'/><circle cx='50' cy='58' r='9' fill='#A31F47'/><path d='M50 63c-7-4-6-9-2-9 2 0 2 1 2 2 0-1 0-2 2-2 4 0 5 5-2 9z' fill='#FFE0EA'/>`
  )
}