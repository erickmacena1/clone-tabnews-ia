# AGENTS.md

Guia para agentes de IA que trabalharem neste repositório.

## Visão geral

- **Objetivo:** implementar o [TabNews](https://tabnews.com.br) para o [curso.dev](https://curso.dev) usando agentes de IA.
- **Idioma:** português (pt-BR) em código, comentários, documentação e mensagens de commit.
- **Gerenciador de pacotes:** npm (`package-lock.json`).
- **Node.js:** 24, versão usada no CI.

## Stack

- Next.js com App Router, React e TypeScript em modo estrito.
- ESLint com flat config (`eslint.config.mjs`) e Prettier (`.prettierrc.json`).
- Vitest para testes de integração das rotas.
- Husky + lint-staged no hook de pre-commit.
- Versões exatas e dependências: consulte `package.json` / `package-lock.json`.

## Comandos

```bash
npm install             # instala dependências e o hook de pre-commit
npm run dev             # desenvolvimento em http://localhost:3000
npm run build           # build de produção
npm start               # serve o build de produção
npm test                # build + testes de integração com Vitest

npx eslint .            # verifica o código com ESLint
npx prettier . --check  # verifica a formatação
npx prettier . --write  # corrige a formatação
```

- Use apenas os scripts definidos no `package.json`; não adicione ferramentas ou scripts novos sem confirmar com o usuário. ESLint e Prettier são executados via `npx`, sem scripts no `package.json`.
- `node_modules/`, `.next/` e `next-env.d.ts` são ignorados pelo git. **Não edite nem commite `next-env.d.ts`** — ele é gerado automaticamente.

## Estrutura

```
app/                # rotas e layout (App Router)
public/             # assets estáticos servidos na raiz
docs/               # documentação e runbooks
tests/              # testes de integração (Vitest) e globalSetup do servidor
.github/workflows/  # CI que verifica ESLint e Prettier em pull requests
.husky/             # hooks do git (pre-commit)
.agents/            # skills de agentes de IA
```

Na raiz ficam `eslint.config.mjs`, `.prettierrc.json`, `.prettierignore`, `.lintstagedrc.json` e `tsconfig.json`.

- Alias `@/*` aponta para a raiz do projeto (definido no `tsconfig.json`).

## Lint, formatação e CI

- **Pre-commit:** `.husky/pre-commit` roda `lint-staged`, que aplica `eslint --fix` e `prettier --write` somente nos arquivos staged, conforme `.lintstagedrc.json`. Use `git commit --no-verify` para pular pontualmente.
- **CI:** `.github/workflows/lint.yml` roda em todo pull request com Node.js 24, executando `npm ci`, `npx eslint .`, `npx prettier . --check` e `npm test`.
- Antes de abrir um PR, rode as mesmas verificações localmente: `npx eslint . && npx prettier . --check`.
- `.prettierignore` exclui dependências, artefatos de build, `package-lock.json`, `next-env.d.ts`, `.agents/`, `.claude/` e `public/`.

## Diretrizes

- Componentes que usam APIs do browser (canvas, áudio) precisam de `'use client'` e devem inicializar dentro de `useEffect`, com cleanup completo.
- No App Router, o React Strict Mode está ativo por padrão: efeitos rodam duas vezes em dev. O cleanup deve evitar recursos duplicados (listeners, timers, canvases).
- `next/font/google` baixa fontes durante o build; builds sem rede podem falhar.
- Assets em `public/` são servidos a partir da raiz (`/arquivo.ext`).
- TypeScript estrito: evite `any` e siga o estilo do código ao redor.
- **Testes E2E:** toda rota precisa de um teste E2E em `tests/` que acesse o servidor e o banco de dados de verdade, sem mocks. Os testes rodam via `npm test`, que faz o build, inicia o `next start` e consulta o PostgreSQL local — suba o banco com `docker compose up -d` antes de rodar.
- Commits seguem estilo conventional em português (`feat:`, `fix:`, `refactor:`, `doc:`, `ci:`, `test:`, `chore:`).
- Antes de concluir uma mudança, rode `npm test`, `npx eslint .` e `npx prettier . --check`; valide a aplicação com `npm run dev`.
- `npm test` roda `next build` e depois o Vitest. O `tests/global-setup.ts` inicia um `next start` em uma porta livre, espera o servidor responder, fornece a URL via `project.provide('baseUrl', ...)` e encerra o servidor no teardown.
- Atualize README/docs quando comandos, comportamento ou estrutura mudarem.
