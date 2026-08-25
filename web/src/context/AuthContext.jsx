import { createContext, useContext, useState } from 'react'
import client from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('shopcraft_token'))
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('shopcraft_user')
    return stored ? JSON.parse(stored) : null
  })

  function persist(token, user) {
    localStorage.setItem('shopcraft_token', token)
    localStorage.setItem('shopcraft_user', JSON.stringify(user))
    setToken(token)
    setUser(user)
  }

  async function login(email, password) {
    const { data } = await client.post('/login', { email, password })
    persist(data.token, data.user)
  }

  async function register(name, email, password, passwordConfirmation) {
    const { data } = await client.post('/register', {
      name,
      email,
      password,
      password_confirmation: passwordConfirmation,
    })
    persist(data.token, data.user)
  }

  async function logout() {
    try {
      await client.post('/logout')
    } finally {
      localStorage.removeItem('shopcraft_token')
      localStorage.removeItem('shopcraft_user')
      setToken(null)
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider value={{ token, user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
