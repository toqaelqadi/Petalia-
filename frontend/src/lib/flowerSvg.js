let U = 0
const SK = 'stroke="rgba(40,0,20,.22)" stroke-width=".7"'

export const K = {
  rose: ['#E11D48', '#6E0F2C', 'Roses', 45],
  peony: ['#FF8DB5', '#D93E83', 'Peonies', 60],
  tulip: ['#FF5A2A', '#FFC93C', 'Tulips', 30],
  sunflower: ['#FFC93C', '#E8890C', 'Sunflowers', 35],
  lavender: ['#9B7CF5', '#5B3FD6', 'Lavender', 25],
  daisy: ['#FFFFFF', '#E4D6C6', 'Daisies', 20],
  rosebg: ['#A31F47', '#3E0719', 'Burgundy roses', 50],
  dahlia: ['#C2185B', '#5A0A2E', 'Dahlias', 55],
  lily: ['#FFF4F8', '#E8A0BF', 'Lilies', 55],
  hydrangea: ['#A9BDF7', '#5B6FD6', 'Hydrangea', 50],
  ranunculus: ['#FFB07A', '#E0602A', 'Ranunculus', 40],
  carnation: ['#FF5C7A', '#B3123F', 'Carnations', 25],
  eucalyptus: ['#9CC4AE', '#4F7F6A', 'Eucalyptus', 15],
  fern: ['#58C08A', '#1E6B47', 'Fern', 10],
  gypso: ['#FFFFFF', '#DCD3EC', 'Baby’s breath', 15],
  ruscus: ['#2E8B5E', '#14452F', 'Ruscus', 10],
}
export const FLOWER_KEYS = Object.keys(K)

const GR = { eucalyptus: 1, fern: 1, gypso: 1, ruscus: 1 }
const KA = { rosebg: 'rose', ranunculus: 'peony', carnation: 'peony' }
const NK = new Set(['lily', 'hydrangea', 'dahlia', 'eucalyptus', 'fern', 'gypso', 'ruscus'])

const P = (n, rx, ry, d, o, f, x = '') =>
  Array.from({ length: n }, (_, i) =>
    `<ellipse cx="0" cy="${-d}" rx="${rx}" ry="${ry}" fill="${f}" transform="rotate(${o + (i * 360) / n + (i % 2 ? 2 : -2)})" ${x}/>`
  ).join('')

function NF(k, g, c1, c2) {
  const f = (n, d = 1) => n.toFixed(d)
  let s = ''
  if (k == 'lily') {
    s = P(6, 8, 24, 20, 30, g, SK) + P(6, 9, 26, 22, 0, g, SK)
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3, x = f(Math.sin(a) * 18), y = f(-Math.cos(a) * 18)
      s += `<path d="M0 0L${x} ${y}" stroke="#8A4A2A" stroke-width="1"/><circle cx="${x}" cy="${y}" r="2.4" fill="#C0622F"/>`
    }
    return s + '<circle r="3" fill="#9BC53D"/>'
  }
  if (k == 'hydrangea') {
    for (let i = 0; i < 44; i++) {
      const a = i * 2.39996, r = 5.6 * Math.sqrt(i), x = f(r * Math.cos(a)), y = f(r * Math.sin(a))
      s += `<circle cx="${x}" cy="${y}" r="6.4" fill="${i % 3 ? g : c1}" stroke="rgba(30,20,80,.25)" stroke-width=".6"/><circle cx="${x}" cy="${y}" r="1.3" fill="#F2E7B0"/>`
    }
    return s
  }
  if (k == 'dahlia')
    return P(16, 6, 20, 26, 0, g, SK) + P(14, 6, 17, 19, 12, g, SK) + P(12, 5, 13, 13, 6, g, SK) + P(10, 4, 9, 8, 0, g, SK) + `<circle r="3" fill="${c2}"/>`
  if (k == 'eucalyptus') {
    s = '<path d="M0 46Q-6 0 2 -46" stroke="#5B7F6C" stroke-width="2" fill="none"/>'
    for (let i = 0; i < 9; i++)
      s += `<ellipse cx="${i % 2 ? 10 : -10}" cy="${38 - i * 9.5}" rx="${9 - i * 0.4}" ry="${11 - i * 0.5}" fill="${g}" stroke="rgba(20,60,40,.3)" stroke-width=".6"/>`
    return s + `<ellipse cy="-46" rx="5" ry="6" fill="${g}"/>`
  }
  if (k == 'fern') {
    s = '<path d="M0 46Q-8 0 4 -44" stroke="#1E6B47" stroke-width="2" fill="none"/>'
    for (let i = 0; i < 14; i++) {
      const y = 40 - i * 6.2, L = 15 - i * 0.7
      s += `<ellipse cx="${-L / 2 - 1}" cy="${y}" rx="${L / 2}" ry="2.6" fill="${g}" transform="rotate(-24 0 ${y})"/><ellipse cx="${L / 2 + 1}" cy="${y - 2}" rx="${L / 2}" ry="2.6" fill="${g}" transform="rotate(24 0 ${y - 2})"/>`
    }
    return s
  }
  if (k == 'gypso') {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, r = 8 + i * 3.6
      s += `<path d="M0 46Q${f(Math.cos(a) * r * 0.5, 0)} 10 ${f(Math.cos(a) * r, 0)} ${f(-Math.abs(Math.sin(a)) * r, 0)}" stroke="#7FA88D" stroke-width="1" fill="none"/>`
    }
    for (let i = 0; i < 60; i++) {
      const a = i * 2.39996, r = 4.5 * Math.sqrt(i)
      s += `<circle cx="${f(r * Math.cos(a))}" cy="${f(r * Math.sin(a) - 6)}" r="${2 + (i % 3) * 0.7}" fill="#fff" stroke="rgba(120,110,150,.35)" stroke-width=".4"/>`
    }
    return s
  }
  for (let i = 0; i < 8; i++) {
    const y = 34 - i * 10
    s += `<ellipse cx="-9" cy="${y}" rx="6" ry="14" fill="${g}" stroke="rgba(0,40,20,.35)" stroke-width=".6" transform="rotate(-32 -9 ${y})"/><ellipse cx="9" cy="${y - 4}" rx="6" ry="14" fill="${g}" stroke="rgba(0,40,20,.35)" stroke-width=".6" transform="rotate(32 9 ${y - 4})"/>`
  }
  return '<path d="M0 46V-40" stroke="#14452F" stroke-width="2"/>' + s
}

