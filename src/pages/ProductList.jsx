import React, { useEffect, useState } from 'react'
import api, { normalizeProduct, unwrapData } from '../services/api'
import { useParams, useSearchParams } from 'react-router-dom'
import { useCart } from '../contexts/CartContext'

export default function ProductList(){
  const params = useParams()
  const categoriaId = params.id
  const [searchParams, setSearchParams] = useSearchParams()
  const [products,setProducts]=useState([])
  const [searchTerm, setSearchTerm] = useState(searchParams.get('nome') || '')
  const [categoria, setCategoria] = useState(null)
  const [toast, setToast] = useState(null)
  const [quantities, setQuantities] = useState({})
  const { addItem } = useCart()

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  useEffect(() => {
    if(categoriaId) {
      api.get(`/categorias/${categoriaId}`)
        .then(r => {
          setCategoria(r.data)
        })
        .catch(err => {
          setCategoria(null)
        })
    } else {
      setCategoria(null)
    }
  }, [categoriaId])

  useEffect(()=>{
    const q = {}
    if(categoriaId) q.categoria = categoriaId
    if(searchParams.get('nome')) q.nome = searchParams.get('nome')
    const query = new URLSearchParams(q).toString()
    const url = '/produtos' + (query ? ('?' + query) : '')
    api.get(url).then(r=> {
      const produtosOrdenados = unwrapData(r.data)
        .map(normalizeProduct)
        .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
      setProducts(produtosOrdenados)
    }).catch(()=>setProducts([]))
  },[categoriaId, searchParams])

  useEffect(() => {
    const timer = setTimeout(() => {
      if(searchTerm) {
        setSearchParams({ nome: searchTerm })
      } else {
        setSearchParams({})
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [searchTerm, setSearchParams])

  const handleClear = () => {
    setSearchTerm('')
    setSearchParams({})
  }

  const handleAddToCart = async (product) => {
    try {
      const quantidade = quantities[product.id] || 1
      await addItem(product, quantidade)
      showToast(`${quantidade} ${quantidade === 1 ? 'item adicionado' : 'itens adicionados'} à sacola!`, 'success')
      
      setQuantities(prev => ({ ...prev, [product.id]: 1 }))
    } catch (error) {
      showToast(error.message || 'Erro ao adicionar produto', 'error')
    }
  }

  const updateQuantity = (productId, delta) => {
    setQuantities(prev => {
      const current = prev[productId] || 1
      const newValue = Math.max(1, current + delta)
      const product = products.find(p => p.id === productId)
      if (product && newValue > product.estoque) {
        return prev
      }
      return { ...prev, [productId]: newValue }
    })
  }

  const getQuantity = (productId) => {
    return quantities[productId] || 1
  }

  return (
    <div>
      {toast && (
        <div className={`fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg text-white animate-slide-in z-50 ${
          toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        }`}>
          {toast.message}
        </div>
      )}
      
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-primary">
          {categoria?.nome || 'Produtos'}
        </h2>
        {categoria?.descricao && (
          <p className="text-sm text-gray-600 mt-1">{categoria.descricao}</p>
        )}
      </div>
      <div className="mb-4">
        <div className="flex gap-2">
          <input 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Pesquisar produto" 
            className="max-w-md p-2 border rounded" 
          />
          {searchTerm && (
            <button 
              onClick={handleClear}
              className="px-4 py-2 bg-gray-500 text-white rounded hover:opacity-90"
            >
              Limpar
            </button>
          )}
        </div>
      </div>
      {products.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg">Nenhum produto encontrado</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map(p=>(
          <div key={p.id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <div className="relative w-full" style={{paddingBottom: '75%'}}>
              {p.imagem ? (
                <img 
                  src={p.imagem} 
                  alt={p.nome} 
                  className="absolute top-0 left-0 w-full h-full object-cover"
                />
              ) : (
                <div className="absolute top-0 left-0 w-full h-full bg-gray-100 flex items-center justify-center text-gray-400 text-sm">
                  Sem imagem
                </div>
              )}
            </div>
            
            <div className="p-3 flex flex-col gap-1.5">
              <h3 className="font-semibold text-base text-gray-800">{p.nome}</h3>
              
              <div className="flex items-center justify-between mt-1">
                <span className="text-xl font-bold text-primary">R$ {Number(p.preco).toFixed(2)}</span>
              </div>
              
              {(p.estoque - (p.estoqueReservado || 0)) === 0 ? (
                <div className="mt-2 py-8 text-center">
                  <p className="text-gray-500 font-medium">Produto indisponível</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => updateQuantity(p.id, -1)}
                      disabled={getQuantity(p.id) <= 1}
                      className="w-8 h-8 flex items-center justify-center bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                    >
                      -
                    </button>
                    <span className="flex-1 text-center font-medium">{getQuantity(p.id)}</span>
                    <button
                      onClick={() => updateQuantity(p.id, 1)}
                      disabled={getQuantity(p.id) >= (p.estoque - (p.estoqueReservado || 0))}
                      className="w-8 h-8 flex items-center justify-center bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                    >
                      +
                    </button>
                  </div>
                  
                  <button 
                    onClick={()=>handleAddToCart(p)} 
                    className="w-full mt-2 px-3 py-2 bg-primary text-white text-sm rounded-lg hover:opacity-90 transition-opacity font-medium disabled:opacity-50 disabled:cursor-not-allowed" 
                    disabled={!p.ativo || (p.estoque - (p.estoqueReservado || 0)) === 0}
                  >
                    Adicionar à sacola
                  </button>
                </>
              )}
            </div>
          </div>
          ))}
        </div>
      )}
    </div>
  )
}
