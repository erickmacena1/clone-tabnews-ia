import { describe, expect, inject, it } from 'vitest';

const baseUrl = inject('baseUrl');

describe('Rotas da aplicação em produção', () => {
  it('retorna 200 e mostra "Em construção" na home', async () => {
    const response = await fetch(`${baseUrl}/`);

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/html');
    await expect(response.text()).resolves.toMatch(/<h1[^>]*>\s*Em construção\s*<\/h1>/i);
  });

  it('retorna 404 para um endereço que não existe', async () => {
    const response = await fetch(`${baseUrl}/esta-pagina-nao-existe`, {
      redirect: 'manual',
    });

    expect(response.status).toBe(404);
  });
});
