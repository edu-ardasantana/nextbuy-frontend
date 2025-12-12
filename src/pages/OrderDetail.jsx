import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'

export default function OrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [pedido, setPedido] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPedido()
  }, [id])

  async function loadPedido() {
    setLoading(true)
    try {
      const res = await api.get(`/pedidos/${id}`)
      setPedido(res.data)
    } catch (e) {
      // Erro ao carregar pedido
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">Carregando pedido...</p>
      </div>
    )
  }

  if (!pedido) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white p-8 rounded-2xl shadow-sm text-center">
          <p className="text-gray-500 mb-4">Pedido não encontrado</p>
          <button
            onClick={() => navigate('/orders')}
            className="px-6 py-2 bg-primary text-white rounded-lg hover:opacity-90 transition-opacity"
          >
            Voltar para Meus Pedidos
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/orders')}
          className="text-primary hover:underline mb-4 flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Voltar para Meus Pedidos
        </button>
        <h2 className="text-2xl font-semibold text-primary">Detalhes do Pedido</h2>
      </div>

      {/* Informações do Pedido */}
      <div className="bg-white p-6 rounded-2xl shadow-sm mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-500">Número do Pedido</p>
            <p className="font-semibold text-gray-800">#{pedido.id.substring(0, 8)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Data</p>
            <p className="font-semibold text-gray-800">
              {new Date(pedido.createdAt).toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Status</p>
            <span className="inline-block px-3 py-1 rounded-lg text-sm font-medium bg-green-100 text-green-700">
              Concluído
            </span>
          </div>
        </div>
      </div>

      {/* Itens do Pedido */}
      <div className="bg-white p-6 rounded-2xl shadow-sm mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Itens do Pedido</h3>
        <div className="space-y-4">
          {pedido.itens && pedido.itens.length > 0 ? (
            pedido.itens.map((item, index) => (
              <div key={index} className="flex justify-between items-start pb-4 border-b last:border-b-0 last:pb-0">
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">{item.produto?.nome || 'Produto'}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Quantidade: {item.quantidade} x R$ {Number(item.precoUnitario || 0).toFixed(2)}
                  </p>
                </div>
                <p className="font-semibold text-primary">
                  R$ {Number(item.subtotal || 0).toFixed(2)}
                </p>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">Nenhum item encontrado</p>
          )}
        </div>
      </div>

      {/* Total */}
      <div className="bg-white p-6 rounded-2xl shadow-sm">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Subtotal:</span>
            <span className="font-medium text-gray-800">
              R$ {Number(pedido.subtotal || 0).toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Frete:</span>
            <span className="font-medium text-blue-600">
              {Number(pedido.frete || 0) === 0 ? 'GRÁTIS' : `R$ ${Number(pedido.frete || 0).toFixed(2)}`}
            </span>
          </div>
          <div className="border-t pt-3 flex justify-between items-center">
            <span className="text-lg font-semibold text-gray-800">Valor Total</span>
            <span className="text-2xl font-bold text-primary">
              R$ {Number(pedido.total || pedido.subtotal || 0).toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
