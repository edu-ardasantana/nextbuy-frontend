import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../contexts/CartContext'
import { useAuth } from '../contexts/AuthContext'
import api from '../services/api'
import logo from '../assets/logo.png'
import sacola from '../assets/sacola.png'
import perfil from '../assets/perfil.png'

export default function Navbar(){
  const navigate = useNavigate()
  const { items } = useCart()
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [categories, setCategories] = useState([])

  useEffect(() => {
    if(menuOpen) {
      api.get('/categorias')
        .then(r => {
          const data = r.data && Array.isArray(r.data) ? r.data : (r.data && r.data.data) ? r.data.data : r.data
          setCategories(data || [])
        })
        .catch(() => setCategories([]))
    }
  }, [menuOpen])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="bg-white shadow-sm">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {user?.role !== 'ADMIN' && (
            <button 
              onClick={() => setMenuOpen(!menuOpen)} 
              className="flex flex-col space-y-1 hover:opacity-70 transition-opacity"
              aria-label="Menu"
            >
              <span className="w-6 h-0.5 bg-primary block"></span>
              <span className="w-6 h-0.5 bg-primary block"></span>
              <span className="w-6 h-0.5 bg-primary block"></span>
            </button>
          )}

          <Link to={user?.role === 'ADMIN' ? '/admin' : '/'} className="flex items-center space-x-2">
            <div className="w-60 h-20">
              <img src={logo} alt="NextBuy logo" className="w-full h-full object-cover" />
            </div>
          </Link>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-gray-700 font-medium hidden md:block">
            Bem vinda(o), {user?.nome}!
          </span>
          
          {user?.role !== 'ADMIN' && (
            <button 
              aria-label="Shopping cart with {items.length} items" 
              onClick={()=>navigate('/cart')} 
              className="relative"
            >
              <img 
                src={sacola} 
                alt="Sacola de compras" 
                className="w-6 h-6"
                style={{ filter: 'invert(28%) sepia(18%) saturate(1844%) hue-rotate(353deg) brightness(93%) contrast(88%)' }}
              />
              {items.length > 0 && (
                <span className="absolute -top-2 -right-3 bg-red-500 text-white rounded-full text-xs px-1.5 py-0.5 min-w-[1.25rem] text-center">
                  {items.length}
                </span>
              )}
            </button>
          )}
          
          <div className="relative">
            <button 
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              aria-label="User profile"
              className="flex items-center space-x-2"
            >
              <img 
                src={perfil} 
                alt="Perfil do usuário" 
                className="w-6 h-6"
                style={{ filter: 'invert(28%) sepia(18%) saturate(1844%) hue-rotate(353deg) brightness(93%) contrast(88%)' }}
              />
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50">
                <div className="px-4 py-2 border-b">
                  <p className="text-sm font-medium text-gray-800">{user?.nome}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                  {user?.role === 'ADMIN' && (
                    <span className="inline-block mt-1 px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-medium rounded">
                      Admin
                    </span>
                  )}
                </div>
                
                {user?.role === 'ADMIN' ? (
                  <>
                    <Link
                      to="/admin"
                      onClick={() => setProfileMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Gerenciar categorias e produtos
                    </Link>
                    <Link
                      to="/clientes"
                      onClick={() => setProfileMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Gerenciar Clientes
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/profile"
                      onClick={() => setProfileMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Meu Perfil
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setProfileMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Meus Pedidos
                    </Link>
                    <Link
                      to="/enderecos"
                      onClick={() => setProfileMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Meus Endereços
                    </Link>
                  </>
                )}
                
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                >
                  Sair
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {menuOpen && user?.role !== 'ADMIN' && (
        <div className="bg-white border-t shadow-lg">
          <div className="container mx-auto px-4 py-4">
            <h3 className="text-lg font-semibold text-primary mb-3">Navegue por nossas categorias</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {categories.length > 0 ? (
                categories.map(cat => (
                  <Link
                    key={cat.id ?? cat._id}
                    to={`/produtos/categoria/${cat.id ?? cat._id}`}
                    onClick={() => setMenuOpen(false)}
                    className="text-gray-700 hover:text-primary py-2 px-3 rounded hover:bg-gray-50 transition-colors border border-gray-200"
                  >
                    <div className="font-medium">{cat.nome ?? cat.name}</div>
                    {cat.descricao && (
                      <div className="text-xs text-gray-500">{cat.descricao}</div>
                    )}
                  </Link>
                ))
              ) : (
                <p className="text-gray-500 text-sm col-span-full">Nenhuma categoria encontrada</p>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
