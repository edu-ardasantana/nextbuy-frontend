import axios from 'axios'
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000'
const api = axios.create({ baseURL: API_BASE })

let unauthorizedCallback = null

export function setUnauthorizedCallback(callback) {
  unauthorizedCallback = callback
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      delete api.defaults.headers.common['Authorization']
      
      if (unauthorizedCallback) {
        unauthorizedCallback()
      }
    }
    return Promise.reject(error)
  }
)

export function idOf(obj){ return obj && (obj.id ?? obj._id) }

export function normalizeProduct(p){
  if(!p) return p
  return {
    ...p,
    id: idOf(p),
    nome: p.nome ?? p.name,
    descricao: p.descricao ?? p.description,
    preco: p.preco ?? p.price ?? Number(p.preco) ?? 0,
    estoque: p.estoque ?? p.stock ?? 0,
    imagem: p.imagem ?? p.image ?? ''
  }
}

export function unwrapData(resp){
  if(Array.isArray(resp)) return resp
  if(resp && Array.isArray(resp.data)) return resp.data
  return resp && resp.items ? resp.items : []
}

export function setAuthToken(token){
  if(token) {
    api.defaults.headers.common['Authorization'] = 'Bearer ' + token
  } else {
    delete api.defaults.headers.common['Authorization']
  }
}
export default api