export function flower(k0) {
  const k = KA[k0] || k0, id = 'g' + ++U, [c1, c2] = K[k0], g = `url(#${id})`
  let b = ''
  if (k == 'rose')
    b = P(7, 17, 24, 24, 0, g, SK) + P(6, 14, 20, 17, 22, g, SK) + P(5, 11, 16, 11, 40, g, SK) + P(4, 8, 12, 6, 10, g, SK) +
      `<circle r="6" fill="${c2}"/><path d="M-5 0a5 5 0 0 1 10 0" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/>`
  else if (k == 'peony')
    b = P(10, 15, 23, 26, 0, g, SK) + P(9, 13, 20, 19, 15, g, SK) + P(8, 11, 16, 13, 30, g, SK) + P(7, 9, 12, 8, 5, g, SK) + P(5, 6, 8, 3, 0, g, SK) + `<circle r="3" fill="#FFD36B"/>`
  else if (k == 'tulip')
    b = P(2, 17, 34, 6, -25, g, SK) + `<ellipse cy="-8" rx="15" ry="34" fill="${g}" ${SK}/>` + `<path d="M0 -40v70" stroke="rgba(255,255,255,.25)" stroke-width="1.5"/>`
  else if (k == 'sunflower') {
    let d = ''
    for (let i = 0; i < 70; i++) {
      const a = i * 2.39996, r = 1.9 * Math.sqrt(i)
      d += `<circle cx="${(r * Math.cos(a)).toFixed(1)}" cy="${(r * Math.sin(a)).toFixed(1)}" r="1.2" fill="${i % 3 ? '#A3601E' : '#E8B04A'}"/>`
    }
    b = P(18, 6, 18, 30, 0, g, SK) + P(18, 5.5, 15, 25, 10, g, SK) + `<circle r="17" fill="#4A2810"/><circle r="15" fill="#6B3A14"/>` + d
  } else if (k == 'lavender') {
    for (let i = 0; i < 14; i++) {
      const y = 38 - i * 5.8, s = Math.max(3.4 - i * 0.1, 1.8)
      b += `<ellipse cx="-5.5" cy="${y}" rx="${s + 1}" ry="${s + 2.5}" fill="${g}" transform="rotate(-24 -5.5 ${y})"/><ellipse cx="5.5" cy="${y - 2.5}" rx="${s + 1}" ry="${s + 2.5}" fill="${i % 2 ? c1 : c2}" transform="rotate(24 5.5 ${y - 2.5})"/>`
    }
    b += `<ellipse cy="-46" rx="2.4" ry="4" fill="${c1}"/>`
  } else if (NK.has(k)) b = NF(k, g, c1, c2)
  else
    b = P(14, 4.6, 18, 22, 0, g, 'stroke="rgba(120,90,60,.3)" stroke-width=".6"') + P(14, 4.2, 14, 19, 13, g) +
      `<circle r="10" fill="url(#${id}c)"/><circle r="10" fill="none" stroke="rgba(0,0,0,.2)"/>`

  const pg = k == 'sunflower' || k == 'tulip'
    ? `<stop offset="0" stop-color="${c2}"/><stop offset=".7" stop-color="${c1}"/>`
    : `<stop offset="0" stop-color="${c2}"/><stop offset=".62" stop-color="${c1}"/><stop offset="1" stop-color="#fff" stop-opacity=".4"/>`
  return `<svg viewBox="-50 -50 100 100" width="100%" height="100%" aria-hidden="true"><defs><radialGradient id="${id}" cx=".5"
   cy="1" r="1.05">${pg}</radialGradient><radialGradient id="${id}c">
   <stop offset="0" stop-color="#FFE27A"/><stop offset="1" stop-color="#E8A317"/>
   </radialGradient></defs>
   ${b}</svg>`
}

