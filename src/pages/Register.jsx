import React, { useState } from 'react'
import api from '../services/api'
import { useNavigate } from 'react-router-dom'
import logo from '../assets/logo.png'

export default function Register(){
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [telefone, setTelefone] = useState('')
  const [senha, setSenha] = useState('')
  const [toast, setToast] = useState(null)
  const nav = useNavigate()

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const formatTelefone = (value) => {
    // Remove tudo que não é número
    const numbers = value.replace(/\D/g, '')
    
    // Aplica a máscara (00) 00000-0000
    if (numbers.length <= 2) {
      return numbers
    } else if (numbers.length <= 7) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`
    } else if (numbers.length <= 11) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`
    } else {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`
    }
  }

  const handleTelefoneChange = (e) => {
    const formatted = formatTelefone(e.target.value)
    setTelefone(formatted)
  }

  async function submit(e){
    e.preventDefault()
    try{
      await api.post('/clientes', { nome, email, telefone, senha })
      showToast('Conta criada com sucesso!', 'success')
      setTimeout(() => nav('/login'), 1500)
    }catch(err){
      showToast(err.response?.data?.message || 'Erro ao criar conta', 'error')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      {/* Toast Notification */}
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
        
        <h2 className="text-2xl font-semibold mb-6 text-center text-primary">Criar sua conta</h2>
        
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome completo</label>
            <input 
              required 
              value={nome} 
              onChange={e=>setNome(e.target.value)} 
              placeholder="Seu nome" 
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
            <input 
              required 
              type="tel"
              value={telefone} 
              onChange={handleTelefoneChange} 
              placeholder="(00) 00000-0000"
              maxLength="15"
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
              minLength="6"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          
          <button className="w-full bg-primary text-white p-3 rounded-lg font-medium hover:opacity-90 transition-opacity">
            Criar conta
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600 text-sm mb-3">Já possui uma conta?</p>
          <button 
            onClick={() => nav('/login')}
            className="text-primary font-medium hover:underline"
          >
            Fazer login
          </button>
        </div>
      </div>
    </div>
  )
}
