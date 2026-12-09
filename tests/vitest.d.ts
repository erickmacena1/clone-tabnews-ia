import 'vitest';

declare module 'vitest' {
  export interface ProvidedContext {
    /** URL base do servidor de produção iniciado pelo globalSetup. */
    baseUrl: string;
  }
}
