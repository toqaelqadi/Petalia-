import { useEffect, useState } from 'react'
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import SideFlowers from './components/SideFlowers'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Build from './pages/Build'
import Cart from './pages/Cart.jsx'


const Soon = ({ name }) => (
  <section className="section"><div className="w"><h2 className="d">{name} — coming next</h2></div></section>
)

export default function App() {
  const navigate = useNavigate()
  const [theme, setTheme] = useState(() => localStorage.getItem('pt_theme') || 'dark')
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('pt_cart') || '[]') } catch { return [] }
  })
  const [toast, setToast] = useState('')
  const { pathname, hash } = useLocation()
  const isCartPage = pathname === '/cart'

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('pt_theme', theme)
  }, [theme])

  useEffect(() => { localStorage.setItem('pt_cart', JSON.stringify(cart)) }, [cart])

  useEffect(() => {
    if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 50)
    else window.scrollTo(0, 0)
  }, [pathname, hash])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2000)
    return () => clearTimeout(t)
  }, [toast])

  const addToCart = (item) => {
    setCart((c) => {
      const f = c.find((x) => x.id === item.id)
      return f ? c.map((x) => (x.id === item.id ? { ...x, q: x.q + 1 } : x)) : [...c, { ...item, q: 1 }]
    })
    
    setToast(`${item.name} added ✓`)
  }
  const changeQty = (id, d) =>
  setCart((c) =>
    c.map((x) =>
      x.id === id ? { ...x, q: x.q + d } : x
    ).filter((x) => x.q > 0)
  )

const removeItem = (id) =>
  setCart((c) => c.filter((x) => x.id !== id))

  const count = cart.reduce((s, c) => s + c.q, 0)

  return (
    <>
      {!isCartPage && <SideFlowers />}

     {!isCartPage && (
     <Header
     theme={theme}
     onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
     cartCount={count}
     onOpenCart={() => navigate('/cart')}
     />
    )}
      <main>
        <Routes>
          <Route path="/" element={<Home onAdd={addToCart} />} />
          <Route path="/build" element={<Build onAdd={addToCart} />} />
          <Route path="/shop" element={<Shop onAdd={addToCart} />} />
          <Route path="/checkout" element={<Soon name="Checkout" />} />
          <Route path="/track" element={<Soon name="Track my order" />} />
          <Route path="/cart" element={<Cart cart={cart} onQty={changeQty} onRemove={removeItem}/> }/>

        </Routes>
      </main>
      {!isCartPage && <Footer />}
      <div className={'toast' + (toast ? ' o' : '')} role="status">{toast}</div>
    </>
  )
}