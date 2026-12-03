import { K, FLOWER_KEYS, flower, bq } from '../lib/flowerSvg'
import { BOUQUETS, BEST_SELLERS } from './bouquets'


const PAL = ['#F3EAD9', '#E4EEE6', '#E5ECF5', '#F1E8F3', '#F8EDD2', '#EAE5DA', '#DDEBE8', '#F5E6DD']

// لون كل نوع ورد (للفلتر)
const FCOLOR = {
  rose: 'red', rosebg: 'red', peony: 'pink', dahlia: 'pink', carnation: 'pink',
  tulip: 'orange', ranunculus: 'orange', sunflower: 'yellow', lavender: 'purple', hydrangea: 'purple',
  daisy: 'white', lily: 'white', gypso: 'white', eucalyptus: 'green', fern: 'green', ruscus: 'green',
}

export const COLORS = [
  ['red', 'Red', '#E11D48'], ['pink', 'Pink', '#FF8DB5'], ['white', 'White', '#FFFFFF'],
  ['yellow', 'Yellow', '#FFC93C'], ['purple', 'Purple', '#8B6CF0'], ['orange', 'Orange', '#FF7A2F'],
  ['green', 'Green', '#2E8B5E'], ['mixed', 'Mixed', 'linear-gradient(135deg,#E11D48,#FFC93C,#8B6CF0)'],
]

// تخفيضات (السعر القديم) ومنتجات خلصت — عدّليهم زي ما تحبي
const SALE = { 'sunny-side': 900, 'lavender-fields': 850, 'gift-choc-ruby': 450, 'stem-tulip': 40 }
const OUT = new Set(['stem-hydrangea', 'bordeaux'])

const uniq = (a) => [...new Set(a)]
const colorsOf = (ks) => {
  const c = uniq(ks.map((k) => FCOLOR[k]))
  return c.length >= 3 ? [...c, 'mixed'] : c
}

const bouquets = BOUQUETS.map((p) => ({
  id: p[7], type: 'bouquet', name: p[0], desc: p[1], price: p[2],
  flowers: uniq(p[3]), colors: colorsOf(p[3]), bg: p[4], art: () => bq(p),
  stems: p[3], paper: p[5], ribbon: p[6],
}))

const stems = FLOWER_KEYS.map((k, i) => ({
  id: 'stem-' + k, type: 'flower', name: K[k][2], desc: 'Single stem · 3D builder item',
  price: K[k][3], unit: '/ stem', flowers: [k], colors: [FCOLOR[k]], bg: PAL[i % PAL.length], art: () => flower(k),
}))



const best = BEST_SELLERS.map((b) => b[7])
export const PRODUCTS = [...bouquets, ...stems].map((p, i) => ({
  ...p,
  stock: !OUT.has(p.id),
  old: SALE[p.id],
  sold: best.includes(p.id) ? 900 - best.indexOf(p.id) * 10 : 50 + ((i * 53) % 300),
}))

export const FLOWER_OPTIONS = FLOWER_KEYS
  .map((k) => [k, K[k][2], PRODUCTS.filter((p) => p.flowers.includes(k)).length])
  .sort((a, b) => b[2] - a[2])

export const PRICE_MAX = Math.ceil(Math.max(...PRODUCTS.map((p) => p.price)) / 100) * 100

export const getProduct = (id) => PRODUCTS.find((p) => p.id === id)

// الرسم بيتعمل مرة واحدة بس لكل منتج (الكاش) عشان الصفحة تفضل سريعة
const cache = new Map()
export const artOf = (p) => {
  if (!cache.has(p.id)) cache.set(p.id, p.art())
  return cache.get(p.id)
}