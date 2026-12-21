import { NextResponse } from 'next/server';

import { query } from '@/lib/database';

// O status depende do banco em tempo real e nunca deve ser cacheado.
export const dynamic = 'force-dynamic';

type VersionRow = { server_version: string };
type MaxConnectionsRow = { max_connections: string };
type OpenedConnectionsRow = { opened_connections: number };

export async function GET() {
  try {
    const versionResult = await query<VersionRow>('SHOW server_version;');
    const maxConnectionsResult = await query<MaxConnectionsRow>('SHOW max_connections;');
    const openedConnectionsResult = await query<OpenedConnectionsRow>(
      'SELECT count(*)::int AS opened_connections FROM pg_stat_activity WHERE datname = current_database();',
    );

    return NextResponse.json({
      updated_at: new Date().toISOString(),
      dependencies: {
        database: {
          version: versionResult.rows[0].server_version,
          max_connections: Number(maxConnectionsResult.rows[0].max_connections),
          opened_connections: openedConnectionsResult.rows[0].opened_connections,
        },
      },
    });
  } catch (error) {
    console.error('Erro ao consultar o status do banco de dados.', error);
    return NextResponse.json(
      { error: 'Não foi possível obter o status do banco de dados.' },
      { status: 500 },
    );
  }
}
