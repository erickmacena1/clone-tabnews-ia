import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createServer } from 'node:net';
import { createRequire } from 'node:module';
import { setTimeout as delay } from 'node:timers/promises';

import type { TestProject } from 'vitest/node';

const require = createRequire(import.meta.url);
const NEXT_BIN = require.resolve('next/dist/bin/next');

const READY_TIMEOUT_MS = 30_000;
const READY_INTERVAL_MS = 250;
const SHUTDOWN_TIMEOUT_MS = 10_000;

/** Reserva uma porta livre no sistema operacional e a devolve ao fechar. */
function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer();

    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();

      if (address === null || typeof address === 'string') {
        server.close();
        reject(new Error('Não foi possível reservar uma porta livre.'));
        return;
      }

      server.close((error) => (error ? reject(error) : resolve(address.port)));
    });
  });
}

/** Espera o `next start` aceitar conexões, falhando cedo se ele morrer. */
async function waitForServer(baseUrl: string, child: ChildProcess, spawnError?: Error) {
  const deadline = Date.now() + READY_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (spawnError) throw spawnError;

    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(
        `O servidor encerrou durante a inicialização (código ${child.exitCode ?? child.signalCode}).`,
      );
    }

    try {
      await fetch(`${baseUrl}/`, { redirect: 'manual' });
      return;
    } catch {
      // O servidor ainda não está aceitando conexões.
    }

    await delay(READY_INTERVAL_MS);
  }

  throw new Error('O servidor não respondeu dentro do tempo esperado.');
}

/** Encerra o servidor com SIGTERM e recorre a SIGKILL se ele não sair. */
async function stopServer(child: ChildProcess) {
  if (child.exitCode !== null || child.signalCode !== null) return;

  const exited = new Promise<void>((resolve) => child.once('exit', () => resolve()));

  child.kill('SIGTERM');

  const timedOut = await Promise.race([
    exited.then(() => false),
    delay(SHUTDOWN_TIMEOUT_MS).then(() => true),
  ]);

  if (timedOut) {
    child.kill('SIGKILL');
    await exited;
  }
}

export default async function setup(project: TestProject) {
  // Em produção o Next não carrega `.env.development`; os testes E2E precisam
  // das variáveis do banco local. Variáveis já definidas no ambiente têm
  // precedência (útil no CI).
  if (!process.env.DATABASE_URL && existsSync('.env.development')) {
    process.loadEnvFile('.env.development');
  }

  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  let spawnError: Error | undefined;

  console.log(`Iniciando o servidor de produção em ${baseUrl}`);

  // O build é feito pelo script `npm test` antes do Vitest iniciar.
  const child = spawn(
    process.execPath,
    [NEXT_BIN, 'start', '--hostname', '127.0.0.1', '--port', String(port)],
    {
      cwd: process.cwd(),
      env: { ...process.env, NODE_ENV: 'production' },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );

  child.once('error', (error) => {
    spawnError = error;
  });

  child.stdout?.on('data', (chunk: Buffer) => process.stdout.write(chunk));
  child.stderr?.on('data', (chunk: Buffer) => process.stderr.write(chunk));

  try {
    await waitForServer(baseUrl, child, spawnError);
  } catch (error) {
    await stopServer(child);
    throw error;
  }

  project.provide('baseUrl', baseUrl);

  return async () => {
    await stopServer(child);
    console.log('Servidor encerrado.');
  };
}
