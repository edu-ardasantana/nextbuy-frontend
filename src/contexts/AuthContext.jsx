import React, { createContext, useContext, useState, useEffect } from 'react'
import { setAuthToken } from '../services/api'

const AuthContext = createContext()

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Verificar se existe token e usuário no localStorage ao carregar
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    
    if (token && userData) {
      setAuthToken(token)
      setUser(JSON.parse(userData))
    }
    setLoading(false)
  }, [])

  const login = (token, userData) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(userData))
    setAuthToken(token)
    setUser(userData)
  }

  const logout = () => {
    const userId = user?.id
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    // Limpar carrinho também (novo formato)
    if(userId) {
      localStorage.removeItem(`nextbuy_cart_${userId}`)
    }
    // Limpar formato antigo também
    localStorage.removeItem('nextbuy_order')
    localStorage.removeItem('nextbuy_items')
    setAuthToken(null)
    setUser(null)
  }

  const isAuthenticated = () => {
    return !!user
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
