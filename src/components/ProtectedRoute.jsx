import React, { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  const [showUnauthorized, setShowUnauthorized] = useState(false)
  const [redirect, setRedirect] = useState(false)

  useEffect(() => {
    if (!loading && !isAuthenticated()) {
      setShowUnauthorized(true)
      const timer = setTimeout(() => {
        setRedirect(true)
      }, 5000)
      
      return () => clearTimeout(timer)
    }
  }, [loading, isAuthenticated])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-gray-600">Carregando...</div>
      </div>
    )
  }

  if (!isAuthenticated()) {
    if (redirect) {
      return <Navigate to="/login" replace />
    }
    
    return (
      <div className="flex items-center justify-center min-h-screen">
        {showUnauthorized && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-8 max-w-md mx-4 text-center">
              <div className="mb-4">
                <svg className="w-16 h-16 text-red-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Usuário não autenticado</h3>
              <p className="text-gray-600">Redirecionando para página de login...</p>
            </div>
          </div>
        )}
      </div>
    )
  }

  return children
}
