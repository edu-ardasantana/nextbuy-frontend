import React from 'react'
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import RegisterAdmin from './pages/RegisterAdmin'
import CategoryList from './pages/CategoryList'
import ProductList from './pages/ProductList'
import Profile from './pages/Profile'
import Admin from './pages/Admin'
import ClientesList from './pages/ClientesList'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Orders from './pages/Orders'
import OrderDetail from './pages/OrderDetail'
import AddressList from './pages/AddressList'
import Navbar from './components/Navbar'
import CartProvider from './contexts/CartContext'
import AuthProvider, { useAuth } from './contexts/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

function AppRoutes() {
  const location = useLocation()
  const { isAuthenticated, user } = useAuth()
  const hideNavbar = ['/login', '/register', '/register-admin'].includes(location.pathname)

  return (
    <div className="min-h-screen flex flex-col">
      {!hideNavbar && <Navbar />}
      <main className="flex-1 container mx-auto p-4">
        <Routes>
          <Route path="/login" element={
            isAuthenticated() ? <Navigate to={user?.role === 'ADMIN' ? '/admin' : '/'} replace /> : <Login/>
          } />
          <Route path="/register" element={
            isAuthenticated() ? <Navigate to={user?.role === 'ADMIN' ? '/admin' : '/'} replace /> : <Register/>
          } />
          <Route path="/register-admin" element={<RegisterAdmin/>} />
          
          <Route path="/" element={
            <ProtectedRoute>
              {user?.role === 'ADMIN' ? <Navigate to="/admin" replace /> : <Home/>}
            </ProtectedRoute>
          } />
          <Route path="/categories" element={
            <ProtectedRoute>
              <CategoryList/>
            </ProtectedRoute>
          } />
          <Route path="/produtos" element={
            <ProtectedRoute>
              <ProductList/>
            </ProtectedRoute>
          } />
          <Route path="/produtos/categoria/:id" element={
            <ProtectedRoute>
              <ProductList/>
            </ProtectedRoute>
          } />
          <Route path="/cart" element={
            <ProtectedRoute>
              <Cart/>
            </ProtectedRoute>
          } />
          <Route path="/checkout" element={
            <ProtectedRoute>
              <Checkout/>
            </ProtectedRoute>
          } />
          <Route path="/orders" element={
            <ProtectedRoute>
              <Orders/>
            </ProtectedRoute>
          } />
          <Route path="/pedido/:id" element={
            <ProtectedRoute>
              <OrderDetail/>
            </ProtectedRoute>
          } />
          <Route path="/enderecos" element={
            <ProtectedRoute>
              <AddressList/>
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile/>
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute>
              <Admin/>
            </ProtectedRoute>
          } />
          <Route path="/clientes" element={
            <ProtectedRoute>
              <ClientesList/>
            </ProtectedRoute>
          } />
        </Routes>
      </main>
    </div>
  )
}

export default function App(){
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppRoutes />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
