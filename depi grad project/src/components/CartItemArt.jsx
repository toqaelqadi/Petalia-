import { useMemo } from 'react'
import Svg from './Svg'
import { getProduct, artOf } from '../data/products'
import { getGift, renderGift } from '../data/gifts'
import { bq, flower } from '../lib/flowerSvg'

export default function CartItemArt({ item }) {
  const { html, bg } = useMemo(() => {
    const id = String(item.id)
    if (id.startsWith('gift|') && item.gift) {
      const g = getGift(item.gift.id)
      if (g) return { html: renderGift(g, item.gift.sel, item.gift.text), bg: g.bg }
    }
    const p = getProduct(id)
    if (p) return { html: artOf(p), bg: p.bg }
    if (id.startsWith('custom|')) {
      const paper = id.split('|')[2] || '#FF8FB5'
      const ribbon = id.split('|')[3] || '#E11D48'
      return { html: bq(['', '', 0, ['rose', 'peony', 'tulip', 'daisy', 'rose', 'peony', 'tulip', 'daisy', 'rose', 'peony'], '', paper, ribbon]), bg: '#F3EAD9' }
    }
    return { html: flower('rose'), bg: '#FFD6E4' }
  }, [item])

  return <Svg className="c-thumb" html={html} style={{ background: bg }} />
}