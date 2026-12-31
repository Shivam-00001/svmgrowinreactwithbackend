import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Modal from './Modal.jsx'
import * as store from './store.js'
import { useAuth } from './AuthContext.jsx'

const titles = { login: 'Login', register: 'Create account', forgot: 'Reset password' }

<<<<<<< HEAD
// digits only, 10 at most; a pasted +91 is removed
function tenDigits(e) {
  let v = e.target.value.replace(/\D/g, '')
  if (v.length > 10 && v.startsWith('91')) v = v.slice(2)
  e.target.value = v.slice(0, 10)
}

=======
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
export default function AuthModal({ onClose }) {
  const [view, setView] = useState('login') // login | register | forgot
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const formRef = useRef(null)
  const { setUser } = useAuth()
  const navigate = useNavigate()

  function go(next, message = '') {
    setView(next)
    setError('')
    setNotice(message)
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    const data = Object.fromEntries(new FormData(e.currentTarget))
    try {
      if (view !== 'login' && data.password !== data.confirm) throw new Error('Passwords do not match.')

      if (view === 'register') {
        if (!/^[6-9]\d{9}$/.test(store.cleanMobile(data.mobile))) throw new Error('Enter a valid 10-digit mobile number.')
        await store.register(data)
        go('login', 'Account created. Please log in.')
      } else if (view === 'forgot') {
        await store.resetPassword(data.id, data.password, data.otp)
        go('login', 'Password changed. Log in with your new password.')
      } else {
        setUser(await store.login(data.id, data.password))
        onClose()
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.message)
    }
  }

  async function sendOtp() {
    setError('')
    const id = formRef.current.elements.id.value
    if (!id.trim()) return setError('Enter your email or mobile number first.')
    try {
      const otp = await store.sendOtp(id)
<<<<<<< HEAD
      setNotice(otp ? `Demo OTP: ${otp} (valid for 5 minutes)` : 'OTP aapke registered email par bhej diya gaya hai. Spam folder bhi check karein.')
=======
      setNotice(otp ? `Demo OTP: ${otp} (valid for 5 minutes)` : 'OTP sent.')
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Modal title={titles[view]} onClose={onClose}>
      {view !== 'forgot' && (
        <div className="au-tabs">
          <button type="button" aria-pressed={view === 'login'} onClick={() => go('login')}>Login</button>
          <button type="button" aria-pressed={view === 'register'} onClick={() => go('register')}>Register</button>
        </div>
      )}

      {notice && <p className="au-notice" role="status">{notice}</p>}

      {/* key: each view starts with empty fields */}
      <form key={view} ref={formRef} className="au-form" onSubmit={submit}>
        {view === 'register' && (
          <>
            <fieldset className="au-types">
              <legend>I am a</legend>
              <label><input type="radio" name="type" value="customer" defaultChecked /> Customer</label>
              <label><input type="radio" name="type" value="business" /> Businessman</label>
            </fieldset>
            <label>Full name<input name="name" autoComplete="name" required /></label>
            <label>Email<input type="email" name="email" autoComplete="email" required /></label>
<<<<<<< HEAD
            <label>Mobile number
              <span className="au-otp">
                <span className="au-code">+91</span>
                <input type="tel" name="mobile" inputMode="numeric" autoComplete="tel-national" onInput={tenDigits} required />
              </span>
            </label>
=======
            <label>Mobile number<input type="tel" name="mobile" autoComplete="tel" required /></label>
>>>>>>> 1e4e469c97985ae514a45d61186e3e0ad2f8c45c
          </>
        )}

        {view !== 'register' && (
          <label>Email or mobile number<input name="id" autoComplete="username" required /></label>
        )}

        <label>{view === 'forgot' ? 'New password' : 'Password'}
          <input type="password" name="password" required
            minLength={view === 'login' ? undefined : 6}
            autoComplete={view === 'login' ? 'current-password' : 'new-password'} />
        </label>

        {view !== 'login' && (
          <label>Confirm password<input type="password" name="confirm" autoComplete="new-password" required /></label>
        )}

        {view === 'forgot' && (
          <label>OTP
            <span className="au-otp">
              <input name="otp" inputMode="numeric" maxLength={6} autoComplete="one-time-code" required />
              <button type="button" className="btn ghost" onClick={sendOtp}>Send OTP</button>
            </span>
          </label>
        )}

        {view === 'login' && (
          <button type="button" className="au-link" onClick={() => go('forgot')}>Forgot password?</button>
        )}

        {error && <p className="au-error" role="alert">{error}</p>}

        <button type="submit" className="btn primary">
          {view === 'login' ? 'Login' : view === 'register' ? 'Register' : 'Submit'}
        </button>

        {view === 'forgot' && (
          <button type="button" className="au-link" onClick={() => go('login')}>Back to login</button>
        )}
      </form>
    </Modal>
  )
}