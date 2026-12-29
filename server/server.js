import express from 'express'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const { Schema, model } = mongoose
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name })
const User = model('User', new Schema({ name: String, type: String, email: { type: String, unique: true }, mobile: { type: String, unique: true }, password: String, otp: String, otpExpires: Date, otpTries: Number }))
User.schema.add({ blocked: Boolean })
const Business = model('Business', new Schema({ owner: ref('User'), name: String, address: String, photo: String, facebook: String, instagram: String, youtube: String }))
const Item = model('Item', new Schema({ business: ref('Business'), title: String, details: String, photo: String, price: { type: Number, min: 0 }, qty: { type: Number, min: 1 } }))
const Booking = model('Booking', new Schema({ business: ref('Business'), item: ref('Item'), customer: ref('User'), title: String, price: Number, date: String, paid: Number, status: { type: String, default: 'requested' } }, { timestamps: true }))
const slot = new Schema({ item: ref('Item'), date: String, used: Number })
slot.index({ item: 1, date: 1 }, { unique: true })
const Slot = model('Slot', slot)
const Log = model('Log', new Schema({ who: String, action: String }, { timestamps: true }))

const Content = model('Content', new Schema({ key: { type: String, unique: true }, value: String }))

const app = express()
app.use(express.json({ limit: '3mb' }))
// every successful change is logged
app.use((req, res, next) => {
  res.on('finish', () => { if (req.method !== 'GET' && res.statusCode < 400) Log.create({ who: req.user?.email ?? String(req.body?.email ?? req.body?.id ?? ''), action: `${req.method} ${req.path}` }).catch(console.error) })
  next()
})
const fail = (message, status = 400) => { throw Object.assign(new Error(message), { status }) }
const find = (id = '') => { const v = String(id).trim().toLowerCase(); return User.findOne({ $or: [{ email: v }, { mobile: v }] }) }
const auth = (...types) => async (req, res, next) => {
  try { req.user = await User.findById(jwt.verify(req.headers.authorization?.slice(7), process.env.JWT_SECRET).id) } catch {}
  if (!req.user || req.user.blocked || (types.length && !types.includes(req.user.type))) fail('Please log in with the right account.', 401)
  next()
}

app.post('/api/register', async (req, res) => {
  const { name, type, email, mobile, password } = req.body
  if (!['customer', 'business'].includes(type) || !String(name ?? '').trim() || !email || !mobile || String(password).length < 6) fail('Fill all fields.')
  await User.create({ name: String(name ?? '').trim(), type, email: String(email).trim().toLowerCase(), mobile: String(mobile), password: await bcrypt.hash(String(password), 10) })
  res.json({})
})
app.post('/api/login', async (req, res) => {
  const u = await find(req.body.id)
  if (!u || !(await bcrypt.compare(String(req.body.password), u.password))) fail('Wrong email/mobile or password.')
  if (u.blocked) fail('Your account is blocked.')
  req.user = u
  res.json({ token: jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: '7d' }), user: { id: u.id, name: u.name, type: u.type, email: u.email, mobile: u.mobile } })
})
app.post('/api/otp', async (req, res) => {
  const u = await find(req.body.id) ?? fail('No account found.')
  const otp = String(Math.floor(100000 + Math.random() * 900000))
  Object.assign(u, { otp, otpExpires: Date.now() + 300000, otpTries: 0 })
  await u.save()
  // TODO: send by SMS/email here
  res.json(process.env.DEMO_OTP === 'true' ? { otp } : {})
})
app.post('/api/reset', async (req, res) => {
  const u = await find(req.body.id) ?? fail('No account found.')
  if (!u.otp || u.otpExpires < Date.now() || u.otpTries >= 5) fail('OTP expired. Send a new one.')
  if (u.otp !== req.body.otp) { u.otpTries++; await u.save(); fail('Wrong OTP.') }
  if (String(req.body.password).length < 6) fail('Password needs 6 characters.')
  u.password = await bcrypt.hash(String(req.body.password), 10); u.otp = undefined
  await u.save(); res.json({})
})

app.get('/api/content', async (req, res) => res.json(await Content.find()))
app.put('/api/content', auth('admin'), async (req, res) => {
  await Content.updateOne({ key: String(req.body.key) }, { value: String(req.body.value) }, { upsert: true }); res.json({})
})
// every user can change their own name from the website
app.post('/api/me', auth(), async (req, res) => {
  const name = String(req.body.name ?? '').trim()
  if (!name) fail('Enter your name.')
  await req.user.set({ name }).save(); res.json({ name })
})
app.post('/api/logout', auth(), (req, res) => res.json({}))
const pick = (body, keys) => Object.fromEntries(keys.filter((k) => body[k] !== undefined && body[k] !== '').map((k) => [k, body[k]]))
const BIZ = ['name', 'address', 'photo', 'facebook', 'instagram', 'youtube'], ITEM = ['title', 'details', 'photo', 'price', 'qty']
const mine = async (req, id) => await Business.findOne({ _id: id, ...(req.user.type !== 'admin' && { owner: req.user.id }) }) ?? fail('Not allowed.', 403)
const hidden = () => User.find({ blocked: true }).distinct('_id')

