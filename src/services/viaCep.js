// Serviço para consultar endereços via API ViaCEP

export async function buscarCep(cep) {
  // Remove caracteres não numéricos
  const cepLimpo = cep.replace(/\D/g, '')
  
  if (cepLimpo.length !== 8) {
    throw new Error('CEP inválido')
  }

  try {
    const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`)
    const data = await response.json()

    if (data.erro) {
      throw new Error('CEP não encontrado')
    }

    return {
      cep: data.cep,
      rua: data.logradouro,
      bairro: data.bairro,
      cidade: data.localidade,
      estado: data.uf,
      complemento: data.complemento
    }
  } catch (error) {
    throw new Error('Erro ao buscar CEP. Verifique sua conexão.')
  }
}

// Formata CEP para exibição (00000-000)
export function formatarCep(cep) {
  const cepLimpo = cep.replace(/\D/g, '')
  return cepLimpo.replace(/(\d{5})(\d{3})/, '$1-$2')
}
