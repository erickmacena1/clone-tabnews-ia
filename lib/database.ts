import { Pool, type QueryResult, type QueryResultRow } from 'pg';

let pool: Pool | undefined;

function getPool(): Pool {
  if (pool) return pool;

  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error('A variável de ambiente DATABASE_URL não está definida.');
  }

  pool = new Pool({ connectionString });
  return pool;
}

/** Executa uma consulta SQL no banco de dados configurado em DATABASE_URL. */
export function query<T extends QueryResultRow>(text: string): Promise<QueryResult<T>> {
  return getPool().query<T>(text);
}
