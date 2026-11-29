# clone-tabnews-ia

Implementação do https://tabnews.com.br para o https://curso.dev utilizando agentes de IA

## Como rodar

```bash
npm install
npm run dev
```

Acesse http://localhost:3000.
Link público na vercel: https://clone-tabnews-p3e8v6xj4-erickmacena1s-projects.vercel.app/

## Lint e formatação

```bash
npx eslint .
npx prettier . --write
```

- **ESLint:** configuração em `eslint.config.mjs`, seguindo a
  [documentação oficial do Next.js](https://nextjs.org/docs/app/api-reference/config/eslint).
- **Prettier:** configuração em `.prettierrc.json` e arquivos ignorados em
  `.prettierignore`. Use `npx prettier . --check` para apenas verificar a formatação.

## Documentação

- [Medição de tokens e avaliação do RTK](docs/runbooks/medicao-de-tokens.md)
