import { useEffect, useState } from 'react'
import { api } from './store.js'
import { useAuth } from './AuthContext.jsx'
import { resize } from '../pages/Dashboard.jsx'

const skip = '.au-page, .au-modal, .au-edit, script, style'

// Admin changes are saved as "original text or image -> new one" and applied on every page
export default function SiteEditor() {
  const { user } = useAuth()
  const [changes, setChanges] = useState({})
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    api('content').then((list) => setChanges(Object.fromEntries(list.map((c) => [c.key, c.value])))).catch(() => {})
  }, [])

  useEffect(() => {
    const apply = () => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (n.parentElement.closest(skip)) continue
        const next = changes[n.svmKey ?? n.nodeValue.trim()]
        if (next !== undefined && n.nodeValue !== next) { n.svmKey ??= n.nodeValue.trim(); n.nodeValue = next }
      }
      document.querySelectorAll('img').forEach((img) => {
        const next = changes[img.dataset.svmKey ?? img.getAttribute('src')]
        if (next && img.getAttribute('src') !== next && !img.closest(skip)) { img.dataset.svmKey ??= img.getAttribute('src'); img.src = next }
      })
    }
    apply()
    const observer = new MutationObserver(apply)
    observer.observe(document.body, { childList: true, subtree: true, characterData: true })
    return () => observer.disconnect()
  }, [changes])

  useEffect(() => {
    if (!editing || user?.type !== 'admin') return
    const save = async (key, value) => {
      try { await api('content', 'PUT', { key, value }); setChanges((c) => ({ ...c, [key]: value })) } catch (err) { alert(err.message) }
    }
    const click = (e) => {
      const el = e.target
      if (el.closest(skip)) return
      e.preventDefault(); e.stopPropagation()
      if (el.tagName === 'IMG') {
        const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' })
        input.onchange = async () => save(el.dataset.svmKey ?? el.getAttribute('src'), await resize(input.files[0], 1400))
        return input.click()
      }
      for (const n of el.childNodes) {
        if (n.nodeType !== 3 || !n.nodeValue.trim()) continue
        const value = prompt('New text', n.nodeValue.trim())
        if (value?.trim()) save(n.svmKey ?? n.nodeValue.trim(), value.trim())
      }
    }
    document.addEventListener('click', click, true)
    return () => document.removeEventListener('click', click, true)
  }, [editing, user])

  if (user?.type !== 'admin') return null
  return <button type="button" className="au-edit au-btn green" onClick={() => setEditing(!editing)}>{editing ? 'Done editing' : 'Edit website'}</button>
}
