import { Pool, type PoolConfig, type QueryResult, type QueryResultRow } from 'pg';

type SslConfig = { rejectUnauthorized: boolean };

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

function sslFromMode(mode: string | null | undefined): SslConfig | false | undefined {
  if (!mode) return undefined;

  const normalized = mode.trim().toLowerCase();

  if (normalized === 'disable' || normalized === 'false' || normalized === '0') return false;
  if (normalized === 'verify-full' || normalized === 'verify-ca') {
    return { rejectUnauthorized: true };
  }

  return { rejectUnauthorized: false };
}

/** Monta a configuração do pool priorizando DATABASE_URL e com suporte a SSL. */
export function buildPoolConfig(env: NodeJS.ProcessEnv = process.env): PoolConfig {
  const databaseUrl = env.DATABASE_URL?.trim();

  if (databaseUrl) {
    try {
      const url = new URL(databaseUrl);
      const sslMode = url.searchParams.get('sslmode') ?? url.searchParams.get('ssl');
      const explicitSsl = sslFromMode(sslMode ?? env.DATABASE_SSL);
      const isLocal = LOCAL_HOSTS.has(url.hostname);
      // Hosts remotos (ex.: Neon) normalmente exigem SSL.
      const ssl = explicitSsl ?? (isLocal ? undefined : { rejectUnauthorized: false });

      if (ssl === undefined) return { connectionString: databaseUrl };

      // O parser do pg sobrescreve a opção `ssl` com o valor de `sslmode`;
      // removemos o parâmetro para que a configuração explícita prevaleça.
      url.searchParams.delete('sslmode');
      url.searchParams.delete('ssl');

      return { connectionString: url.toString(), ssl };
    } catch {
      // Formatos não suportados por URL ficam a cargo do parser do pg.
      return { connectionString: databaseUrl };
    }
  }

  const host = env.POSTGRES_HOST;
  const user = env.POSTGRES_USER;
  const password = env.POSTGRES_PASSWORD;
  const database = env.POSTGRES_DB;

  if (!host || !user || !password || !database) {
    throw new Error(
      'Defina DATABASE_URL ou as variáveis POSTGRES_HOST, POSTGRES_USER, POSTGRES_PASSWORD e POSTGRES_DB.',
    );
  }

  const explicitSsl = sslFromMode(env.POSTGRES_SSL);
  const ssl = explicitSsl ?? (LOCAL_HOSTS.has(host) ? undefined : { rejectUnauthorized: false });

  const config: PoolConfig = {
    host,
    port: env.POSTGRES_PORT ? Number(env.POSTGRES_PORT) : 5432,
    user,
    password,
    database,
  };

  if (ssl !== undefined) config.ssl = ssl;

  return config;
}

let pool: Pool | undefined;

function getPool(): Pool {
  if (pool) return pool;

  pool = new Pool(buildPoolConfig());
  return pool;
}

/** Executa uma consulta SQL no banco de dados configurado. */
export function query<T extends QueryResultRow>(text: string): Promise<QueryResult<T>> {
  return getPool().query<T>(text);
}
