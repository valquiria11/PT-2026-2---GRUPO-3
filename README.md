# Stock.io — Front-end

Interface web do Stock.io, uma plataforma para descobrir lojas e produtos, pesquisar o catálogo e consultar avaliações.

O front-end foi desenvolvido com Next.js, React e TypeScript. Ele se comunica com o [back-end](https://github.com/gabyrce/PT2026-2-Grupo3-back) para carregar dados, autenticar usuários e enviar alterações.

## Requisitos

- Node.js e npm
- Back-end do Stock.io configurado e em execução

## Como executar

Na raiz deste repositório, instale as dependências:

```bash
npm ci
```

Crie o arquivo local de configuração a partir do exemplo:

```bash
cp env.example .env.local
```

Por padrão, o arquivo aponta para o back-end local em `http://localhost:3001`. Se o back-end estiver em outro endereço, ajuste `BACKEND_URL` em `.env.local`.

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). A rota `/` redireciona para `/feed`.

Mantenha o back-end em execução em outro terminal. As instruções para configurá-lo e preparar o banco estão no README e no guia de preparação do banco do repositório do back-end.

## Principais telas

- `/feed` — catálogo e navegação por categorias, produtos e lojas
- `/login` e `/cadastro` — autenticação e criação de conta
- `/lojas` e `/lojas/[id]` — listagem e detalhes de lojas
- `/categoria/[id]` — produtos de uma categoria
- `/produto/[id]` — detalhes e avaliações de um produto
- `/perfil` e `/perfil/[id]` — perfil e conteúdo associado ao usuário

## Scripts disponíveis

```bash
npm run dev
npm run build
npm run start
npm run lint
```

- `npm run dev` inicia o servidor local de desenvolvimento.
- `npm run build` cria a versão de produção.
- `npm run start` inicia a versão já compilada.
- `npm run lint` verifica problemas de estilo e código.

## Imagens e dados

Os dados do catálogo, as contas e as avaliações são fornecidos pelo back-end. Para conferir as imagens e os dados de demonstração, siga as instruções no [repositório do back-end](https://github.com/gabyrce/PT2026-2-Grupo3-back).

Arquivos de configuração locais, como `.env.local`, não devem ser enviados ao GitHub.

## Tecnologias

- Next.js
- React
- TypeScript
- Tailwind CSS
