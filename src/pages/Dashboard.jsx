import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import Modal from '../auth/Modal.jsx'
import { useAuth } from '../auth/AuthContext.jsx'
<<<<<<< HEAD
import SiteManager from './SiteManager.jsx'
=======
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
import { api, updateName } from '../auth/store.js'

// Shrink the photo so it fits in browser storage
export function resize(file, max = 800) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = img.width * scale
      canvas.height = img.height * scale
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.8))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('This photo could not be read. Use JPG or PNG.')) }
    img.src = url
  })
}

const values = (e) => { e.preventDefault(); return Object.fromEntries(new FormData(e.currentTarget)) }
const fields = { businesses: ['name', 'address', 'facebook', 'instagram', 'youtube'], items: ['title', 'details', 'price', 'qty'], users: ['name', 'email', 'mobile'], me: ['name'] }
const today = () => new Date().toLocaleDateString('en-CA')
const Btn = ({ tone = '', children, onClick }) => <button type="button" className={'au-btn ' + tone} onClick={onClick}>{children}</button>

function statusText(k, customer) {
  if (k.status === 'requested') return customer ? 'Waiting for business' : 'New booking request'
  if (k.status === 'confirmed') return customer ? `Pay ₹${Math.round(k.price * 10) / 100} (10%) to confirm booking` : 'Customer payment pending'
  if (k.status === 'paid') return '✅ Booking confirmed'
  return k.status
}
<<<<<<< HEAD

=======
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
function Table({ head, rows, cells, actions }) {
  if (!rows.length) return <p className="section-desc">No records.</p>
  return (
    <div className="au-table"><table>
      <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}<th>Actions</th></tr></thead>
      <tbody>{rows.map((r, n) => <tr key={r._id || n}>{cells(r).map((c, i) => <td key={i}>{c}</td>)}<td className="au-actions">{actions(r)}</td></tr>)}</tbody>
    </table></div>
  )
}

export default function Dashboard() {
  const { user, setUser } = useAuth()
  const key = 'svm_cart_' + user?.id
  const [data, setData] = useState({ businesses: [], items: [], bookings: [], users: [] })
  const [tab, setTab] = useState('')
  const [openId, setOpenId] = useState(null)
  const [edit, setEdit] = useState(null)
  const [view, setView] = useState(null)
<<<<<<< HEAD
  const [picked, setPicked] = useState(null) // { id, show: 'cards' | 'bookings' }
  const [ask, setAsk] = useState(null)
  const [notices, setNotices] = useState([])
=======
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem(key) || '[]'))
  const [message, setMessage] = useState('')
  const saveCart = (next) => { setCart(next); localStorage.setItem(key, JSON.stringify(next)) }

<<<<<<< HEAD
  const load = async () => {
    setNotices(await api('notices'))
    setData({
    businesses: await api('businesses'), items: await api('items'), bookings: await api('bookings'),
    users: user.type === 'admin' ? await api('users') : [],
    })
  }
=======
  const load = async () => setData({
    businesses: await api('businesses'), items: await api('items'), bookings: await api('bookings'),
    users: user.type === 'admin' ? await api('users') : [],
  })
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
  const run = async (task, done = '') => {
    try { await task(); setMessage(done) } catch (err) { setMessage(err.message) }
    await load().catch((err) => setMessage(err.message))
  }
  useEffect(() => { if (user) load().catch((err) => setMessage(err.message)) }, [user])

  if (!user) return <Navigate to="/" replace />
  const { type } = user
  const admin = type === 'admin', customer = type === 'customer'
<<<<<<< HEAD
  const tabs = admin ? ['Users', 'Businesses', 'Bookings', 'Website'] : customer ? ['Shop', 'Cart', 'My bookings'] : ['Businesses', 'Booking requests']
=======
  const tabs = admin ? ['Users', 'Businesses', 'Cards', 'Bookings'] : customer ? ['Shop', 'Cart', 'My bookings'] : ['Businesses', 'Cards', 'Booking requests']
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
  const current = tab || tabs[0]
  const mine = admin ? data.businesses : data.businesses.filter((b) => b.owner === user.id)
  const cards = data.items.filter((i) => mine.some((b) => b._id === i.business))
  const bizName = (id) => data.businesses.find((b) => b._id === id)?.name
<<<<<<< HEAD
  // opens the reason box, then sends the reason with the request
  const withReason = (title, path, method, body = {}) => setAsk({ title, send: (reason) => run(async () => { await api(path, method, { ...body, reason }); setAsk(null) }, 'Done.') })
  const remove = (path) => withReason('Delete', path, 'DELETE')
  const act = (k, action) => ['reject', 'cancel'].includes(action)
    ? withReason(action === 'reject' ? 'Reject booking' : 'Cancel booking', 'bookings/' + k._id, 'PATCH', { action })
    : run(() => api('bookings/' + k._id, 'PATCH', { action }), 'Done.')
