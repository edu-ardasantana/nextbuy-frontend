import React, { useState } from 'react'
import api from '../services/api'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import logo from '../assets/logo.png'

export default function Login(){
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [toast, setToast] = useState(null)
  const nav = useNavigate()
  const { login } = useAuth()

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  async function submit(e){
    e.preventDefault()
    try{
      const res = await api.post('/auth/login', { email, senha })
      const token = res.data.token
      const userData = res.data.user
      
      if(!token) {
        throw new Error('Token não recebido do servidor')
      }
      
      login(token, userData)
      showToast('Login realizado com sucesso!', 'success')
      setTimeout(() => nav('/'), 500)
    }catch(err){
      console.error('Erro no login:', err)
      showToast(err.response?.data?.message || 'Erro ao fazer login', 'error')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      {toast && (
        <div className={`fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg text-white animate-slide-in z-50 ${
          toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        }`}>
          {toast.message}
        </div>
      )}

      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-lg">
        <div className="flex justify-center mb-6">
          <img src={logo} alt="NextBuy Logo" className="h-24 object-contain" />
        </div>
        
        <h2 className="text-2xl font-semibold mb-6 text-center text-primary">Entrar na sua conta</h2>
        
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input 
              required 
              type="email"
              value={email} 
              onChange={e=>setEmail(e.target.value)} 
              placeholder="seu@email.com" 
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
            <input 
              required 
              type="password"
              value={senha} 
              onChange={e=>setSenha(e.target.value)} 
              placeholder="••••••••" 
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          
          <button className="w-full bg-primary text-white p-3 rounded-lg font-medium hover:opacity-90 transition-opacity">
            Entrar
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600 text-sm mb-3">Ainda não tem uma conta?</p>
          <button 
            onClick={() => nav('/register')}
            className="text-primary font-medium hover:underline"
          >
            Criar conta
          </button>
        </div>
      </div>
    </div>
  )
}
