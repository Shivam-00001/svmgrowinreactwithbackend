import { useEffect, useState } from 'react'
import { api } from './store.js'

const skip = '.au-page, .au-modal, .au-edit, script, style'

// Admin changes are saved as "original text or image -> new one" and applied on every page
export default function SiteEditor() {
  const [changes, setChanges] = useState({})

  useEffect(() => {
    api('content').then((list) => setChanges(Object.fromEntries(list.map((c) => [c.key, c.value])))).catch(() => {})
  }, [])

  useEffect(() => {
    const apply = () => {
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

  return null // editing is done from the admin dashboard
}