=======
  const remove = (path) => confirm('Delete?') && run(() => api(path, 'DELETE'), 'Deleted.')
  const act = (k, action) => run(() => api('bookings/' + k._id, 'PATCH', { action }), 'Done.')
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
  const crud = (kind, row) => <>
    <Btn onClick={() => setView(row)}>View</Btn>
    <Btn tone="blue" onClick={() => setEdit({ kind, row })}>Edit</Btn>
    <Btn tone="red" onClick={() => remove(kind + '/' + row._id)}>Delete</Btn>
  </>

  async function save(e) {
    const form = e.currentTarget
    const body = values(e)
    const { kind, row } = edit
    await run(async () => {
      if (kind === 'me') { setUser(await updateName(body.name)); return setEdit(null) }
      const file = form.elements.file?.files[0]
      delete body.file
      if (file) body.photo = await resize(file)
      await api(row._id ? `${kind}/${row._id}` : kind, row._id ? 'PUT' : 'POST', body)
      setEdit(null)
    }, 'Saved.')
  }

  function addToCart(e, item) {
    const { date } = values(e)
    run(async () => {
      const { free } = await api(`free?item=${item._id}&date=${date}`)
      if (cart.filter((c) => c.item === item._id && c.date === date).length >= free) throw new Error('Is date par available nahi hai.')
      saveCart([...cart, { item: item._id, company: bizName(item.business), title: item.title, price: item.price, date }])
    }, 'Added to cart.')
  }

  const sendRequests = () => run(async () => {
    let left = cart
    for (const c of cart) {
      await api('bookings', 'POST', c)
      left = left.filter((x) => x !== c)
      saveCart(left)
    }
  }, 'Request business ko bhej di gayi.')

<<<<<<< HEAD
  // Businesses tab can show the cards or bookings of one business
  const pickedId = current === 'Businesses' ? picked?.id : null
  const showCards = pickedId && picked.show === 'cards'
  const showBookings = ['Bookings', 'Booking requests'].includes(current) || current === 'My bookings' || (pickedId && picked.show === 'bookings')
  const bookingList = pickedId ? data.bookings.filter((k) => k.business?._id === pickedId) : data.bookings
  const companies = [...new Set(bookingList.map((k) => k.business?.name ?? 'Deleted business'))]
