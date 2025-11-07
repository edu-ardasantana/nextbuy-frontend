import React, { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'

const CartContext = createContext()

export default function CartProvider({children}){
  // Carrinho LOCAL - não cria pedido no backend até ir para checkout
  const [items, setItems] = useState([])
  const { user } = useAuth()

  // Carregar carrinho do localStorage ao iniciar
  useEffect(() => {
    if(user?.id) {
      const savedItems = localStorage.getItem(`nextbuy_cart_${user.id}`)
      if(savedItems) {
        try {
          const itemsData = JSON.parse(savedItems)
          setItems(itemsData)
        } catch(e) {
          // Erro ao carregar carrinho
        }
      }
    } else if(user === null) {
      setItems([])
    }
  }, [user?.id])

  // Salvar carrinho no localStorage sempre que mudar
  useEffect(() => {
    if(user?.id && items.length > 0) {
      localStorage.setItem(`nextbuy_cart_${user.id}`, JSON.stringify(items))
    } else if(user?.id && items.length === 0) {
      localStorage.removeItem(`nextbuy_cart_${user.id}`)
    }
  }, [items, user?.id])

  // Função para limpar carrinho
  function clearCart(){
    console.log('🧹 Limpando carrinho')
    setItems([])
    if(user?.id) {
      localStorage.removeItem(`nextbuy_cart_${user.id}`)
    }
  }

  // Adicionar item ao carrinho LOCAL (não cria pedido ainda)
  async function addItem(produto, quantidade = 1){
    if(!user?.id) {
      throw new Error('Você precisa estar logado para adicionar itens ao carrinho')
    }

    // Verificar estoque
    if(produto.estoque != null && produto.estoque < quantidade){ 
      throw new Error('Estoque insuficiente')
    }

    // Verificar se o produto já está no carrinho
    const existingItemIndex = items.findIndex(item => item.produto.id === produto.id)
    
    if(existingItemIndex >= 0) {
      // Produto já existe, atualizar quantidade
      const newItems = [...items]
      const newQuantity = newItems[existingItemIndex].quantidade + quantidade
      
      if(produto.estoque != null && produto.estoque < newQuantity) {
        throw new Error('Estoque insuficiente')
      }
      
      newItems[existingItemIndex] = {
        ...newItems[existingItemIndex],
        quantidade: newQuantity,
        subtotal: (produto.preco * newQuantity).toFixed(2)
      }
      
      setItems(newItems)
    } else {
      // Produto novo, adicionar ao carrinho
      const newItem = {
        id: Date.now().toString(), // ID temporário
        produto: produto,
        quantidade: quantidade,
        precoUnitario: produto.preco,
        subtotal: (produto.preco * quantidade).toFixed(2)
      }
      
      setItems([...items, newItem])
    }
  }

  // Atualizar quantidade de um item
  function updateItemQuantity(itemId, quantidade){
    if(quantidade <= 0) {
      removeItem(itemId)
      return
    }

    const newItems = items.map(item => {
      if(item.id === itemId) {
        // Verificar estoque
        if(item.produto.estoque != null && item.produto.estoque < quantidade) {
          throw new Error('Estoque insuficiente')
        }
        
        return {
          ...item,
          quantidade: quantidade,
          subtotal: (item.precoUnitario * quantidade).toFixed(2)
        }
      }
      return item
    })
    
    setItems(newItems)
  }

  // Remover item do carrinho
  function removeItem(itemId){
    const newItems = items.filter(item => item.id !== itemId)
    setItems(newItems)
  }

  // Calcular totais
  const subtotal = items.reduce((acc, item) => acc + parseFloat(item.subtotal), 0)
  const total = subtotal // Pode adicionar taxa de entrega depois
  const quantidadeTotal = items.reduce((acc, item) => acc + item.quantidade, 0)

  // Objeto order para compatibilidade com componentes existentes
  const order = items.length > 0 ? {
    subtotal: subtotal.toFixed(2),
    total: total.toFixed(2),
    quantidadeTotal: quantidadeTotal,
    itens: items
  } : null

  return (
    <CartContext.Provider value={{ 
      order, 
      items, 
      addItem, 
      removeItem, 
      updateItemQuantity, 
      clearCart,
      subtotal,
      total,
      quantidadeTotal
    }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
