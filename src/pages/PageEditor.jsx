import { useRef, useState } from 'react'
import { api } from '../auth/store.js'
import { resize } from './Dashboard.jsx'

const PAGES = ['/', '/banquet-hall', '/cultural-dance', '/event-entertainment', '/graphic-design', '/photo-framing-printing', '/photography', '/tent-house-event-services', '/vehicle-services', '/blogs', '/wedding-shoot', '/wedding-video-edit']
const skip = '.au-page, .au-modal, .au-edit, .au-page-posts, script, style'

// opens the real page in a preview and lists every text and photo on it
export default function PageEditor() {
  const [path, setPath] = useState('')
  const [fields, setFields] = useState([])
  const [message, setMessage] = useState('')
  const [version, setVersion] = useState(0)
  const frame = useRef(null)

  function scan() {
    setTimeout(() => {
      const doc = frame.current?.contentDocument
      if (!doc) return
      const found = new Map()
      const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT)
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const value = n.nodeValue.trim()
        if (value.length < 2 || n.parentElement.closest(skip) || n.parentElement.dataset.stat !== undefined) continue
        const key = n.svmKey ?? value
        found.set(key, { key, value })
      }
      doc.querySelectorAll('img').forEach((img) => {
        if (img.closest(skip)) return
        const key = img.dataset.svmKey ?? img.getAttribute('src')
        found.set(key, { key, value: img.src, image: true })
      })
      setFields([...found.values()])
    }, 1500)
  }

  async function save(key, value) {
    if (!value.trim()) return setMessage('Text cannot be empty.')
    try {
      await api('content', 'PUT', { key, value: value.trim() })
      setMessage('Saved.')
      setFields([])
      setVersion((v) => v + 1) // reload the preview
    } catch (err) { setMessage(err.message) }
  }

  return (
    <div>
      <h3>Pages</h3>
      {PAGES.map((p) => (
        <button type="button" key={p} className={'au-btn' + (p === path ? ' blue' : '')} onClick={() => { setPath(p); setFields([]); setMessage(''); setVersion((v) => v + 1) }}>
          {p === '/' ? 'home' : p.slice(1).replaceAll('-', ' ')}
        </button>
      ))}
      {message && <p className="au-notice" role="status">{message}</p>}
      {path && <>
        <iframe key={version} ref={frame} src={path} onLoad={scan} title="Page preview" style={{ width: '100%', height: 420, border: '1px solid var(--stroke)', borderRadius: 14, marginTop: 12 }} />
        {!fields.length && <p className="section-desc">Loading page content…</p>}
        {fields.map((f) => (
          <form className="au-form" key={f.key} style={{ marginBottom: 12 }} onSubmit={async (e) => {
            e.preventDefault()
            const { text, file } = e.currentTarget.elements
            try { await save(f.key, f.image ? await resize(file.files[0], 1400) : text.value) } catch (err) { setMessage(err.message) }
          }}>
            {f.image ? <>
              <img src={f.value} alt="" style={{ width: 140, borderRadius: 8 }} />
              <input type="file" name="file" accept="image/*" required />
            </> : <textarea name="text" defaultValue={f.value} rows={f.value.length > 80 ? 3 : 1} style={{ width: '100%', padding: 10, borderRadius: 10, background: '#000', color: '#fff', border: '1px solid var(--stroke)', font: 'inherit' }} />}
            <button className="au-btn green" style={{ alignSelf: 'flex-start' }}>Update</button>
          </form>
        ))}
      </>}
    </div>
  )
}
