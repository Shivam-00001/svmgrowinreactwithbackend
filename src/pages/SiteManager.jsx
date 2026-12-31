import { useEffect, useState } from 'react'
import { api } from '../auth/store.js'
import Modal from '../auth/Modal.jsx'
import { resize } from './Dashboard.jsx'
import PageEditor from './PageEditor.jsx'

// read every number card from the page files, so the list stays up to date by itself
const sources = import.meta.glob(['./*.jsx', '!./Dashboard.jsx', '!./SiteManager.jsx'], { query: '?raw', import: 'default', eager: true })
const numbers = Object.entries(sources).flatMap(([file, code]) =>
  [...code.matchAll(/<(?:h2|h3|strong)>\s*([^<{]{1,7}?)\s*<\/(?:h2|h3|strong)>\s*<(?:p|span)>\s*([^<{]+?)\s*<\/(?:p|span)>/g)]
    .map(([, value, label]) => ({ page: file.slice(2, -4), value, label: label.replaceAll('&amp;', '&') })))

export default function SiteManager() {
  const [posts, setPosts] = useState([])
  const [saved, setSaved] = useState({})
  const [edit, setEdit] = useState(null)
  const [error, setError] = useState('')

  const load = async () => {
    setPosts(await api('posts'))
    setSaved(Object.fromEntries((await api('content')).map((c) => [c.key, c.value])))
  }
  useEffect(() => { load().catch((e) => setError(e.message)) }, [])

  async function save(e) {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))
    try {
      if (edit.key) await api('content', 'PUT', { key: edit.key, value: JSON.stringify([data.value, data.label]) })
      else {
        const file = form.elements.file.files[0]
        delete data.file
        if (file) data.photo = await resize(file)
        await api(edit._id ? 'posts/' + edit._id : 'posts', edit._id ? 'PUT' : 'POST', data)
      }
      // reload so the public pages pick up the new values
      if (edit.key) return window.location.reload()
      setEdit(null); await load()
    } catch (err) { setError(err.message) }
  }
  const remove = async (p) => {
    if (!confirm('Delete?')) return
    try { await api('posts/' + p._id, 'DELETE'); await load() } catch (err) { setError(err.message) }
  }

  return (
    <>
      {error && <p className="au-error">{error}</p>}
      <PageEditor />
      {[['offer', 'Offers'], ['blog', 'Blog posts']].map(([type, title]) => (
        <div key={type}>
          <h3>{title}</h3>
          <button type="button" className="au-btn green" onClick={() => setEdit({ type })}>+ Add</button>
          <div className="au-table"><table>
            <thead><tr><th>Badge</th><th>Title</th><th>Actions</th></tr></thead>
            <tbody>{posts.filter((p) => p.type === type).map((p) => (
              <tr key={p._id}><td>{p.badge}</td><td>{p.title}</td><td>
                <button type="button" className="au-btn blue" onClick={() => setEdit(p)}>Edit</button>
                <button type="button" className="au-btn red" onClick={() => remove(p)}>Delete</button>
              </td></tr>
            ))}</tbody>
          </table></div>
        </div>
      ))}
      <h3>Website numbers</h3>
      <div className="au-table"><table>
        <thead><tr><th>Page</th><th>Number</th><th>Label</th><th>Actions</th></tr></thead>
        <tbody>{numbers.map((n, i) => {
          const key = `stat|${n.value}|${n.label}`
          const [value, label] = saved[key] ? JSON.parse(saved[key]) : [n.value, n.label]
          return (
            <tr key={i}><td>{n.page}</td><td>{value}</td><td>{label}</td>
              <td><button type="button" className="au-btn blue" onClick={() => setEdit({ key, value, label })}>Edit</button></td></tr>
          )
        })}</tbody>
      </table></div>

      {edit && (
        <Modal title={edit.key ? 'Edit number' : edit._id ? 'Edit post' : 'New post'} onClose={() => setEdit(null)}>
          <form className="au-form" onSubmit={save}>
            {edit.key ? <>
              <label>Number<input name="value" defaultValue={edit.value} required /></label>
              <label>Label<input name="label" defaultValue={edit.label} required /></label>
            </> : <>
              <input type="hidden" name="type" value={edit.type} />
              <label>Badge (e.g. 30%)<input name="badge" defaultValue={edit.badge} /></label>
              <label>Title<input name="title" defaultValue={edit.title} required /></label>
              <label>Text<textarea name="text" rows={5} defaultValue={edit.text} /></label>
              <label>Photo<input type="file" name="file" accept="image/*" /></label>
            </>}
            <button className="btn primary">Done</button>
          </form>
        </Modal>
      )}
    </>
  )
}
