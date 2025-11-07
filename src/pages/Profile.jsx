import React, { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import api from '../services/api'

export default function Profile() {
  const { user: authUser, updateUser } = useAuth()
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    senha: ''
  })

  useEffect(() => {
    if (authUser) {
      setFormData({
        nome: authUser.nome || '',
        email: authUser.email || '',
        telefone: authUser.telefone || '',
        senha: ''
      })
    }
  }, [authUser])

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const formatTelefone = (value) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .replace(/(-\d{4})\d+?$/, '$1')
  }

  const handleTelefoneChange = (e) => {
    const formatted = formatTelefone(e.target.value)
    setFormData(prev => ({ ...prev, telefone: formatted }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.nome || !formData.email) {
      showToast('Nome e email são obrigatórios', 'error')
      return
    }

    setLoading(true)
    try {
      const payload = {
        nome: formData.nome,
        email: formData.email,
        telefone: formData.telefone || null
      }

      // Só envia senha se foi preenchida
      if (formData.senha && formData.senha.trim() !== '') {
        if (formData.senha.length < 6) {
          showToast('A senha deve ter no mínimo 6 caracteres', 'error')
          setLoading(false)
          return
        }
        payload.senha = formData.senha
      }

      const res = await api.put(`/clientes/${authUser.id}`, payload)
      
      // Atualizar contexto de autenticação
      if (updateUser) {
        updateUser(res.data)
      }
      
      // Limpar campo de senha após salvar
      setFormData(prev => ({ ...prev, senha: '' }))
      
      showToast('Perfil atualizado com sucesso!', 'success')
    } catch (error) {
      showToast(error.response?.data?.message || 'Erro ao atualizar perfil', 'error')
    } finally {
      setLoading(false)
    }
  }

  if (!authUser) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">Carregando perfil...</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-4 right-4 z-50">
          <div className={`px-6 py-3 rounded-lg shadow-lg ${
            toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
          } text-white`}>
            {toast.message}
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-2xl shadow-sm">
        <h2 className="text-2xl font-semibold text-primary mb-6">Meu Perfil</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Nome */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nome Completo <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="nome"
              value={formData.nome}
              onChange={handleChange}
              required
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="Seu nome completo"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="seu@email.com"
            />
          </div>

          {/* Telefone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Telefone
            </label>
            <input
              type="text"
              name="telefone"
              value={formData.telefone}
              onChange={handleTelefoneChange}
              maxLength={15}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="(00) 00000-0000"
            />
          </div>

          {/* Senha */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nova Senha
            </label>
            <input
              type="password"
              name="senha"
              value={formData.senha}
              onChange={handleChange}
              minLength={6}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="Senha"
            />
            <p className="text-xs text-gray-500 mt-1">
              Mínimo de 6 caracteres.
            </p>
          </div>

          {/* Botão Salvar */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
