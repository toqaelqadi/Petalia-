import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="w foot-grid">
        <div>
          <div className="foot-logo d">PETALIA</div>
          <p className="foot-txt">Fresh flowers, custom bouquets and simple gifts, delivered across Sohag.</p>
        </div>
        <div>
          <h4 className="d">Shop</h4>
          <Link to="/shop?cat=flowers">Flowers</Link>
          <Link to="/shop?cat=bouquets">Bouquets</Link>
          <Link to="/shop?cat=gifts">Gifts</Link>
          <Link to="/build">Build a bouquet</Link>
        </div>
        <div>
          <h4 className="d">Help</h4>
          <Link to="/#delivery">Delivery areas</Link>
          <Link to="/track">Track order</Link>
          <Link to="/checkout">Checkout</Link>
        </div>
        <div>
          <h4 className="d">Contact Us</h4>
          <a href="tel:+201112966403"> <span>📞</span> +20 1112966403</a>
          <a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a>
        </div>
      </div>
      <div className="w"><p className="copy">© 2026 PETALIA · Flowers &amp; Gifts · Sohag, Egypt</p></div>
    </footer>
  )
}