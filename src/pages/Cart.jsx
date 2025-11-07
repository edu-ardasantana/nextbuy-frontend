import React, { useState } from 'react'
import { useCart } from '../contexts/CartContext'
import { useNavigate } from 'react-router-dom'

export default function Cart(){
  const { items, removeItem, updateItemQuantity, total, quantidadeTotal } = useCart()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  async function handleUpdateQuantity(itemId, newQuantity) {
    if (newQuantity < 1) return
    try {
      updateItemQuantity(itemId, newQuantity)
      showToast('Quantidade atualizada!', 'success')
    } catch (error) {
      showToast(error.message || 'Erro ao atualizar quantidade', 'error')
    }
  }

  async function handleRemoveItem(itemId) {
    try {
      removeItem(itemId)
      showToast('Item removido da sacola', 'success')
    } catch (error) {
      showToast('Erro ao remover item', 'error')
    }
  }

  function irParaPagamento() {
    if(items.length === 0) {
      showToast('Adicione produtos à sacola', 'error')
      return
    }
    // Não cria pedido aqui, apenas redireciona para checkout
    navigate('/checkout')
  }

  if(!items || items.length === 0) return (
    <div className="bg-white p-6 rounded-2xl shadow-sm">
      <p className="text-gray-500 text-center">Sua sacola está vazia.</p>
      <button
        onClick={() => navigate('/produtos')}
        className="mt-4 mx-auto block px-6 py-2 bg-primary text-white rounded-lg hover:opacity-90"
      >
        Ver Produtos
      </button>
    </div>
  )

  return (
    <>
      <div className="bg-white p-6 rounded-2xl shadow-sm max-w-4xl mx-auto">
        {/* Toast Notification */}
        {toast && (
          <div className={`fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg text-white animate-slide-in z-50 ${
            toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
          }`}>
            {toast.message}
          </div>
        )}

        {/* Cabeçalho */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold text-primary">Sacola de Compras</h2>
          <div className="text-sm text-gray-600">
            {quantidadeTotal} {quantidadeTotal === 1 ? 'item' : 'itens'}
          </div>
        </div>

        {/* Lista de itens */}
        <div className="space-y-4 mb-6">
          {items.map(i=>(
            <div key={i.id} className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg">
              <div className="flex-1">
                <div className="font-semibold text-lg">{i.produto?.nome}</div>
                <div className="text-sm text-gray-500">R$ {Number(i.precoUnitario).toFixed(2)}</div>
              </div>
              
              {/* Controle de quantidade */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleUpdateQuantity(i.id, i.quantidade - 1)}
                  disabled={i.quantidade <= 1 || loading}
                  className="w-8 h-8 flex items-center justify-center bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                >
                  -
                </button>
                <span className="w-12 text-center font-medium">{i.quantidade}</span>
                <button
                  onClick={() => handleUpdateQuantity(i.id, i.quantidade + 1)}
                  disabled={loading}
                  className="w-8 h-8 flex items-center justify-center bg-gray-200 text-gray-700 rounded hover:bg-gray-300 font-semibold disabled:opacity-50"
                >
                  +
                </button>
              </div>

              <div className="text-right">
                <div className="font-bold text-lg text-primary">R$ {Number(i.subtotal).toFixed(2)}</div>
              </div>

              <button
                onClick={() => handleRemoveItem(i.id)}
                disabled={loading}
                className="px-3 py-2 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                Remover
              </button>
            </div>
          ))}
        </div>

        {/* Total e Botão */}
        <div className="pt-4 border-t">
          <div className="flex justify-between items-center mb-6">
            <span className="text-xl font-semibold">Total:</span>
            <span className="text-2xl font-bold text-primary">R$ {Number(total).toFixed(2)}</span>
          </div>

          <button 
            onClick={irParaPagamento}
            disabled={loading || items.length === 0}
            className="w-full px-6 py-4 bg-primary text-white rounded-lg font-semibold text-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Ir para Pagamento →
          </button>
        </div>
      </div>
    </>
  )
}