app.get('/api/businesses', auth(), async (req, res) => res.json(await Business.find(req.user.type === 'admin' ? {} : { owner: { $nin: await hidden() } })))
app.post('/api/businesses', auth('business'), async (req, res) => {
  if (await Business.exists({ owner: req.user.id })) fail('You can add only one business.')
  res.json(await Business.create({ ...pick(req.body, BIZ), owner: req.user.id }))
})
app.put('/api/businesses/:id', auth('business', 'admin'), async (req, res) => {
  const b = await mine(req, req.params.id)
  res.json(await b.set(pick(req.body, BIZ)).save())
})
app.get('/api/items', auth(), async (req, res) => res.json(await Item.find(req.query.business ? { business: String(req.query.business) } : {})))
app.post('/api/items', auth('business', 'admin'), async (req, res) => {
  const b = await mine(req, req.body.business)
  res.json(await Item.create({ ...pick(req.body, ITEM), business: b.id }))
})
app.route('/api/items/:id').all(auth('business', 'admin'), async (req, res, next) => {
  req.item = await Item.findById(req.params.id) ?? fail('Card not found.')
  await mine(req, req.item.business)
  next()
}).put(async (req, res) => res.json(await req.item.set(pick(req.body, ITEM)).save()))
  .delete(async (req, res) => { await req.item.deleteOne(); res.json({}) })
app.get('/api/free', auth(), async (req, res) => {
  const item = await Item.findById(req.query.item) ?? fail('Card not found.')
  const used = (await Slot.findOne({ item: item.id, date: String(req.query.date) }))?.used ?? 0
  res.json({ free: item.qty - used })
})
app.post('/api/bookings', auth('customer'), async (req, res) => {
  const item = await Item.findById(req.body.item) ?? fail('Card not found.')
  const date = String(req.body.date)
  if (!/^\d{4}-\d\d-\d\d$/.test(date) || date < new Date().toLocaleDateString('en-CA')) fail('Choose a valid date.')
  const business = await Business.findOne({ _id: item.business, owner: { $nin: await hidden() } }) ?? fail('Business not available.')
  res.json(await Booking.create({ business: business.id, item: item.id, customer: req.user.id, title: item.title, price: item.price, date }))
})
// requested -> confirmed or rejected (business) -> paid (customer)
app.patch('/api/bookings/:id', auth(), async (req, res) => {
  const { type, id } = req.user, { action } = req.body
  const k = await Booking.findById(req.params.id) ?? fail('Booking not found.')
  const owns = type === 'admin' || (type === 'business' && await Business.exists({ _id: k.business, owner: id }))
  const own = type === 'admin' || String(k.customer) === id
  const rules = { confirm: [owns, ['requested'], 'confirmed'], reject: [owns, ['requested'], 'rejected'], pay: [type === 'customer' && own, ['confirmed'], 'paid'], cancel: [own || owns, ['requested', 'confirmed', 'paid', 'booked'], 'cancelled'] }
  const [allowed, from, to] = rules[action] ?? fail('Unknown action.')
  if (!allowed || !from.includes(k.status)) fail('Not allowed.', 403)
  if (action === 'confirm') {
    const item = await Item.findById(k.item) ?? fail('Card was deleted.')
    try { await Slot.updateOne({ item: k.item, date: k.date, used: { $lt: item.qty } }, { $inc: { used: 1 } }, { upsert: true }) }
    catch (e) { if (e.code === 11000) fail('Sold out on this date.'); throw e }
  }
  const change = { status: to, ...(action === 'pay' && { paid: Math.round(k.price * 10) / 100 }) } // demo payment, no money moves
  const done = await Booking.findOneAndUpdate({ _id: k.id, status: k.status }, change)
  const release = (action === 'confirm' && !done) || (action === 'cancel' && done && k.status !== 'requested')
  if (release) await Slot.updateOne({ item: k.item, date: k.date }, { $inc: { used: -1 } })
  if (!done) fail('Booking changed. Try again.')
  res.json({})
})
app.get('/api/bookings', auth(), async (req, res) => {
  const { type, id } = req.user
  const filter = type === 'admin' ? {} : type === 'customer' ? { customer: id } : { business: { $in: await Business.find({ owner: id }).distinct('_id') } }
  const q = Booking.find(filter).populate('business', 'name').sort('-createdAt')
  // a business does not get any customer details
  res.json(await (type === 'business' ? q.select('-customer') : q.populate('customer', 'name email mobile')))
})
app.get('/api/users', auth('admin'), async (req, res) => res.json(await User.find({}, 'name type email mobile blocked')))
app.put('/api/users/:id', auth('admin'), async (req, res) => {
  await User.findOneAndUpdate({ _id: req.params.id, type: { $ne: 'admin' } }, pick(req.body, ['name', 'email', 'mobile', 'blocked']))
  res.json({})
})
app.delete('/api/users/:id', auth('admin'), async (req, res) => {
  const ids = await Business.find({ owner: req.params.id }).distinct('_id')
  await Item.deleteMany({ business: { $in: ids } }); await Business.deleteMany({ _id: { $in: ids } })
  await User.deleteOne({ _id: req.params.id, type: { $ne: 'admin' } }); res.json({})
})
app.delete('/api/businesses/:id', auth('business', 'admin'), async (req, res) => {
  const b = await mine(req, req.params.id)
  await Item.deleteMany({ business: b.id }); await b.deleteOne(); res.json({})
})
app.get('/api/logs', auth('admin'), async (req, res) => res.json(await Log.find().sort('-createdAt').limit(200)))
app.use((err, req, res, next) => res.status(err.status || 400).json({ error: err.code === 11000 ? 'Email or mobile already registered.' : err.message }))

await mongoose.connect(process.env.MONGO_URL)
await Slot.init()
const { ADMIN_EMAIL: email, ADMIN_PASSWORD: pass } = process.env
if (email && pass) await User.findOneAndUpdate({ type: 'admin' }, { email: email.trim().toLowerCase(), mobile: 'admin', password: await bcrypt.hash(pass, 10) }, { upsert: true })
app.listen(5000, () => console.log('API on http://localhost:5000'))