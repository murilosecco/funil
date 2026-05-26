# Respire Proposta

Projeto React com Vite para geração de propostas comerciais da Respire Design.

## Comandos

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Integração Notion

Crie as variáveis de ambiente abaixo na Vercel:

```bash
NOTION_TOKEN=secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
NOTION_DATABASE_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

No Notion, compartilhe a database `Pipeline de Leads — Respire Design` com a integração associada ao token.

Em produção, o formulário envia o lead para `/api/notion-lead`. O token fica somente na serverless function e nunca é exposto no front-end.

Para testar a API localmente com variáveis de ambiente, use:

```bash
npx vercel dev
```

## Deploy na Vercel

1. Envie o projeto para um repositório no GitHub.
2. Importe o repositório na Vercel.
3. Use o preset Vite.
4. Build command: `npm run build`.
5. Output directory: `dist`.

O projeto não expõe chaves de API no navegador. Para geração com IA em produção, conecte um endpoint backend usando a variável `VITE_PROPOSAL_API_URL`.
