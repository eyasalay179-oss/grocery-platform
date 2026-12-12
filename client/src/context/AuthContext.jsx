import { createContext, useContext, useEffect, useState } from 'react'
import api from '../services/api'

// Keeps the logged-in user for the whole app.
// The token is saved in localStorage so a page refresh doesn't log you out.
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(null)
  // true while we check a saved token, so pages don't redirect to /login too early
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')))

  useEffect(() => {
    // on page load: if there is a saved token, ask the server who we are
    if (!localStorage.getItem('token')) return

    api
      .get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch((err) => {
        // the server rejected the token (expired or invalid) -> forget it.
        // no response means the server is down, so we keep the token for next time.
        if (err.response) {
          localStorage.removeItem('token')
          setToken(null)
        }
      })
      .finally(() => setLoading(false))
  }, [])

  function saveSession(data) {
    localStorage.setItem('token', data.token)
    setToken(data.token)
    setUser(data.user)
    return data.user
  }

  // both return the user, so the page can redirect by role
  async function login(email, password) {
    const res = await api.post('/auth/login', { email, password })
    return saveSession(res.data)
  }

  async function register(formData) {
    const res = await api.post('/auth/register', formData)
    return saveSession(res.data)
  }

  function logout() {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }

  // the profile page calls this after saving, so the header shows the new name right away
  function updateUser(newUser) {
    setUser(newUser)
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

// Any component can call useAuth() to get the user and the functions above.
// (The comment below tells ESLint it's fine to export this hook next to the component.)
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
