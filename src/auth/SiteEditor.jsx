import { useEffect, useState } from 'react'
import { api } from './store.js'
<<<<<<< HEAD
=======
import { useAuth } from './AuthContext.jsx'
import { resize } from '../pages/Dashboard.jsx'
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c

const skip = '.au-page, .au-modal, .au-edit, script, style'

// Admin changes are saved as "original text or image -> new one" and applied on every page
export default function SiteEditor() {
<<<<<<< HEAD
  const [changes, setChanges] = useState({})
=======
  const { user } = useAuth()
  const [changes, setChanges] = useState({})
  const [editing, setEditing] = useState(false)
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c

  useEffect(() => {
    api('content').then((list) => setChanges(Object.fromEntries(list.map((c) => [c.key, c.value])))).catch(() => {})
  }, [])

  useEffect(() => {
    const apply = () => {
<<<<<<< HEAD
      // number cards: saved per "number + label", so each card changes on its own
      document.querySelectorAll('h2, h3, strong').forEach((num) => {
        const label = num.nextElementSibling
        if (!label || !['P', 'SPAN'].includes(label.tagName) || num.closest(skip)) return
        const v = num.dataset.stat ?? num.textContent.trim(), l = label.dataset.stat ?? label.textContent.trim()
        const saved = changes[`stat|${v}|${l}`]
        if (!saved) return
        num.dataset.stat = v; label.dataset.stat = l
        const [value, text] = JSON.parse(saved)
        if (num.textContent !== value) num.firstChild.nodeValue = value
        if (label.textContent !== text) label.firstChild.nodeValue = text
      })
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (n.parentElement.closest(skip) || n.parentElement.dataset.stat !== undefined) continue
=======
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (n.parentElement.closest(skip)) continue
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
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

<<<<<<< HEAD
  return null // editing is done from the admin dashboard
=======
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
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
}
