import React, { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import api from '../services/api'
import { useNavigate } from 'react-router-dom'

export default function Orders(){
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    loadOrders()
  }, [])

  async function loadOrders() {
    if(!user?.id) return
    
    setLoading(true)
    try {
      // Buscar todos os pedidos do cliente
      const query = new URLSearchParams({ 
        clienteId: user.id
      }).toString()
      
      const res = await api.get(`/pedidos?${query}`)
      
      // Filtrar apenas pedidos que possuem pagamento (foram para checkout)
      const pedidosComPagamento = []
      for(const pedido of res.data || []) {
        try {
          // Verificar se tem pagamento
          const pagamentosRes = await api.get(`/pagamentos?pedidoId=${pedido.id}`)
          if(pagamentosRes.data && pagamentosRes.data.length > 0) {
            pedidosComPagamento.push({
              ...pedido,
              pagamento: pagamentosRes.data[0]
            })
          }
        } catch(e) {
          // Erro ao buscar pagamento
        }
      }
      
      setOrders(pedidosComPagamento)
    } catch(e) {
      setOrders([])
    } finally {
      setLoading(false)
    }
  }

  function getStatusInfo(order) {
    // Verificar status do pagamento se existir
    const statusPagamento = order.pagamento?.status
    
    if(statusPagamento === 'PENDENTE') {
      return { label: 'Aguardando Pagamento', color: 'bg-yellow-100 text-yellow-700', icon: '⏳' }
    }
    
    const statusMap = {
      'PAGO': { label: 'Concluído', color: 'bg-green-100 text-green-700', icon: '✓' },
      'CANCELADO': { label: 'Cancelado', color: 'bg-red-100 text-red-700', icon: '✗' }
    }
    return statusMap[order.status] || { label: order.status, color: 'bg-gray-100 text-gray-700', icon: '?' }
  }

  function handleOrderClick(order) {
    // Ver detalhes do pedido
    navigate(`/pedido/${order.id}`)
  }

  async function cancelarPedido(orderId, e) {
    e.stopPropagation() // Evitar trigger do click do card
    
    if(!confirm('Deseja realmente cancelar este pedido?')) return
    
    try {
      await api.put(`/pedidos/${orderId}`, { status: 'CANCELADO' })
      showToast('Pedido cancelado com sucesso')
      loadOrders() // Recarregar lista
    } catch(error) {
      showToast('Erro ao cancelar pedido', 'error')
    }
  }

  const showToast = (message, type = 'success') => {
    // Implementar toast se ainda não existir
    alert(message)
  }

  if(loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">Carregando pedidos...</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-semibold mb-6 text-primary">Meus Pedidos</h2>

      {/* Lista de pedidos */}
      {orders.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl shadow-sm text-center">
          <p className="text-gray-500">Nenhum pedido encontrado</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => {
            const statusInfo = getStatusInfo(order)
            const isPendente = order.pagamento?.status === 'PENDENTE' || order.status === 'ABERTO'
            
            return (
              <div 
                key={order.id} 
                className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => handleOrderClick(order)}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-sm text-gray-500">
                      Pedido #{order.id.substring(0, 8)}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(order.createdAt).toLocaleString('pt-BR')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-lg text-sm font-medium ${statusInfo.color}`}>
                      {statusInfo.icon} {statusInfo.label}
                    </span>
                    {isPendente && (
                      <button
                        onClick={(e) => cancelarPedido(order.id, e)}
                        className="px-3 py-1 rounded-lg text-sm font-medium bg-red-100 text-red-700 hover:bg-red-200 transition-colors"
                      >
                        ✗ Cancelar
                      </button>
                    )}
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-600">
                        {order.itens?.length || 0} {order.itens?.length === 1 ? 'item' : 'itens'}
                      </p>
                      {isPendente && (
                        <p className="text-xs text-yellow-600 mt-1">
                          Clique para finalizar o pagamento
                        </p>
                      )}
                    </div>
                    <p className="text-xl font-bold text-primary">
                      R$ {Number(order.total || order.subtotal || 0).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
