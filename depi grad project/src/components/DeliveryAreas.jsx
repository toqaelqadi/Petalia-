import { useState } from 'react'
import { AREAS, ALL_AREAS } from '../data/areas'

export default function DeliveryAreas() {
  const [sel, setSel] = useState('')
  const fee = ALL_AREAS.find(([n]) => n === sel)?.[1]
  return (
    <section className="section" id="delivery">
      <div className="w">
        <div className="deliver">
          <div>
            <h2 className="d">Where we deliver</h2>
            <p className="lead sm">
              We deliver across all of Sohag. Pick your area at checkout to see the delivery fee.
              Order before 2 PM for same-day delivery.
            </p>
            <label className="fld">
              <b>Check your area</b>
              <select value={sel} onChange={(e) => setSel(e.target.value)}>
                <option value="">Choose area…</option>
                {ALL_AREAS.map(([n]) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            {sel && <p className="ok-msg">✓ We deliver to {sel} — delivery fee {fee} EGP</p>}
          </div>
          <div className="areas">
            {AREAS.map((g) => (
              <div className="area" key={g.group}>
                <h3 className="d">{g.group}</h3>
                <ul>{g.items.map(([n]) => <li key={n}>{n}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}