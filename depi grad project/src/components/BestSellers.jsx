
import { Link } from 'react-router-dom'
import ProductCard from './ProductCard'
import { getProduct } from '../data/products'
import { BEST_SELLERS } from '../data/bouquets'

const ITEMS = BEST_SELLERS.map((b) => getProduct(b[7]))

export default function BestSellers({ onAdd }) {
  return (
    <section className="section">
      <div className="w">
        <div className="sec-head">
          <h2 className="d">Best sellers</h2>
          <Link to="/shop" className="link">View all</Link>
        </div>
        <div className="grid grid4">
          {ITEMS.map((p) => (
            <ProductCard key={p.id} p={p} onAdd={onAdd} />
          ))}
        </div>
      </div>
    </section>
  )
}
