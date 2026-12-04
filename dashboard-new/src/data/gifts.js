import * as G from '../lib/giftSvg.js'

const SW = [['White', '#F4EFE8'], ['Burgundy', '#7A1E47'], ['Sage', '#9DB8A0'], ['Navy', '#1F2E55'], ['Butter', '#F2D77E'], ['Black', '#1C1620'], ['Terracotta', '#C4694A'], ['Sky', '#9CC3E8']]
const TIE = [['Wine', '#A31F47'], ['Navy', '#1F2E55'], ['Gold', '#D9B15C'], ['Sage', '#6E9C7E']]

// values: [الاسم, القيمة, سعر إضافي]  |  لو القيمة لون (#...) بتظهر كدايرة لون
export const GIFTS = [
  { id: 'choc', name: 'Chocolate box', price: 180, bg: '#EFE3D3',
    options: [
      { label: 'Assortment', values: [['Dark', 'dark'], ['Milk', 'milk'], ['Ruby', 'ruby'], ['Assorted', 'mix']] },
      { label: 'Box size', values: [['6 pieces', 6, 0], ['9 pieces', 9, 90], ['12 pieces', 12, 200]] },
      { label: 'Box color', values: [['Wine', '#4A0E27'], ['Ivory', '#F4EDE0'], ['Emerald', '#1E6B47'], ['Black', '#1C1620']] },
    ],
    render: (v) => G.choc(v[0], v[1], v[2]) },

  { id: 'mug', name: 'Personalized mug', price: 140, bg: '#E4EEE6',
    options: [
      { label: 'Color', values: SW },
      { label: 'Print', values: [['Heart', 'heart'], ['Initial', 'init'], ['Flower', 'flower']] },
    ],
    text: { label: 'Initial (1–2 letters)', when: (v) => v[1] === 'init' },
    render: (v, t) => G.mug(v[0], v[1], (t || 'P').replace(/[<&]/g, '')) },

  { id: 'candle', name: 'Scented candle', price: 150, bg: '#E5ECF5',
    options: [
      { label: 'Jar', values: [['Burgundy', '#7A1E47'], ['Ivory', '#F1E8D8'], ['Sage', '#8FAE95'], ['Black', '#1C1620'], ['Amber glass', '#B8742A']] },
      { label: 'Scent', values: [['Rose', '#E85D8A'], ['Vanilla', '#F3D9A4'], ['Lavender', '#9B7CF5'], ['Amber', '#E0A040']] },
    ],
    render: (v, t, n) => G.candle(v[0], v[1], n[1]) },

  { id: 'bear', name: 'Plush toy', price: 210, bg: '#F8EDD2',
    options: [
      { label: 'Shape', values: [['Bear', 'bear'], ['Bunny', 'bunny'], ['Panda', 'panda']] },
      { label: 'Fur', values: [['Honey', '#D9A066'], ['Cream', '#F1E3CF'], ['Rose', '#F2B5C6'], ['Grey', '#B9B4BC']] },
      { label: 'Bow tie', values: TIE },
    ],
    render: (v) => G.bear(v[0], v[1], v[2]) },

  { id: 'box', name: 'Gift box', price: 320, bg: '#DDEBE8',
    options: [
      { label: 'Box color', values: SW },
      { label: 'Ribbon', values: [['Gold', '#D9B15C'], ['Wine', '#7A1E47'], ['White', '#F4EFE8'], ['Black', '#1C1620'], ['Sage', '#9DB8A0']] },
    ],
    render: (v) => G.box(v[0], v[1]) },

  { id: 'perfume', name: 'Perfume', price: 420, bg: '#F1E8F3',
    options: [
      { label: 'Bottle', values: [['Rose', '#E58AA6'], ['Amber', '#D8903A'], ['Emerald', '#2E8B5E'], ['Sapphire', '#3B5BA8']] },
      { label: 'Size', values: [['30 ml', 30, 0], ['50 ml', 50, 160], ['100 ml', 100, 380]] },
    ],
    render: (v, t, n) => G.perfume(v[0], n[1]) },

  { id: 'frame', name: 'Photo frame', price: 160, bg: '#EAE5DA',
    options: [{ label: 'Finish', values: [['Gold', '#C9A24B'], ['Walnut', '#6B4226'], ['Black', '#1C1620'], ['White', '#F4EFE8']] }],
    render: (v) => G.frame(v[0]) },

  { id: 'card', name: 'Handwritten card', price: 40, bg: '#E4EEE6',
    options: [{ label: 'Envelope', values: [['Cream', '#FFF1D6'], ['Blush', '#FFD6E4'], ['Sage', '#D9E8DC'], ['Lilac', '#E4DCFF']] }],
    render: (v) => G.card(v[0]) },
]

export const getGift = (id) => GIFTS.find((g) => g.id === id)

export const renderGift = (g, sel, text = '') => {
  const vals = g.options.map((o, i) => o.values[sel[i]])
  return g.render(vals.map((v) => v[1]), text, vals.map((v) => v[0]))
}
export const giftPrice = (g, sel) => g.price + g.options.reduce((s, o, i) => s + (o.values[sel[i]][2] || 0), 0)
export const giftLabels = (g, sel) => g.options.map((o, i) => o.values[sel[i]][0])

// عناصر للعرض في الشوب (كارت واحد لكل نوع)
export const GIFT_ITEMS = GIFTS.map((g, i) => ({
  id: 'gift-' + g.id, gid: g.id, type: 'gift', name: g.name, price: g.price, bg: g.bg,
  desc: 'Choose ' + g.options.map((o) => o.label.toLowerCase()).join(', '),
  stock: true, flowers: [], colors: [], sold: 300 - i * 20,
  art: () => renderGift(g, g.options.map(() => 0)),
}))