=======
  const companies = [...new Set(data.bookings.map((k) => k.business?.name ?? 'Deleted business'))]
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c

  return (
    <section className="section au-page">
      <div className="container">
        <h1 className="section-title">{user.name || (admin ? 'Admin panel' : customer ? 'My account' : 'Business panel')}</h1>
        <p className="section-desc">{user.email} <Btn onClick={() => setEdit({ kind: 'me', row: { _id: user.id, name: user.name } })}>Edit name</Btn></p>
        <div className="au-actions">{tabs.map((t) => <Btn key={t} tone={t === current ? 'blue' : ''} onClick={() => { setTab(t); setOpenId(null); setMessage('') }}>{t}{t === 'Cart' && ` (${cart.length})`}</Btn>)}</div>
        {message && <p className="au-notice" role="status">{message}</p>}

<<<<<<< HEAD
        {notices.length > 0 && (
          <details open>
            <summary>Messages ({notices.length})</summary>
            {notices.map((m) => <p key={m._id} className="au-notice">{new Date(m.createdAt).toLocaleString()}: {m.message}{m.reason && `. Reason: ${m.reason}`}</p>)}
          </details>
        )}

        {current === 'Website' && <SiteManager />}

        {current === 'Users' && <Table head={['Name', 'Type', 'Email', 'Mobile', 'Status']} rows={data.users.filter((u) => u.type !== 'admin')}
          cells={(u) => [u.name || '-', u.type, u.email, u.mobile, u.blocked ? 'Blocked' : 'Active']}
          actions={(u) => <>{crud('users', u)}<Btn onClick={() => u.blocked ? run(() => api('users/' + u._id, 'PUT', { blocked: false }), 'Unblocked.') : withReason('Block user', 'users/' + u._id, 'PUT', { blocked: true })}>{u.blocked ? 'Unblock' : 'Block'}</Btn></>} />}

        {current === 'Businesses' && <>
          {!admin && mine.length === 0 && <Btn tone="green" onClick={() => setEdit({ kind: 'businesses', row: {} })}>+ Add business</Btn>}
=======
        {current === 'Users' && <Table head={['Name', 'Type', 'Email', 'Mobile', 'Status']} rows={data.users.filter((u) => u.type !== 'admin')}
          cells={(u) => [u.name || '-', u.type, u.email, u.mobile, u.blocked ? 'Blocked' : 'Active']}
          actions={(u) => <>{crud('users', u)}<Btn onClick={() => run(() => api('users/' + u._id, 'PUT', { blocked: !u.blocked }))}>{u.blocked ? 'Unblock' : 'Block'}</Btn></>} />}

        {current === 'Businesses' && <>
         {!admin && mine.length === 0 && <Btn tone="green" onClick={() => setEdit({ kind: 'businesses', row: {} })}>+ Add business</Btn>}
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
          <Table head={['Photo', 'Business', 'Address', ...(admin ? ['Owner', 'Email', 'Mobile'] : [])]}
            rows={admin ? mine.map((b) => {
              const o = data.users.find((u) => u._id === b.owner)
              return { ...b, ownerName: o?.name || '-', email: o?.email ?? '-', mobile: o?.mobile ?? '-' }
            }) : mine}
            cells={(b) => [<img src={b.photo} alt="" />, b.name, b.address, ...(admin ? [b.ownerName, b.email, b.mobile] : [])]}
<<<<<<< HEAD
            actions={(b) => <>{crud('businesses', b)}<Btn tone="green" onClick={() => setEdit({ kind: 'items', row: { business: b._id } })}>+ Add card</Btn>
              <Btn tone={picked?.id === b._id && picked.show === 'cards' ? 'blue' : ''} onClick={() => setPicked({ id: b._id, show: 'cards' })}>Cards ({data.items.filter((i) => i.business === b._id).length})</Btn>
              <Btn tone={picked?.id === b._id && picked.show === 'bookings' ? 'blue' : ''} onClick={() => setPicked({ id: b._id, show: 'bookings' })}>Bookings ({data.bookings.filter((k) => k.business?._id === b._id).length})</Btn></>} />
        </>}

        {showCards && <>
          <h3>{bizName(pickedId)}: Cards</h3>
          <Table head={['Photo', 'Business', 'Title', 'Price', 'Per date']} rows={cards.filter((i) => i.business === pickedId)}
=======
            actions={(b) => <>
  {crud('businesses', b)}
  <Btn tone="green" onClick={() => setEdit({ kind: 'items', row: { business: b._id } })}>+ Add card</Btn>
</>} />
        </>}

        {current === 'Cards' && <>
          {mine.map((b) => <Btn key={b._id} tone="green" onClick={() => setEdit({ kind: 'items', row: { business: b._id } })}>+ Card in {b.name}</Btn>)}
          <Table head={['Photo', 'Business', 'Title', 'Price', 'Per date']} rows={cards}
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
            cells={(i) => [<img src={i.photo} alt="" />, bizName(i.business), i.title, '₹' + i.price, i.qty]} actions={(i) => crud('items', i)} />
        </>}

        {current === 'Shop' && (
          <>
            {openId && <Btn onClick={() => setOpenId(null)}>← All businesses</Btn>}
            <div className="au-grid">
              {!openId && data.businesses.map((b) => (
                <figure key={b._id}><img src={b.photo} alt={b.name} /><figcaption><strong>{b.name}</strong><br />{b.address}<br /><Btn tone="blue" onClick={() => setOpenId(b._id)}>View cards</Btn></figcaption></figure>
              ))}
              {openId && data.items.filter((i) => i.business === openId).map((i) => (
                <figure key={i._id}>
                  <img src={i.photo} alt={i.title} />
                  <figcaption><strong>{i.title}</strong> ₹{i.price}<br />{i.details}</figcaption>
                  <form className="au-form" onSubmit={(e) => addToCart(e, i)}>
                    <input type="date" name="date" min={today()} required aria-label="Booking date" />
                    <button className="btn primary">Add to cart</button>
                  </form>
                </figure>
              ))}
            </div>
          </>
        )}

        {current === 'Cart' && <>
          <Table head={['Company', 'Item', 'Date', 'Price']} rows={cart} cells={(c) => [c.company, c.title, c.date, '₹' + c.price]}
            actions={(c) => <Btn tone="red" onClick={() => saveCart(cart.filter((x) => x !== c))}>Remove</Btn>} />
          {cart.length > 0 && <Btn tone="green" onClick={sendRequests}>Book (send request)</Btn>}
        </>}

<<<<<<< HEAD
        {showBookings && <>
=======
        {['Bookings', 'My bookings', 'Booking requests'].includes(current) && <>
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
          {!companies.length && <p className="section-desc">No bookings.</p>}
          {companies.map((name) => (
            <div key={name}>
              <h3>{name}</h3>
<<<<<<< HEAD
              <Table head={['Item', 'Date', ...(type === 'business' ? [] : ['Customer']), 'Price', 'Paid', 'Status']} rows={bookingList.filter((k) => (k.business?.name ?? 'Deleted business') === name)}
                cells={(k) => [k.title, k.date, ...(type === 'business' ? [] : [k.customer?.name || k.customer?.email || '-']), '₹' + k.price, k.paid ? '₹' + k.paid : '-', <span className={'au-status ' + k.status}>{statusText(k, customer)}{k.reason && ` (Reason: ${k.reason})`}</span>]}
=======
              <Table head={['Item', 'Date', ...(type === 'business' ? [] : ['Customer']), 'Price', 'Paid', 'Status']} rows={data.bookings.filter((k) => (k.business?.name ?? 'Deleted business') === name)}
                cells={(k) => [k.title, k.date, ...(type === 'business' ? [] : [k.customer?.name || k.customer?.email || '-']), '₹' + k.price, k.paid ? '₹' + k.paid : '-', <span className={'au-status ' + k.status}>{statusText(k, customer)}</span>]}
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
                actions={(k) => <>
                  <Btn onClick={() => setView({ ...k, business: k.business?.name, ...(k.customer && { customer: [k.customer.name, k.customer.email, k.customer.mobile].filter(Boolean).join(', ') }) })}>View</Btn>
                  {!customer && k.status === 'requested' && <><Btn tone="green" onClick={() => act(k, 'confirm')}>Accept</Btn><Btn tone="red" onClick={() => act(k, 'reject')}>Reject</Btn></>}
                  {customer && k.status === 'confirmed' && <Btn tone="green" onClick={() => confirm(`Demo payment: ₹${Math.round(k.price * 10) / 100} (10%)`) && act(k, 'pay')}>Pay 10%</Btn>}
<<<<<<< HEAD
                  {!['cancelled', 'rejected'].includes(k.status) && type !== 'business' && <Btn tone="red" onClick={() => (!customer || k.status !== 'paid' || confirm(`Your 10% paid amount (₹${k.paid}) will not be refunded. Cancel booking?`)) && act(k, 'cancel')}>Cancel</Btn>}
=======
                  {!['cancelled', 'rejected'].includes(k.status) && <Btn tone="red" onClick={() => confirm('Cancel booking?') && act(k, 'cancel')}>Cancel</Btn>}
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
                </>} />
            </div>
          ))}
        </>}

<<<<<<< HEAD
        {ask && (
          <Modal title={ask.title} onClose={() => setAsk(null)}>
            <form className="au-form" onSubmit={(e) => ask.send(values(e).reason)}>
              <label>Reason<input name="reason" maxLength={300} required autoFocus /></label>
              {message && <p className="au-notice">{message}</p>}
              <button className="btn primary">Submit</button>
            </form>
          </Modal>
        )}

=======
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
        {view && (
          <Modal title="Details" onClose={() => setView(null)}>
            {view.photo && <img className="au-preview" src={view.photo} alt="" />}
            {Object.entries(view).filter(([f]) => !['_id', '__v', 'photo', 'owner', 'item'].includes(f)).map(([f, v]) => <p key={f}><strong>{f}:</strong> {String(v)}</p>)}
          </Modal>
        )}

        {edit && (
          <Modal title={edit.row._id ? 'Edit' : 'Add'} onClose={() => setEdit(null)}>
            <form className="au-form" onSubmit={save}>
              {edit.kind === 'items' && <input type="hidden" name="business" value={edit.row.business} />}
              {fields[edit.kind].map((f) => (
                <label key={f}>{f === 'qty' ? 'Quantity per date' : f}
<<<<<<< HEAD
                  <input name={f} defaultValue={edit.row[f]} type={f === 'qty' ? 'number' : 'text'} min={f === 'qty' ? 1 : undefined} pattern={f === 'price' ? '\\d+(\\s*\\+.*)?' : undefined} title={f === 'price' ? 'Jaise 1000 ya 1000+ extra' : undefined} required={['name', 'address', 'title', 'price', 'qty', 'email', 'mobile'].includes(f)} />
=======
                  <input name={f} defaultValue={edit.row[f]} type={f === 'price' || f === 'qty' ? 'number' : 'text'} min={f === 'qty' ? 1 : 0} required={['name', 'address', 'title', 'price', 'qty', 'email', 'mobile'].includes(f)} />
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
                </label>
              ))}
              {!['users', 'me'].includes(edit.kind) && <label>Photo<input type="file" name="file" accept="image/*" required={!edit.row._id} /></label>}
              {message && <p className="au-notice">{message}</p>}
              <button className="btn primary">Done</button>
            </form>
          </Modal>
        )}
      </div>
    </section>
  )
}