import React, { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { setAuthToken, setUnauthorizedCallback } from '../services/api'

const AuthContext = createContext()

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showUnauthorized, setShowUnauthorized] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    
    if (token && userData) {
      setAuthToken(token)
      setUser(JSON.parse(userData))
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    setUnauthorizedCallback(() => {
      setUser(null)
      setShowUnauthorized(true)
      
      setTimeout(() => {
        setShowUnauthorized(false)
        navigate('/login', { replace: true })
      }, 3000)
    })
  }, [navigate])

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
    if(userId) {
      localStorage.removeItem(`nextbuy_cart_${userId}`)
    }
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
      {showUnauthorized && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-8 max-w-md mx-4 text-center">
            <div className="mb-4">
              <svg className="w-16 h-16 text-red-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Sessão expirada</h3>
            <p className="text-gray-600">Redirecionando para página de login...</p>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
