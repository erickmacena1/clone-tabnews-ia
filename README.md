# clone-tabnews-ia

Implementação do https://tabnews.com.br para o https://curso.dev utilizando agentes de IA

## Stack

- Node.js 24.
- Next.js com App Router, React e TypeScript.
- ESLint, Prettier, Husky e lint-staged para qualidade de código.
- Vitest para testes de integração das rotas.

## Como rodar

```bash
npm install
npm run dev
```

Acesse http://localhost:3000.
Link público na vercel: https://clone-tabnews-p3e8v6xj4-erickmacena1s-projects.vercel.app/

## Testes

```bash
npm test
```

O comando faz o build de produção (`next build`), inicia o `next start` em uma
porta livre e roda os testes de integração com Vitest. Os testes verificam que a
home responde `200` com o título "Em construção" e que uma rota inexistente
responde `404`. Ao final, o servidor é encerrado automaticamente.

## Lint e formatação

```bash
npx eslint .
npx prettier . --write
```

- **ESLint:** configuração em `eslint.config.mjs`, seguindo a
  [documentação oficial do Next.js](https://nextjs.org/docs/app/api-reference/config/eslint).
- **Prettier:** configuração em `.prettierrc.json` e arquivos ignorados em
  `.prettierignore`. Use `npx prettier . --check` para apenas verificar a formatação.

### Integração contínua

Todo pull request roda o workflow `.github/workflows/lint.yml`, que verifica o
ESLint (`npx eslint .`), a formatação do Prettier (`npx prettier . --check`) e
os testes de integração (`npm test`) em Node.js 24, com as dependências
instaladas via `npm ci`.

### Hook de pre-commit

O projeto usa [Husky](https://typicode.github.io/husky/) e
[lint-staged](https://github.com/lint-staged/lint-staged) para rodar ESLint e
Prettier somente nos arquivos staged antes de cada commit. A configuração fica
em `.husky/pre-commit` e `.lintstagedrc.json`, e o hook é instalado pelo script
`prepare` ao rodar `npm install`.

Para pular a verificação em um commit específico, use `git commit --no-verify`.

## Documentação

- [Medição de tokens e avaliação do RTK](docs/runbooks/medicao-de-tokens.md)
