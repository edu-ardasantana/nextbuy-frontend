import React, { useEffect, useState } from 'react'
import { useCart } from '../contexts/CartContext'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

export default function Checkout(){
  const { items, clearCart, total } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)
  const [metodoPagamento, setMetodoPagamento] = useState('PIX')
  const [enderecos, setEnderecos] = useState([])
  const [enderecoSelecionado, setEnderecoSelecionado] = useState(null)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [pedidoFinalizado, setPedidoFinalizado] = useState(null)
  const [pedidoProcessado, setPedidoProcessado] = useState(false)

  useEffect(() => {
    if(pedidoProcessado) return
    
    if(!items || items.length === 0) {
      navigate('/cart')
      return
    }
    loadEnderecos()
  }, [items, pedidoProcessado])

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  async function loadEnderecos() {
    try {
      const res = await api.get('/enderecos')
      const meusEnderecos = res.data.filter(end => end.cliente?.id === user?.id)
      setEnderecos(meusEnderecos)
      
      const endPadrao = meusEnderecos.find(e => e.isDefault)
      if(endPadrao) {
        setEnderecoSelecionado(endPadrao.id)
      }
    } catch (e) {
    }
  }

  async function finalizarPedido(){
    if(!enderecoSelecionado) {
      showToast('Selecione um endereço de entrega', 'error')
      return
    }

    if(!metodoPagamento) {
      showToast('Selecione um método de pagamento', 'error')
      return
    }
    
    setLoading(true)
    try{
      const pedidoRes = await api.post('/pedidos', { 
        clienteId: user.id
      })
      const pedidoId = pedidoRes.data.id
      
      for(const item of items) {
        await api.post(`/pedidos/${pedidoId}/itens`, {
          produtoId: item.produto.id,
          quantidade: item.quantidade
        })
      }
      
      const pagamentoRes = await api.post('/pagamentos', {
        pedidoId: pedidoId,
        metodoPagamento: metodoPagamento
      })
      
      await api.post(`/pagamentos/${pagamentoRes.data.id}/pagar`)
      
      const pedidoCompleto = await api.get(`/pedidos/${pedidoId}`)
      
      setPedidoFinalizado({
        ...pedidoCompleto.data,
        metodoPagamento
      })
      
      setShowSuccessModal(true)
      setPedidoProcessado(true)
      
      clearCart()
      
    }catch(e){
      const errorMsg = e.response?.data?.message || 'Erro ao finalizar pedido.'
      showToast(errorMsg, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {showSuccessModal && pedidoFinalizado && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 text-white rounded-t-2xl">
              <div className="flex items-center justify-center mb-2">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                  <span className="text-4xl text-green-500">✓</span>
                </div>
              </div>
              <h2 className="text-2xl font-bold text-center">Pedido Realizado com Sucesso!</h2>
              <p className="text-center text-green-50 mt-2">Seu pedido foi confirmado e está sendo processado</p>
            </div>

            {/* Body */}
            <div className="p-6">
              {/* Info do Pedido */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Número do Pedido</p>
                    <p className="font-semibold text-gray-800">#{pedidoFinalizado.id.slice(0, 8)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Método de Pagamento</p>
                    <p className="font-semibold text-gray-800">
                      {pedidoFinalizado.metodoPagamento === 'PIX' && '💳 PIX'}
                      {pedidoFinalizado.metodoPagamento === 'CARTAO_CREDITO' && '💳 Cartão de Crédito'}
                      {pedidoFinalizado.metodoPagamento === 'CARTAO_DEBITO' && '💳 Cartão de Débito'}
                      {pedidoFinalizado.metodoPagamento === 'DINHEIRO' && '💵 Dinheiro'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <span>📦</span> Itens do Pedido
                </h3>
                <div className="space-y-3">
                  {pedidoFinalizado.itens?.map((item, index) => (
                    <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{item.produto?.nome}</p>
                        <p className="text-sm text-gray-500">
                          {item.quantidade}x R$ {Number(item.precoUnitario).toFixed(2)}
                        </p>
                      </div>
                      <p className="font-semibold text-gray-800">
                        R$ {Number(item.subtotal).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-primary bg-opacity-10 rounded-lg p-4 mb-6">
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-700">Subtotal:</span>
                    <span className="font-medium">R$ {Number(pedidoFinalizado.subtotal || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-700">Frete:</span>
                    <span className="font-medium text-blue-600">
                      {Number(pedidoFinalizado.frete || 0) === 0 ? 'GRÁTIS' : `R$ ${Number(pedidoFinalizado.frete || 0).toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-gray-300">
                    <span className="text-lg font-semibold text-gray-800">Valor Total:</span>
                    <span className="text-2xl font-bold text-primary">
                      R$ {Number(pedidoFinalizado.total).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setShowSuccessModal(false)
                  navigate('/orders')
                }}
                className="w-full py-3 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition-opacity"
              >
                Ver Meus Pedidos
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-2xl shadow-sm max-w-4xl mx-auto">
        {toast && (
          <div className={`fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg text-white animate-slide-in z-50 ${
            toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
          }`}>
            {toast.message}
          </div>
        )}

        <div className="mb-6">
          <button
            onClick={() => navigate('/cart')}
            className="text-primary hover:underline mb-2 flex items-center gap-2"
          >
            ← Voltar para a sacola
          </button>
          <h2 className="text-2xl font-semibold text-primary">Finalizar Pedido</h2>
          <p className="text-sm text-gray-500 mt-1">Revise seu pedido e complete o pagamento</p>
        </div>

        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-800 mb-3">Resumo do Pedido</h3>
          <div className="space-y-2">
            {items.map(item => (
              <div key={item.id} className="flex justify-between items-center text-sm">
                <div className="flex-1">
                  <p className="font-medium">{item.produto?.nome}</p>
                  <p className="text-gray-500">
                    {item.quantidade}x R$ {Number(item.precoUnitario).toFixed(2)}
                  </p>
                </div>
                <p className="font-semibold">R$ {Number(item.subtotal).toFixed(2)}</p>
              </div>
            ))}
          </div>
          <div className="border-t mt-3 pt-3 space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Subtotal:</span>
              <span className="font-medium">R$ {Number(total).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Frete:</span>
              <span className="font-medium text-blue-600">Calculado após finalizar</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t">
              <span className="font-semibold text-gray-800">Total:</span>
              <span className="text-xl font-bold text-primary">A calcular</span>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-semibold text-gray-800">Endereço de Entrega</h3>
            <button
              onClick={() => navigate('/enderecos')}
              className="text-sm text-primary hover:underline"
            >
              + Gerenciar Endereços
            </button>
          </div>

          {enderecos.length === 0 ? (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
              <p className="text-yellow-700 font-medium">⚠️ Você ainda não tem endereços cadastrados</p>
              <button
                onClick={() => navigate('/enderecos')}
                className="mt-3 px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90 transition-opacity"
              >
                Cadastrar Endereço
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {enderecos.map(endereco => (
                <div
                  key={endereco.id}
                  onClick={() => setEnderecoSelecionado(endereco.id)}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                    enderecoSelecionado === endereco.id
                      ? 'border-primary bg-primary bg-opacity-5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      checked={enderecoSelecionado === endereco.id}
                      onChange={() => setEnderecoSelecionado(endereco.id)}
                      className="mt-1"
                    />
                    <div>
                      {endereco.isDefault && (
                        <span className="inline-block px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded mb-1">
                          Padrão
                        </span>
                      )}
                      <p className="font-medium text-gray-800">
                        {endereco.rua}, {endereco.numero}
                        {endereco.complemento && ` - ${endereco.complemento}`}
                      </p>
                      {endereco.bairro && (
                        <p className="text-sm text-gray-600">{endereco.bairro}</p>
                      )}
                      <p className="text-sm text-gray-600">
                        {endereco.cidade} - {endereco.estado}
                      </p>
                      <p className="text-sm text-gray-500">CEP: {endereco.cep}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mb-6">
          <label className="block text-lg font-semibold text-gray-800 mb-3">Método de Pagamento</label>
          <select 
            value={metodoPagamento}
            onChange={(e) => setMetodoPagamento(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg"
          >
            <option value="PIX">PIX</option>
            <option value="CARTAO_CREDITO">Cartão de Crédito</option>
            <option value="CARTAO_DEBITO">Cartão de Débito</option>
            <option value="DINHEIRO">Dinheiro</option>
          </select>
          <p className="text-sm text-gray-500 mt-2">
            O pagamento deverá ser realizado na entrega
          </p>
        </div>

        <button 
          onClick={finalizarPedido}
          disabled={loading || !enderecoSelecionado || !metodoPagamento}
          className="w-full px-6 py-4 bg-primary text-white rounded-lg font-semibold text-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Processando...' : '✓ Finalizar Pedido'}
        </button>
      </div>
    </>
  )
}
