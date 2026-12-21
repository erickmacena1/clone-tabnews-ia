import { describe, expect, it } from 'vitest';

import { buildPoolConfig } from '../lib/database';

const SEPARATE_CREDENTIALS = {
  POSTGRES_HOST: 'db.exemplo.com',
  POSTGRES_PORT: '5433',
  POSTGRES_USER: 'usuario',
  POSTGRES_PASSWORD: 'senha',
  POSTGRES_DB: 'banco',
};

describe('buildPoolConfig', () => {
  it('prioriza DATABASE_URL em vez das credenciais separadas', () => {
    const config = buildPoolConfig({
      ...SEPARATE_CREDENTIALS,
      DATABASE_URL: 'postgres://url_user:url_pass@localhost:5432/url_db',
    });

    expect(config.connectionString).toContain('url_user:url_pass@localhost:5432/url_db');
    expect(config.host).toBeUndefined();
  });

  it('ativa SSL para host remoto e respeita sslmode=require', () => {
    const config = buildPoolConfig({
      DATABASE_URL: 'postgres://user:pass@ep-exemplo.neon.tech/neondb?sslmode=require',
    });

    expect(config.ssl).toEqual({ rejectUnauthorized: false });
    expect(config.connectionString).not.toContain('sslmode');
  });

  it('desativa SSL quando sslmode=disable', () => {
    const config = buildPoolConfig({
      DATABASE_URL: 'postgres://user:pass@localhost:5432/banco?sslmode=disable',
    });

    expect(config.ssl).toBe(false);
  });

  it('usa as credenciais separadas quando DATABASE_URL não existe', () => {
    const config = buildPoolConfig({
      ...SEPARATE_CREDENTIALS,
      POSTGRES_SSL: 'disable',
    });

    expect(config).toMatchObject({
      host: 'db.exemplo.com',
      port: 5433,
      user: 'usuario',
      password: 'senha',
      database: 'banco',
      ssl: false,
    });
  });

  it('falha quando nenhuma configuração de banco é informada', () => {
    expect(() => buildPoolConfig({})).toThrow(/DATABASE_URL/);
  });
});
