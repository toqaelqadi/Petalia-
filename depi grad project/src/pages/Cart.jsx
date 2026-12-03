
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import CartItemArt from '../components/CartItemArt'
import { ALL_AREAS } from '../data/areas'

const eg = (n) =>
  Number(n || 0).toLocaleString('en-US') + ' EGP'

export default function Cart({ cart, onQty, onRemove }) {
  const nav = useNavigate()

  const count = cart.reduce((s, c) => s + c.q, 0)
  const sub = cart.reduce((s, c) => s + c.price * c.q, 0)

  // Selected delivery area
  const [area, setArea] = useState(() => {
    try {
      return localStorage.getItem('pt_area') || ''
    } catch {
      return ''
    }
  })

  // Save selected area
  const pick = (v) => {
    setArea(v)
    try {
      localStorage.setItem('pt_area', v)
    } catch {}
  }

  // Delivery fee and final total
  const fee = ALL_AREAS.find(([n]) => n === area)?.[1]
  const total = sub + (fee || 0)

  return (
    <section className="section">
      <div className="w">

        <p className="eyebrow">
          A little happiness is on its way
        </p>

        <div className="sec-head">
          <h2 className="d">
            Your <span className="s accent">cart.</span>
          </h2>

          <p className="cart-note">
            Your favorite blooms, gathered in one lovely place.
          </p>
        </div>

        <div className="cart-layout">

          {/* Shopping bag */}
          <div className="cart-panel">

            <div className="cart-head">
              <h3 className="d">Shopping bag</h3>

              <span className="muted">
                {count} {count === 1 ? 'item' : 'items'}
              </span>
            </div>

            {cart.length === 0 ? (

              <div className="cart-empty">
                <h3 className="d">
                  Your cart is taking a nap.
                </h3>

                <p>
                  There are no flowers here just yet.
                  Find a bouquet that makes you smile.
                </p>

                <Link className="btn" to="/shop">
                  Explore the shop →
                </Link>
              </div>

            ) : (

              <div className="c-items">

                {cart.map((c) => (
                  <article className="c-item" key={c.id}>

                    <CartItemArt item={c} />

                    <div className="c-info">

                      <h3 className="d">{c.name}</h3>

                      <p>{c.desc}</p>

                      {c.msg && (
                        <p className="c-msg">
                          ✉ “{c.msg}”
                        </p>
                      )}

                      <div className="c-acts">

                        <div className="c-qty">

                          <button
                            aria-label="Decrease quantity"
                            onClick={() => onQty(c.id, -1)}
                          >
                            −
                          </button>

                          <span>{c.q}</span>

                          <button
                            aria-label="Increase quantity"
                            onClick={() => onQty(c.id, 1)}
                          >
                            +
                          </button>

                        </div>

                        <button
                          className="linkbtn"
                          onClick={() => onRemove(c.id)}
                        >
                          Remove
                        </button>

                      </div>
                    </div>

                    <div className="c-total d">
                      {eg(c.price * c.q)}
                    </div>

                  </article>
                ))}

              </div>
            )}

          </div>

          {/* Order Summary */}
          <aside className="cart-panel c-sum">

            <h3 className="d">Order summary</h3>

            <div className="sum-row">
              <span>Subtotal</span>
              <b>{eg(sub)}</b>
            </div>

            {/* Delivery area selection */}
            <div style={{ marginTop: 22 }}>

              <label
                htmlFor="deliveryArea"
                style={{
                  display: 'block',
                  fontWeight: 700,
                  marginBottom: 9
                }}
              >
                Delivery area
              </label>

              <select
                id="deliveryArea"
                value={area}
                onChange={(e) => pick(e.target.value)}
                style={{
                  width: '100%',
                  padding: '13px 15px',
                  border: '1px solid var(--line)',
                  borderRadius: 12,
                  background: 'var(--card)',
                  color: 'var(--ink)',
                  font: 'inherit',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="">
                  Choose your area
                </option>

                {ALL_AREAS.map(([name, price]) => (
                  <option key={name} value={name}>
                    {name} — {eg(price)}
                  </option>
                ))}

              </select>

              <p className="sum-note" style={{ marginTop: 10 }}>
                We deliver across Sohag. Choose your area
                to calculate the delivery fee.
              </p>

            </div>

            <hr />

            <div className="sum-row">
              <span>Delivery fee</span>

              <b>
                {area && fee !== undefined
                  ? eg(fee)
                  : 'Not selected'}
              </b>
            </div>

            <hr />

            <div className="sum-row tot">
              <span>Total</span>
              <b className="d">{eg(total)}</b>
            </div>

            <button
              className="btn add-main"
              style={{
                width: '100%',
                marginTop: 18
              }}
              disabled={!cart.length || !area || fee === undefined}
              onClick={() => nav('/checkout')}
            >
              Continue to checkout →
            </button>

            <Link className="c-cont" to="/shop">
              ← Continue shopping
            </Link>

            <p className="c-secure">
              ♡ Packed with care · Delivered fresh
            </p>

          </aside>

        </div>
      </div>
    </section>
  )
}
