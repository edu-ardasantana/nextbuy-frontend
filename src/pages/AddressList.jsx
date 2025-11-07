import React, { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import api from '../services/api'
import { buscarCep, formatarCep } from '../services/viaCep'

export default function AddressList() {
  const { user } = useAuth()
  const [enderecos, setEnderecos] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [toast, setToast] = useState(null)
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, endereco: null })
  
  // Form state
  const [formData, setFormData] = useState({
    cep: '',
    rua: '',
    numero: '',
    complemento: '',
    cidade: '',
    estado: '',
    isDefault: false
  })
  const [buscandoCep, setBuscandoCep] = useState(false)

  useEffect(() => {
    loadEnderecos()
  }, [])

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  async function loadEnderecos() {
    setLoading(true)
    try {
      const res = await api.get('/enderecos')
      // Filtrar apenas endereços do usuário atual
      const meusEnderecos = res.data.filter(end => end.cliente?.id === user?.id)
      // Ordenar: endereço padrão primeiro
      const enderecosOrdenados = meusEnderecos.sort((a, b) => {
        if (a.isDefault && !b.isDefault) return -1
        if (!a.isDefault && b.isDefault) return 1
        return 0
      })
      setEnderecos(enderecosOrdenados)
    } catch (e) {
      showToast('Erro ao carregar endereços', 'error')
    } finally {
      setLoading(false)
    }
  }

  async function handleBuscarCep() {
    if (!formData.cep || formData.cep.replace(/\D/g, '').length !== 8) {
      showToast('Digite um CEP válido', 'error')
      return
    }

    setBuscandoCep(true)
    try {
      const dados = await buscarCep(formData.cep)
      setFormData(prev => ({
        ...prev,
        rua: dados.rua || prev.rua,
        cidade: dados.cidade || prev.cidade,
        estado: dados.estado || prev.estado,
        cep: formatarCep(dados.cep)
      }))
      showToast('CEP encontrado!', 'success')
    } catch (e) {
      showToast(e.message, 'error')
    } finally {
      setBuscandoCep(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()

    if (!formData.rua || !formData.numero || !formData.cidade || !formData.estado || !formData.cep) {
      showToast('Preencha todos os campos obrigatórios', 'error')
      return
    }

    setLoading(true)
    try {
      const payload = {
        clienteId: user.id,
        ...formData
      }

      if (editingId) {
        await api.put(`/enderecos/${editingId}`, payload)
        showToast('Endereço atualizado com sucesso!', 'success')
      } else {
        await api.post('/enderecos', payload)
        showToast('Endereço cadastrado com sucesso!', 'success')
      }

      resetForm()
      loadEnderecos()
    } catch (e) {
      showToast(e.response?.data?.message || 'Erro ao salvar endereço', 'error')
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id) {
    setLoading(true)
    try {
      await api.delete(`/enderecos/${id}`)
      showToast('Endereço excluído com sucesso!', 'success')
      setDeleteModal({ show: false, id: null, endereco: null })
      loadEnderecos()
    } catch (e) {
      showToast(e.response?.data?.message || 'Erro ao excluir endereço', 'error')
    } finally {
      setLoading(false)
    }
  }

  function confirmDelete(endereco) {
    setDeleteModal({ show: true, id: endereco.id, endereco })
  }

  function handleEdit(endereco) {
    setFormData({
      cep: endereco.cep || '',
      rua: endereco.rua || '',
      numero: endereco.numero || '',
      complemento: endereco.complemento || '',
      cidade: endereco.cidade || '',
      estado: endereco.estado || '',
      isDefault: endereco.isDefault || false
    })
    setEditingId(endereco.id)
    setShowForm(true)
  }

  async function handleSetDefault(id) {
    try {
      await api.put(`/enderecos/${id}`, { isDefault: true })
      showToast('Endereço padrão definido!', 'success')
      await loadEnderecos()
    } catch (e) {
      showToast(e.response?.data?.message || 'Erro ao definir endereço padrão', 'error')
    }
  }

  function resetForm() {
    setFormData({
      cep: '',
      rua: '',
      numero: '',
      complemento: '',
      cidade: '',
      estado: '',
      isDefault: false
    })
    setEditingId(null)
    setShowForm(false)
  }

  if (loading && enderecos.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">Carregando endereços...</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-primary">Meus Endereços</h2>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90 transition-opacity"
          >
            + Adicionar Endereço
          </button>
        )}
      </div>

      {/* Formulário */}
      {showForm && (
        <div className="bg-white p-6 rounded-2xl shadow-sm mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">
              {editingId ? 'Editar Endereço' : 'Novo Endereço'}
            </h3>
            <button
              onClick={resetForm}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* CEP */}
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CEP <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.cep}
                  onChange={(e) => setFormData({ ...formData, cep: e.target.value })}
                  placeholder="00000-000"
                  maxLength="9"
                  className="w-full p-3 border border-gray-300 rounded-lg"
                  required
                />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={handleBuscarCep}
                  disabled={buscandoCep}
                  className="px-4 py-3 bg-primary text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {buscandoCep ? 'Buscando...' : 'Buscar CEP'}
                </button>
              </div>
            </div>

            {/* Rua */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Rua <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.rua}
                onChange={(e) => setFormData({ ...formData, rua: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg"
                required
              />
            </div>

            {/* Número e Complemento */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Número <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.numero}
                  onChange={(e) => setFormData({ ...formData, numero: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Complemento
                </label>
                <input
                  type="text"
                  value={formData.complemento}
                  onChange={(e) => setFormData({ ...formData, complemento: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-lg"
                />
              </div>
            </div>

            {/* Cidade e Estado */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cidade <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.cidade}
                  onChange={(e) => setFormData({ ...formData, cidade: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estado <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.estado}
                  onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                  maxLength="2"
                  placeholder="SP"
                  className="w-full p-3 border border-gray-300 rounded-lg uppercase"
                  required
                />
              </div>
            </div>

            {/* Endereço padrão */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isDefault"
                checked={formData.isDefault}
                onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                className="w-4 h-4 text-primary"
              />
              <label htmlFor="isDefault" className="text-sm text-gray-700">
                Definir como endereço padrão
              </label>
            </div>

            {/* Botões */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loading ? 'Salvando...' : editingId ? 'Atualizar' : 'Cadastrar'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg font-semibold hover:opacity-90 transition-opacity"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de endereços */}
      {enderecos.length === 0 && !showForm ? (
        <div className="bg-white p-8 rounded-2xl shadow-sm text-center">
          <p className="text-gray-500 mb-4">Você ainda não tem endereços cadastrados</p>
          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-3 bg-primary text-white rounded-lg hover:opacity-90 transition-opacity"
          >
            Cadastrar Primeiro Endereço
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {enderecos.map(endereco => (
            <div
              key={endereco.id}
              className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">
                    {endereco.rua}, {endereco.numero}
                    {endereco.complemento && ` - ${endereco.complemento}`}
                  </p>
                  <p className="text-sm text-gray-600">
                    {endereco.cidade} - {endereco.estado}
                  </p>
                  <p className="text-sm text-gray-500">CEP: {endereco.cep}</p>
                </div>
                
                {/* Estrela para marcar como padrão */}
                <button
                  onClick={() => handleSetDefault(endereco.id)}
                  className="ml-4 flex-shrink-0 transition-transform hover:scale-110"
                  title={endereco.isDefault ? "Endereço padrão" : "Definir como padrão"}
                >
                  {endereco.isDefault ? (
                    <svg className="w-8 h-8 text-yellow-400 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  ) : (
                    <svg className="w-8 h-8 text-gray-300 hover:text-yellow-400 transition-colors" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  )}
                </button>
              </div>

              <div className="flex gap-2 pt-3 border-t">
                <button
                  onClick={() => handleEdit(endereco)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 text-sm rounded-lg hover:opacity-90 transition-opacity"
                >
                  Editar
                </button>
                <button
                  onClick={() => confirmDelete(endereco)}
                  className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:opacity-90 transition-opacity"
                >
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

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

      {/* Modal de Confirmação de Exclusão */}
      {deleteModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                Excluir Endereço
              </h3>
              <p className="text-gray-600 mb-4">
                Tem certeza que deseja excluir este endereço?
              </p>
              {deleteModal.endereco && (
                <div className="bg-gray-50 p-4 rounded-lg text-left mb-4">
                  <p className="font-medium text-gray-800">
                    {deleteModal.endereco.rua}, {deleteModal.endereco.numero}
                  </p>
                  <p className="text-sm text-gray-600">
                    {deleteModal.endereco.cidade} - {deleteModal.endereco.estado}
                  </p>
                  <p className="text-sm text-gray-500">CEP: {deleteModal.endereco.cep}</p>
                </div>
              )}
              <p className="text-sm text-red-600">
                Esta ação não pode ser desfeita.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setDeleteModal({ show: false, id: null, endereco: null })}
                className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDelete(deleteModal.id)}
                className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
