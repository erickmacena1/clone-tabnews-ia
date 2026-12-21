import vitest from '@vitest/eslint-plugin';
import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier/flat';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Regras recomendadas do Vitest nos arquivos de teste.
  {
    files: ['tests/**/*.ts'],
    plugins: { vitest },
    rules: vitest.configs.recommended.rules,
  },
  // Desativa regras do ESLint que conflitam com o Prettier.
  prettier,
  // Substitui os ignores padrão do eslint-config-next.
  globalIgnores([
    // Ignore padrão do eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
  ]),
]);

export default eslintConfig;
