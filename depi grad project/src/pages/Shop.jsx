import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import GiftModal from '../components/GiftModal'

import { PRODUCTS, COLORS, FLOWER_OPTIONS, PRICE_MAX } from '../data/products'
import { GIFT_ITEMS, getGift } from '../data/gifts'

const ALL = [...PRODUCTS, ...GIFT_ITEMS]
const PAGE = 9
const CATS = [['all', 'All'], ['flowers', 'Flowers'], ['bouquets', 'Ready Bouquets'], ['gifts', 'Gifts']]
const eg = (n) => n.toLocaleString('en-US')
const SORTS = {
  best: (a, b) => b.sold - a.sold,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name),
}
const FL_LABEL = Object.fromEntries(FLOWER_OPTIONS.map(([k, n]) => [k, n]))
const CL_LABEL = Object.fromEntries(COLORS.map(([k, n]) => [k, n]))

function PriceRange({ value, onChange }) {
  const [a, b] = value
  const pct = (v) => (v / PRICE_MAX) * 100
  return (
    <div>
      <div className="dual">
        <span className="track" />
        <span className="fill" style={{ left: pct(a) + '%', right: 100 - pct(b) + '%' }} />
        <input type="range" min="0" max={PRICE_MAX} step="10" value={a} aria-label="Minimum price"
          onChange={(e) => onChange([Math.min(+e.target.value, b - 10), b])} />
        <input type="range" min="0" max={PRICE_MAX} step="10" value={b} aria-label="Maximum price"
          onChange={(e) => onChange([a, Math.max(+e.target.value, a + 10)])} />
      </div>
      <div className="rng-l"><span>EGP {eg(a)}</span><span>EGP {eg(b)}</span></div>
    </div>
  )
}


