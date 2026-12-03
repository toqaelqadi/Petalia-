import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import Svg from '../components/Svg'
import { bq, giftBox, K, FLOWER_KEYS } from '../lib/flowerSvg'
import { BOUQUETS } from '../data/bouquets'

export default function Home() {
  const art = useMemo(() => ({
    hero: bq(BOUQUETS[0]),
    build: bq(BOUQUETS[1]),
    shop: bq(BOUQUETS[2]),
    gifts: giftBox(),
  }), [])

  const marquee = [...FLOWER_KEYS, ...FLOWER_KEYS, ...FLOWER_KEYS, ...FLOWER_KEYS]

  const tiles = [
    { to: '/build', title: 'Build in 3D', text: 'Pick stems, paper & ribbon, then spin it around', html: art.build, bg: '#F3EAD9' },
    { to: '/shop', title: 'Shop everything', text: 'Flowers, ready bouquets & gifts — all in one place', html: art.shop, bg: '#E4EEE6' },
    { to: '/track', title: 'Track my order', text: 'Follow your bouquet from our hands to their door', html: art.gifts, bg: '#F1E8F3' },
  ]

  return (
    <>
      <section className="hero">
        <div className="w hero-in">
          <div className="hero-text">
            <span className="tag">⬡ Bouquets you can see in 3D before you buy</span>
            <h1 className="d">
              Flowers you can <span className="s accent">spin,</span> style{' '}
              <span className="amp">&amp;</span> send.
            </h1>
            <p className="lead">
              PETALIA is a flower shop first. Build your bouquet stem by stem, turn it around in 3D,
              then add a little extra — chocolates, a candle or a handwritten card. Delivering across Sohag.
            </p>
            <div className="cta">
              <Link className="btn" to="/build">Build your bouquet in 3D →</Link>
              <Link className="btn alt" to="/shop">Shop ready bouquets</Link>
            </div>
          </div>

          <div className="stage">
            <i className="blob b1" />
            <i className="blob b2" />
            <i className="blob b3" />
            <Svg className="hb" html={art.hero} />
            <div className="float">
              <small className="d">POP GARDEN</small>
              <div className="d price">1,140 EGP</div>
            </div>
          </div>
        </div>
      </section>

      <div className="mq" aria-hidden="true">
        <div>
          {marquee.map((k, i) => (
            <span key={i}>
              {K[k][2].toUpperCase()}
              <i style={{ background: K[k][0] === '#FFFFFF' ? '#FFC93C' : K[k][0] }} />
            </span>
          ))}
        </div>
      </div>

      <section className="section">
        <div className="w">
          <p className="eyebrow">Explore</p>
          <h2 className="d" style={{ marginBottom: 26 }}>
            Everything for the <span className="s">perfect</span> gift.
          </h2>
          <div className="grid">
            {tiles.map((t) => (
              <Link key={t.to} to={t.to} className="card" style={{ textDecoration: 'none' }}>
                <Svg className="pic" html={t.html} style={{ background: t.bg }} />
                <div className="cb">
                  <h3 className="d" style={{ margin: 0, fontSize: 24 }}>{t.title}</h3>
                  <p>{t.text}</p>
                  <div className="row"><b>Open →</b></div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}