import Svg from './Svg'
import AddButton from './AddButton'
import { artOf } from '../data/products'
import { Link } from 'react-router-dom'

const eg = (n) => n.toLocaleString('en-US')

export default function ProductCard({ p, onAdd, onCustomize }) {
  const gift = p.type === 'gift'
  const add = () => onAdd({ id: p.id, name: p.name, desc: p.desc, price: p.price })

  return (
    <article className={'card pcard' + (p.stock ? '' : ' out')}>
      <div className="pic" style={{ background: p.bg }}>
        <Svg className="art" html={artOf(p)} />
        <div className="badges">
          {p.old && p.stock && <span className="badge sale">Sale</span>}
          {!p.stock && <span className="badge out">Sold out</span>}
        </div>
      </div>
      <div className="cb">
        <h3 className="d" title={p.name}>{p.name}</h3>
        <p title={p.desc}>{p.desc}</p>
        <div className="prow">
          <div className="pr">
            {gift && <small>from</small>}
            <b className="d">{eg(p.price)} EGP{p.unit ? ' ' + p.unit : ''}</b>
            {p.old && <span className="was">{eg(p.old)}</span>}
          </div>
          <div className="acts">
            {gift ? (
              <button className="btn sm add" onClick={() => onCustomize(p.gid)}>Customize</button>
            ) : (
              <>
                {p.type === 'bouquet' && (
                <Link className="btn alt sm" to={`/build?b=${p.id}`}>
                 View 3D
                </Link>
                )}
                <AddButton onClick={add} disabled={!p.stock} label={p.stock ? 'Add' : 'Sold out'} />
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}