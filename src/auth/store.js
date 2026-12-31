const read = () => { try { return JSON.parse(localStorage.getItem('svm_session')) } catch { return null } }

export async function api(path, method = 'GET', body) {
  const res = await fetch('/api/' + path, {
    method,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: 'Bearer ' + read()?.token },
    body: body && JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({ error: 'Server is not running.' }))
  if (!res.ok) throw new Error(data.error || 'Request failed.')
  return data
}

export const cleanMobile = (v) => v.replace(/[\s-]/g, '').replace(/^(\+91|0)/, '')
const cleanId = (id) => (id.includes('@') || id === 'admin' ? id : cleanMobile(id))
export const register = (d) => api('register', 'POST', { ...d, mobile: cleanMobile(d.mobile) })
export async function login(id, password) {
  const session = await api('login', 'POST', { id: cleanId(id), password })
  localStorage.setItem('svm_session', JSON.stringify(session))
  return session.user
}
export const currentUser = () => read()?.user ?? null
export async function updateName(name) {
  const saved = await api('me', 'POST', { name })
  const session = read()
  session.user.name = saved.name
  localStorage.setItem('svm_session', JSON.stringify(session))
  return session.user
}
export const logout = () => { api('logout', 'POST').catch(() => {}); localStorage.removeItem('svm_session') }
export const sendOtp = async (id) => (await api('otp', 'POST', { id: cleanId(id) })).otp
export const resetPassword = (id, password, otp) => api('reset', 'POST', { id: cleanId(id), password, otp })
