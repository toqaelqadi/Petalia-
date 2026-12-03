import { useEffect, useRef, useState } from 'react'

export default function AddButton({ onClick, disabled, label = 'Add', done = 'Added' }) {
  const [on, setOn] = useState(false)
  const t = useRef()
  useEffect(() => () => clearTimeout(t.current), [])

  const click = () => {
    onClick()
    setOn(true)
    clearTimeout(t.current)
    t.current = setTimeout(() => setOn(false), 1400)
  }

  return (
    <button className={'btn sm add' + (on ? ' added' : '')} disabled={disabled} onClick={click} aria-live="polite">
      {on ? done + ' ✓' : label}
    </button>
  )
}