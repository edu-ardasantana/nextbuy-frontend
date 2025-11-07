# NextBuy Frontend

Interface de e-commerce desenvolvida com React e Vite.

## Tecnologias

- React 18
- Vite
- React Router DOM
- Axios
- TailwindCSS

## Pré-requisitos

- Node.js (versão 18 ou superior)
- npm ou yarn
- NextBuy API rodando 

## Instalação

1. Clone o repositório e navegue até a pasta do frontend:

```bash
cd nextbuy-frontend
```

2. Instale as dependências:

```bash
npm install
```

3. Configure a URL da API:

Crie um arquivo `.env` na raiz do projeto com:

```
VITE_API_BASE=http://localhost:3000
```

## Executando o projeto

```bash
npm run dev
```

O aplicativo estará disponível em `http://localhost:5173`

## Funcionalidades

### Autenticação
- Login e cadastro de clientes
- Proteção de rotas privadas
- Gerenciamento de sessão com JWT

### Produtos
- Listagem de produtos por categoria
- Busca de produtos
- Visualização de detalhes
- Adicionar a sacola

### Sacola
- Adicionar/remover produtos
- Atualizar quantidades
- Cálculo automático de totais
- Persistência em localStorage

### Checkout
- Seleção de endereço de entrega
- Escolha de método de pagamento
- Finalização de pedido
- Modal de confirmação

### Pedidos
- Histórico de pedidos
- Detalhes de cada pedido
- Status do pedido (Aguardando Pagamento, Concluído, Cancelado)

### Endereços
- Cadastro de endereços
- Busca automática por CEP (ViaCEP)
- Definir endereço padrão
- Edição e exclusão