export default function Shop({ onAdd }) {
  const [sp, setSp] = useSearchParams()
  const rawCat = sp.get('cat')
  const cat = CATS.some((c) => c[0] === rawCat) ? rawCat : 'all'

  const [price, setPrice] = useState([0, PRICE_MAX])
  const [fl, setFl] = useState([])
  const [cl, setCl] = useState([])
  const [inStock, setInStock] = useState(false)
  const [onSale, setOnSale] = useState(false)
  const [sort, setSort] = useState('best')
  const [page, setPage] = useState(1)
  const [drawer, setDrawer] = useState(false)
  const [moreFl, setMoreFl] = useState(false)

  const [cz, setCz] = useState(null)
  const topRef = useRef(null)

  const setCat = (c) => setSp(c === 'all' ? {} : { cat: c })
  const tog = (arr, set, v) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])

  const useFl = cat !== 'gifts' && fl.length > 0

  const list = useMemo(() => {
    const r = ALL.filter((p) => {
      if (cat === 'flowers' && p.type !== 'flower') return false
      if (cat === 'bouquets' && p.type !== 'bouquet') return false
      if (cat === 'gifts' && p.type !== 'gift') return false
      if (p.price < price[0] || p.price > price[1]) return false
      if (useFl && !p.flowers.some((f) => fl.includes(f))) return false
      // الجيفتس بتتخصص باللون من جوه، فالفلتر ده ميطبقش عليها
      if (cl.length && p.type !== 'gift' && !p.colors.some((c) => cl.includes(c))) return false
      if (inStock && !p.stock) return false
      if (onSale && !p.old) return false
      return true
    })
    return r.sort(SORTS[sort])
  }, [cat, price, fl, useFl, cl, inStock, onSale, sort])

  useEffect(() => { setPage(1) }, [cat, price, fl, cl, inStock, onSale, sort])
  useEffect(() => {
    document.body.style.overflow = drawer ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [drawer])

  const pages = Math.max(1, Math.ceil(list.length / PAGE))
  const cur = Math.min(page, pages)
  const shown = list.slice((cur - 1) * PAGE, cur * PAGE)
  const goPage = (n) => { setPage(n); topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  const clearAll = () => { setPrice([0, PRICE_MAX]); setFl([]); setCl([]); setInStock(false); setOnSale(false) }

  const chips = []
  if (price[0] > 0 || price[1] < PRICE_MAX)
    chips.push({ k: 'price', label: `EGP ${eg(price[0])} – ${eg(price[1])}`, clear: () => setPrice([0, PRICE_MAX]) })
  if (useFl) fl.forEach((f) => chips.push({ k: 'f' + f, label: FL_LABEL[f], clear: () => tog(fl, setFl, f) }))
  cl.forEach((c) => chips.push({ k: 'c' + c, label: CL_LABEL[c], clear: () => tog(cl, setCl, c) }))
  if (inStock) chips.push({ k: 'stock', label: 'In stock', clear: () => setInStock(false) })
  if (onSale) chips.push({ k: 'sale', label: 'On sale', clear: () => setOnSale(false) })

  const flowerOpts = moreFl ? FLOWER_OPTIONS : FLOWER_OPTIONS.slice(0, 6)

  return (
    <section className="section shop" ref={topRef}>
      <div className="w">
        <p className="eyebrow">Flowers, bouquets & gifts</p>
        <h2 className="d">Shop</h2>

        <div className="chips">
          {CATS.map(([k, n]) => (
            <button key={k} className="chip" aria-pressed={cat === k} onClick={() => setCat(k)}>{n}</button>
          ))}
        </div>

        <div className="shop-layout">
          <div className={'f-overlay' + (drawer ? ' open' : '')} onClick={() => setDrawer(false)} />
          <aside className={'filters' + (drawer ? ' open' : '')} aria-label="Filters">
            <div className="f-head">
              <h3 className="d">Filters</h3>
              <span style={{ display: 'flex', gap: 12, alignItems: 'baseline' }}>
                <button className="linkbtn" onClick={clearAll}>Clear all</button>
                <button className="ib f-close" onClick={() => setDrawer(false)} aria-label="Close filters">✕</button>
              </span>
            </div>

            <div className="fg">
              <h4>By price</h4>
              <PriceRange value={price} onChange={setPrice} />
            </div>

            {cat !== 'gifts' && (
              <div className="fg">
                <h4>By flower type</h4>
                <div className={'fl-list' + (moreFl ? ' open' : '')}>
                  {flowerOpts.map(([k, n, c]) => (
                    <label className="chk" key={k}>
                      <input type="checkbox" checked={fl.includes(k)} onChange={() => tog(fl, setFl, k)} />
                      {n} <small>({c})</small>
                    </label>
                  ))}
                </div>
                <button className="linkbtn" style={{ marginTop: 6 }} onClick={() => setMoreFl(!moreFl)}>
                  {moreFl ? 'Show less' : `Show all ${FLOWER_OPTIONS.length}`}
                </button>
              </div>
            )}

            {cat !== 'gifts' && (
              <div className="fg">
                <h4>By color</h4>
                <div className="swatches">
                  {COLORS.map(([k, n, hex]) => (
                    <button key={k} title={n} aria-label={n} aria-pressed={cl.includes(k)}
                      style={{ background: hex }} onClick={() => tog(cl, setCl, k)} />
                  ))}
                </div>
              </div>
            )}

            <div className="fg">
              <h4>Stock status</h4>
              <label className="chk"><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /> In stock</label>
              <label className="chk"><input type="checkbox" checked={onSale} onChange={(e) => setOnSale(e.target.checked)} /> On sale</label>
            </div>

            <button className="btn only-m" style={{ width: '100%' }} onClick={() => setDrawer(false)}>
              Show {list.length} results
            </button>
          </aside>

          <div className="results">
            <div className="toolbar">
              <div className="info">
                <span>{list.length} result{list.length === 1 ? '' : 's'}</span>
                {chips.map((c) => (
                  <button key={c.k} className="fchip" onClick={c.clear} aria-label={`Remove ${c.label}`}>{c.label} ✕</button>
                ))}
              </div>
              <button className="btn alt sm only-m" onClick={() => setDrawer(true)}>
                Filters{chips.length ? ` (${chips.length})` : ''}
              </button>
              <label className="sort">
                Sort by
                <select value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="best">Best selling</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                  <option value="name">Name A–Z</option>
                </select>
              </label>
            </div>

            {shown.length ? (
              <div className="pgrid">
                {shown.map((p) => <ProductCard key={p.id} p={p} onAdd={onAdd} onCustomize={setCz} />)}
              </div>
            ) : (
              <div className="empty">
                <h3 className="d">Nothing matches these filters</h3>
                <p>Try removing a filter or two.</p>
                <button className="btn" onClick={clearAll}>Clear all filters</button>
              </div>
            )}

            {pages > 1 && (
              <nav className="pager" aria-label="Pages">
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                  <button key={n} aria-current={n === cur ? 'page' : undefined} onClick={() => goPage(n)}>{n}</button>
                ))}
                <button disabled={cur === pages} onClick={() => goPage(cur + 1)}>Next</button>
              </nav>
            )}
          </div>
        </div>
      </div>

      
      {cz && <GiftModal g={getGift(cz)} onClose={() => setCz(null)} onAdd={onAdd} />}
    </section>
  )
}