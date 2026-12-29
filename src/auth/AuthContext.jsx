import { createContext, useContext, useState } from 'react'
import * as store from './store.js'
import AuthModal from './AuthModal.jsx'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(store.currentUser)
  const [authOpen, setAuthOpen] = useState(false)

  const value = {
    user,
    setUser,
    openAuth: () => setAuthOpen(true),
    logout: () => { store.logout(); setUser(null) },
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </AuthContext.Provider>
  )
}
