import React, { useEffect, useState } from 'react'
import api from '../services/api'

export default function Admin(){

  const [categories,setCategories]=useState([])
  const [products,setProducts]=useState([])
  const [catName,setCatName]=useState('')
  const [catDesc,setCatDesc]=useState('')
  const [prod,setProd]=useState({nome:'',descricao:'',preco:'',estoque:0,imagem:'',categoriaId:''})
  const [toast,setToast]=useState({show:false,message:'',type:''})
  const [filterCategoriaId, setFilterCategoriaId] = useState('')

  const showToast = (message, type = 'success') => {
    setToast({show:true,message,type})
    setTimeout(() => setToast({show:false,message:'',type:''}), 3000)
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if(file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const img = new Image()
        img.onload = () => {
          const canvas = document.createElement('canvas')
          const ctx = canvas.getContext('2d')
          
          let width = img.width
          let height = img.height
          const maxSize = 800
          
          if(width > height && width > maxSize) {
            height = (height * maxSize) / width
            width = maxSize
          } else if(height > maxSize) {
            width = (width * maxSize) / height
            height = maxSize
          }
          
          canvas.width = width
          canvas.height = height
          ctx.drawImage(img, 0, 0, width, height)
          
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7)
          setProd({...prod, imagem: compressedBase64})
        }
        img.src = reader.result
      }
      reader.readAsDataURL(file)
    }
  }

  useEffect(()=>{ 
    api.get('/categorias').then(r=>{ const data = r.data && Array.isArray(r.data) ? r.data : (r.data && r.data.data) ? r.data.data : r.data; setCategories(data || []) }).catch(()=>[]) 
    api.get('/produtos').then(r=>setProducts(r.data || r.data.data || [])).catch(()=>[]) 
  },[])

  async function addCat(){ 
    try {
      await api.post('/categorias',{ nome:catName, descricao:catDesc })
      showToast('Categoria criada com sucesso!')
      setCatName('')
      setCatDesc('')
      
      const res = await api.get('/categorias')
      const data = res.data && Array.isArray(res.data) ? res.data : (res.data && res.data.data) ? res.data.data : res.data
      setCategories(data || [])
    } catch(error) {
      showToast('Erro ao criar categoria', 'error')
    }
  }
  
  async function addProd(){ 
    try {
      if(!prod.nome || !prod.descricao || !prod.preco || !prod.categoriaId) {
        showToast('Por favor, preencha todos os campos obrigatórios', 'error')
        return
      }

      const preco = parseFloat(prod.preco)
      const estoque = parseInt(prod.estoque) || 0

      if(isNaN(preco) || preco < 0) {
        showToast('Preço inválido', 'error')
        return
      }

      const produtoData = {
        nome: prod.nome,
        descricao: prod.descricao,
        preco: preco,
        estoque: estoque,
        categoriaId: prod.categoriaId
      }

      if(prod.imagem) {
        produtoData.imagem = prod.imagem
      }
      
      const response = await api.post('/produtos', produtoData)
      
      showToast('Produto criado com sucesso!')
      setProd({nome:'',descricao:'',preco:'',estoque:0,imagem:'',categoriaId:''})
      
      const res = await api.get('/produtos')
      setProducts(res.data || res.data.data || [])
    } catch(error) {
      showToast(error.response?.data?.message || error.message || 'Erro ao criar produto', 'error')
    }
  }

  async function updateStock(id, stock){ 
    try {
      await api.put('/produtos/'+id,{ estoque: stock })
      showToast('Estoque atualizado com sucesso!')
      
      const res = await api.get('/produtos')
      setProducts(res.data || res.data.data || [])
    } catch(error) {
      showToast('Erro ao atualizar estoque', 'error')
    }
  }

  return (
    <div className="space-y-4 max-w-4xl mx-auto">

      {toast.show && (
        <div className={`fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg text-white font-medium z-50 animate-slide-in ${
          toast.type === 'error' ? 'bg-red-500' : 'bg-green-500'
        }`}>
          {toast.message}
        </div>
      )}

      <h1 className="text-3xl font-semibold">Admin</h1>

      <h2 className="text-2xl font-semibold text-center text-primary">Criar Categoria</h2>

      <section className="bg-white p-4 rounded shadow">

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nome</label>
              <input value={catName} onChange={e=>setCatName(e.target.value)} className="w-full p-2 border rounded"/>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Descrição</label>
              <input value={catDesc} onChange={e=>setCatDesc(e.target.value)} className="w-full p-2 border rounded"/>
            </div>
          </div>
          <button onClick={addCat} className="px-6 py-1 bg-primary text-white rounded hover:opacity-90">Criar</button>
        </div>

      </section>

      <h2 className="text-2xl font-semibold text-center text-primary">Criar Produto</h2>

      <section className="bg-white p-4 rounded shadow">

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nome</label>
              <input value={prod.nome} onChange={e=>setProd({...prod,nome:e.target.value})} className="w-full p-2 border rounded"/>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Descrição</label>
              <input value={prod.descricao} onChange={e=>setProd({...prod,descricao:e.target.value})} className="w-full p-2 border rounded"/>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Preço</label>
              <input type="number" step="0.01" value={prod.preco} onChange={e=>setProd({...prod,preco:e.target.value})} className="w-full p-2 border rounded"/>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Estoque</label>
              <input type="number" value={prod.estoque} onChange={e=>setProd({...prod,estoque:parseInt(e.target.value||0)})} className="w-full p-2 border rounded"/>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Categoria</label>
              <select value={prod.categoriaId} onChange={e=>setProd({...prod,categoriaId:e.target.value})} className="w-full p-2 border rounded">
                <option value="">Selecione categoria</option>
                {categories.map(c=> <option key={c.id ?? c._id} value={c.id ?? c._id}>{c.nome ?? c.name}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Imagem do Produto</label>
            <input 
              type="file" 
              accept="image/*"
              onChange={handleImageChange}
              className="p-2 border rounded text-sm max-w-md"
            />
            {prod.imagem && (
              <div className="mt-2">
                <img src={prod.imagem} alt="Preview" className="w-20 h-20 object-cover rounded border"/>
              </div>
            )}
          </div>

          <button onClick={addProd} className="px-6 py-1 bg-primary text-white rounded hover:opacity-90">Criar Produto</button>
        </div>

      </section>

      <h2 className="text-2xl font-semibold text-center text-primary">Atualizar quantidade de itens no estoque</h2>

      <section className="bg-white p-4 rounded shadow">

        {/* Filtro por Categoria */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Filtrar por Categoria</label>
          <select 
            value={filterCategoriaId} 
            onChange={e => setFilterCategoriaId(e.target.value)} 
            className="w-full max-w-xs p-2 border rounded"
          >
            <option value="">Todas as Categorias</option>
            {categories.map(c => (
              <option key={c.id ?? c._id} value={c.id ?? c._id}>
                {c.nome ?? c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          {products
            .filter(p => !filterCategoriaId || p.categoriaId === filterCategoriaId || p.categoria?.id === filterCategoriaId)
            .map(p=>(
            <div key={p.id ?? p._id} className="flex items-center justify-between p-2 border rounded">

              <div className="flex-1">
                <div className="font-semibold">{p.nome}</div>
                <div className="text-sm text-gray-500">
                  Categoria: {p.categoria?.nome || 'Sem categoria'} | Estoque: {p.estoque}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input defaultValue={p.estoque} type="number" id={'s'+(p.id ?? p._id)} className="p-1 border rounded w-20"/>
                <button onClick={()=>{ const v = parseInt(document.getElementById('s'+(p.id ?? p._id)).value||0); updateStock(p.id ?? p._id, v) }} className="px-2 py-1 bg-primary text-white rounded hover:opacity-90">Atualizar</button>
              </div>

            </div>
          ))}
        </div>

      </section>
    </div>
  )
}
