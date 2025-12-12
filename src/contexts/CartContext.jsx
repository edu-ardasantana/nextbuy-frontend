import React, { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'

const CartContext = createContext()

export default function CartProvider({children}){
  const [items, setItems] = useState([])
  const { user } = useAuth()

  useEffect(() => {
    if(user?.id) {
      const savedItems = localStorage.getItem(`nextbuy_cart_${user.id}`)
      if(savedItems) {
        try {
          const itemsData = JSON.parse(savedItems)
          setItems(itemsData)
        } catch(e) {
        }
      }
    } else if(user === null) {
      setItems([])
    }
  }, [user?.id])

  useEffect(() => {
    if(user?.id && items.length > 0) {
      localStorage.setItem(`nextbuy_cart_${user.id}`, JSON.stringify(items))
    } else if(user?.id && items.length === 0) {
      localStorage.removeItem(`nextbuy_cart_${user.id}`)
    }
  }, [items, user?.id])

  function clearCart(){
    console.log('Limpando carrinho')
    setItems([])
    if(user?.id) {
      localStorage.removeItem(`nextbuy_cart_${user.id}`)
    }
  }

  async function addItem(produto, quantidade = 1){
    if(!user?.id) {
      throw new Error('Você precisa estar logado para adicionar itens ao carrinho')
    }

    if(produto.estoque != null && produto.estoque < quantidade){ 
      throw new Error('Estoque insuficiente')
    }

    const existingItemIndex = items.findIndex(item => item.produto.id === produto.id)
    
    if(existingItemIndex >= 0) {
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
      const newItem = {
        id: Date.now().toString(),
        produto: produto,
        quantidade: quantidade,
        precoUnitario: produto.preco,
        subtotal: (produto.preco * quantidade).toFixed(2)
      }
      
      setItems([...items, newItem])
    }
  }

  function updateItemQuantity(itemId, quantidade){
    if(quantidade <= 0) {
      removeItem(itemId)
      return
    }

    const newItems = items.map(item => {
      if(item.id === itemId) {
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

  function removeItem(itemId){
    const newItems = items.filter(item => item.id !== itemId)
    setItems(newItems)
  }

  const subtotal = items.reduce((acc, item) => acc + parseFloat(item.subtotal), 0)
  const total = subtotal
  const quantidadeTotal = items.reduce((acc, item) => acc + item.quantidade, 0)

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
