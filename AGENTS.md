# AGENTS.md

Guia para agentes de IA que trabalharem neste repositório.

## Visão geral

- **Objetivo:** implementar o [TabNews](https://tabnews.com.br) para o [curso.dev](https://curso.dev) usando agentes de IA.
- **Idioma:** português (pt-BR) em código, comentários, documentação e mensagens de commit.
- **Gerenciador de pacotes:** npm (`package-lock.json`).

## Stack

- Next.js com App Router, React e TypeScript em modo estrito.
- three.js para conteúdo 3D/WebGL.
- Versões exatas e dependências: consulte `package.json` / `package-lock.json`.

## Comandos

```bash
npm install      # instala dependências
npm run dev      # desenvolvimento em http://localhost:3000
npm run build    # build de produção
npm start        # serve o build de produção
```

- Use apenas os scripts definidos no `package.json`; não adicione ferramentas ou scripts novos sem confirmar com o usuário.
- `node_modules/`, `.next/` e `next-env.d.ts` são ignorados pelo git. **Não edite nem commite `next-env.d.ts`** — ele é gerado automaticamente.

## Estrutura

```
app/      # rotas e layout (App Router)
public/   # assets estáticos servidos na raiz
docs/     # documentação e runbooks
```

- Alias `@/*` aponta para a raiz do projeto (definido no `tsconfig.json`).

## Diretrizes

- Componentes que usam APIs do browser (canvas, WebGL, áudio) precisam de `'use client'` e devem inicializar dentro de `useEffect`, com cleanup completo.
- No App Router, o React Strict Mode está ativo por padrão: efeitos rodam duas vezes em dev. O cleanup deve evitar recursos duplicados (renderers, listeners, timers, canvases).
- three.js/WebGL só podem ser importados e executados no browser.
- `next/font/google` baixa fontes durante o build; builds sem rede podem falhar.
- Assets em `public/` são servidos a partir da raiz (`/arquivo.ext`).
- TypeScript estrito: evite `any` e siga o estilo do código ao redor.
- Commits seguem estilo conventional em português (`feat:`, `fix:`, `refactor:`, `doc:`).
- Antes de concluir uma mudança, rode `npm run build` e valide a aplicação com `npm run dev`.
- Atualize README/docs quando comandos, comportamento ou estrutura mudarem.