const POS = [[100,34,50],[58,50,46],[142,50,46],[38,76,42],[162,76,42],[80,64,50],[120,64,50],[68,92,46],[132,92,46],[100,86,52]]

// p = [name, desc, price, kinds[], bgColor, paperColor, ribbonColor]
export function bq(p) {
  const ks = p[3], id = 'b' + ++U
  let s = `<svg class="bq" viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="${id}p" x1="0" x2="1"><stop offset="0" stop-color="${p[5]}"/><stop offset=".5" stop-color="${p[5]}" stop-opacity=".82"/><stop offset="1" stop-color="${p[5]}"/></linearGradient><linearGradient id="${id}l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4CB27E"/><stop offset="1" stop-color="#1E6B47"/></linearGradient></defs>`
  ;[-66, -44, -22, 22, 44, 66].forEach((a, i) => {
    s += `<ellipse cx="100" cy="${84 - (i % 3) * 3}" rx="9" ry="34" fill="url(#${id}l)" stroke="rgba(0,40,20,.3)" stroke-width=".6" transform="rotate(${a} 100 118)"/>`
  })
  POS.forEach((q) => {
    s += `<path d="M${q[0]} ${q[1]} Q${(q[0] + 100) / 2} ${(q[1] + 118) / 2 + 6} ${100 + (q[0] - 100) * 0.12} 118" stroke="#2E8B5E" stroke-width="2.4" fill="none"/>`
  })
  s += `<polygon points="56,112 144,112 107,197 93,197" fill="url(#${id}p)"/><polygon points="56,112 144,112 100,170" fill="#fff" opacity=".22"/><polygon points="56,112 80,112 96,197 93,197" fill="#000" opacity=".16"/><polygon points="144,112 122,112 104,197 107,197" fill="#000" opacity=".16"/><g fill="${p[6]}" stroke="rgba(0,0,0,.3)" stroke-width=".8"><polygon points="71.5,146 128.5,146 127.5,156 72.5,156"/><ellipse cx="87" cy="151" rx="11" ry="6" transform="rotate(-18 87 151)"/><ellipse cx="113" cy="151" rx="11" ry="6" transform="rotate(18 113 151)"/><circle cx="100" cy="151" r="5"/></g>`
  POS.forEach((q, i) => {
    s += flower(ks[i % ks.length]).replace('width="100%" height="100%"', `x="${q[0] - q[2] / 2}" y="${q[1] - q[2] / 2}" width="${q[2]}" height="${q[2]}"`)
  })
  return s + '</svg>'
}

// ---- gift box (used on the Home "Gifts" card) ----
const sd = (h, a) => {
  const n = parseInt(h.slice(1), 16)
  const f = (x) => Math.max(0, Math.min(255, Math.round(a > 0 ? x + (255 - x) * a : x * (1 + a))))
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(f).map((x) => x.toString(16).padStart(2, '0')).join('')
}
const cg = (id, c) =>
  `<linearGradient id='${id}' x1='0' x2='1'><stop offset='0' stop-color='${sd(c, -0.32)}'/><stop offset='.3' stop-color='${sd(c, 0.28)}'/><stop offset='.65' stop-color='${c}'/><stop offset='1' stop-color='${sd(c, -0.5)}'/></linearGradient>`

export function giftBox(c = '#7A1E47', rb = '#D9B15C') {
  const id = 'x' + ++U
  return `<svg class='gs' viewBox='0 0 100 100' aria-hidden='true'><defs>${cg(id, c) + cg(id + 'r', rb)}</defs><ellipse cx='50' cy='92' rx='32' ry='4' fill='rgba(0,0,0,.28)'/><rect x='14' y='46' width='72' height='44' rx='3' fill='url(#${id})'/><rect x='10' y='34' width='80' height='16' rx='3' fill='${sd(c, 0.14)}'/><rect x='10' y='34' width='80' height='4' rx='2' fill='#fff' opacity='.25'/><rect x='44' y='34' width='12' height='56' fill='url(#${id}r)'/><g fill='url(#${id}r)' stroke='${sd(rb, -0.45)}' stroke-width='.8'><ellipse cx='38' cy='27' rx='13' ry='7' transform='rotate(-24 38 27)'/><ellipse cx='62' cy='27' rx='13' ry='7' transform='rotate(24 62 27)'/><circle cx='50' cy='32' r='5'/></g></svg>`
}