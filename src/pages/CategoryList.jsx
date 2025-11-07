import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { Link } from 'react-router-dom'

export default function CategoryList(){
  const [cats,setCats]=useState([])
  useEffect(()=>{ api.get('/categorias').then(r=>{ const data = r.data && Array.isArray(r.data) ? r.data : (r.data && r.data.data) ? r.data.data : r.data; setCats(data || []) }).catch(()=>setCats([])) },[])
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Categorias</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cats.map(c=>(
          <Link key={c.id ?? c._id} to={'/produtos/categoria/'+(c.id ?? c._id)} className="bg-white p-4 rounded shadow">
            <h3 className="font-semibold">{c.nome ?? c.name}</h3>
            <p className="text-sm text-gray-500">{c.descricao}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
