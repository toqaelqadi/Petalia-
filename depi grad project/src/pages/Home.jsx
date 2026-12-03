import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import Svg from '../components/Svg'
import BestSellers from '../components/BestSellers'
import DeliveryAreas from '../components/DeliveryAreas'
import { bq, giftBox } from '../lib/flowerSvg'
import { BOUQUETS } from '../data/bouquets'
import Bouquet3D from '../components/Bouquet3D'


const HERO_STEMS = ['rose','peony','tulip','rose','sunflower','peony','lavender','daisy','rose','tulip','lavender','daisy']

export default function Home({ onAdd }) {
  const art = useMemo(() => ({
    hero: bq(BOUQUETS[0]), build: bq(BOUQUETS[1]), shop: bq(BOUQUETS[2]), gifts: giftBox(),
  }), [])

  const tiles = [
    { to: '/build', title: 'Build in 3D', text: 'Pick stems, paper & ribbon, then spin it around', html: art.build, bg: '#F3EAD9' },
    { to: '/shop', title: 'Shop everything', text: 'Flowers, ready bouquets & gifts — all in one place', html: art.shop, bg: '#E4EEE6' },
{ to: '/shop?cat=gifts', title: 'Gifts & extras', text: 'Chocolates, candles, plush toys, mugs & more', html: art.gifts, bg: '#F1E8F3' },  ]

  return (
    <>
      <section className="hero">
        <div className="w hero-in">
          <div className="hero-text">
            <span className="tag">⬡ Bouquets you can see in 3D before you buy</span>
            <h1 className="d">
              Flowers you can <span className="s accent">spin,</span> style <span className="amp">&amp;</span> send.
            </h1>
            <p className="lead">
              PETALIA is a flower shop first. Build your bouquet stem by stem, turn it around in 3D,
              then add a little extra — chocolates, a candle or a handwritten card. Delivering across Sohag.
            </p>
            <div className="cta">
              <Link className="btn" to="/build">Build your bouquet in 3D →</Link>
              <Link className="btn alt" to="/shop?cat=bouquets">Shop ready bouquets</Link>
            </div>
          </div>
          <div className="stage">
            <i className="blob b1" /><i className="blob b2" /><i className="blob b3" />
            <Bouquet3D stems={HERO_STEMS} wrap="#FF8FB5" wrap2="#FFB3CC" rib="#E11D48" />
        
            <div className="float">
              <small className="d">POP GARDEN</small>
              <div className="d price">1,140 EGP</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="w">
          <p className="eyebrow">Explore</p>
          <h2 className="d" style={{ marginBottom: 26 }}>Everything for the <span className="s">perfect</span> gift.</h2>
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

      <BestSellers onAdd={onAdd} />
      <DeliveryAreas />
    </>
  )
}