import { Link, NavLink } from 'react-router-dom'

function Logo() {
  const cols = ['#FF4F8B', '#FFC93C', '#8B6CF0', '#FF7A2F', '#E11D48']
  return (
    <span className="logo-mark" aria-hidden="true">
      {cols.map((c, i) => (
        <svg key={c} viewBox="-50 -50 100 100">
          <ellipse cy="-24" rx="15" ry="24" fill={c} transform={`rotate(${i * 72})`} />
        </svg>
      ))}
      <i />
    </span>
  )
}

export default function Header({ theme, onToggleTheme, cartCount = 0, onOpenCart }) {
  return (
    <header className="site-header">
      <div className="w header-in">
        <Link to="/" className="logo d" aria-label="PETALIA home">
          <Logo /> PETALIA
        </Link>
        <nav aria-label="Main">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/build">3D Builder</NavLink>
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/track">Track order</NavLink>
        </nav>
        <button className="ib">Log in</button>
        <button className="ib" onClick={onToggleTheme} aria-label="Toggle light/dark mode">
          {theme === 'dark' ? '☀' : '☾'}
        </button>
        <button className="ib" onClick={onOpenCart} aria-label="Open cart">
          Cart · <span>{cartCount}</span>
        </button>
      </div>
    </header>
  )
}