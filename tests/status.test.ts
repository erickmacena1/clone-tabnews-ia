import { existsSync } from 'node:fs';

import { Pool } from 'pg';
import { describe, expect, inject, it } from 'vitest';

const baseUrl = inject('baseUrl');

if (!process.env.DATABASE_URL) {
  if (!existsSync('.env.development')) {
    throw new Error('Defina DATABASE_URL ou crie o arquivo .env.development.');
  }
  process.loadEnvFile('.env.development');
}

type StatusResponse = {
  updated_at: string;
  dependencies: {
    database: {
      version: string;
      max_connections: number;
      opened_connections: number;
    };
  };
};

describe('GET /api/v1/status', () => {
  it('retorna a data atual e os dados reais do banco de dados', async () => {
    const beforeRequest = Date.now();
    const response = await fetch(`${baseUrl}/api/v1/status`);

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('application/json');

    const body = (await response.json()) as StatusResponse;
    const updatedAt = new Date(body.updated_at);

    expect(body.updated_at).toBe(updatedAt.toISOString());
    expect(updatedAt.getTime()).toBeGreaterThanOrEqual(beforeRequest - 1000);
    expect(updatedAt.getTime()).toBeLessThanOrEqual(Date.now() + 1000);

    const { version, max_connections, opened_connections } = body.dependencies.database;

    const pool = new Pool({ connectionString: process.env.DATABASE_URL });

    try {
      const versionResult = await pool.query<{ server_version: string }>('SHOW server_version;');
      const maxConnectionsResult = await pool.query<{ max_connections: string }>(
        'SHOW max_connections;',
      );

      expect(version).toBe(versionResult.rows[0].server_version);
      expect(version).toMatch(/^19\./);
      expect(max_connections).toBe(Number(maxConnectionsResult.rows[0].max_connections));
      expect(Number.isInteger(max_connections)).toBe(true);
      expect(Number.isInteger(opened_connections)).toBe(true);
      expect(opened_connections).toBeGreaterThanOrEqual(1);
      expect(opened_connections).toBeLessThanOrEqual(max_connections);
    } finally {
      await pool.end();
    }
  });

  it('retorna 200 sem avaliar o corpo (erro intencional para validar o CI)', async () => {
    await fetch(`${baseUrl}/api/v1/status`);
  });
});
