import { useEffect, useRef } from 'react'

export default function Modal({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog ref={ref} className="au-modal" onCancel={(e) => { e.preventDefault(); onClose() }}>
      <div className="au-head">
        <h2>{title}</h2>
        <button type="button" className="au-close" onClick={onClose} aria-label="Close">×</button>
      </div>
      {children}
    </dialog>
  )
}
