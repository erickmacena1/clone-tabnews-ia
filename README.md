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

### Banco de dados local (PostgreSQL 19.0)

O banco roda em Docker via `docker-compose.yml`, usando a imagem
`postgres:19.0` e as variáveis definidas em `.env.development` (arquivo
ignorado pelo git). Para subir o banco:

```bash
docker compose up -d
```

A conexão fica disponível em `localhost:5432` (veja `DATABASE_URL` no
`.env.development`). A aplicação prioriza `DATABASE_URL`; se ela não existir, usa
`POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD` e
`POSTGRES_DB`. O SSL é ativado automaticamente para hosts remotos (como Neon) e
pode ser controlado via `sslmode` na `DATABASE_URL` (`disable`, `require`,
`verify-full` etc.) ou `POSTGRES_SSL` para as credenciais separadas. Para
verificar o status e os logs:

```bash
docker compose ps
docker compose logs postgres
```

Para parar o banco sem apagar os dados:

```bash
docker compose down
```

## Testes

```bash
docker compose up -d
npm test
```

O comando faz o build de produção (`next build`), inicia o `next start` em uma
porta livre e roda os testes de integração com Vitest. Os testes verificam que a
home responde `200` com o título "Em construção", que uma rota inexistente
responde `404` e que `/api/v1/status` consulta o PostgreSQL de verdade. O banco
local precisa estar rodando; no CI o workflow sobe um serviço `postgres:19.0`.
Ao final, o servidor é encerrado automaticamente.

## API

### `GET /api/v1/status`

Retorna a data/hora atual (`updated_at`) e os dados do banco em
`dependencies.database`:

```json
{
  "updated_at": "2026-12-21T12:00:00.000Z",
  "dependencies": {
    "database": {
      "version": "19.0 (Debian 19.0-2.pgdg13+1)",
      "max_connections": 100,
      "opened_connections": 1
    }
  }
}
```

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
