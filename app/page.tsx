import ConfettiBurst from './confetti-burst';

// Gera a página estaticamente e a revalida a cada 5 minutos, em vez de
// bloquear cada visita em uma chamada à API do TabNews.
export const revalidate = 300;

const TABNEWS_URL = 'https://www.tabnews.com.br';
const CONTENTS_API_URL =
  'https://www.tabnews.com.br/api/v1/contents?strategy=new&page=1&per_page=1';

async function getTotalContents(): Promise<number | null> {
  try {
    const response = await fetch(CONTENTS_API_URL, {
      next: { revalidate: 300 },
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) return null;

    const total = Number(response.headers.get('x-pagination-total-rows'));
    return Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

export default async function Page() {
  const totalContents = await getTotalContents();

  return (
    <>
      <ConfettiBurst />
      <main>
        <h1>Página fora do ar</h1>
        <p className="message">
          Estamos neste exato momento reconstruindo o TabNews, um lugar na internet para quem
          trabalha com tecnologia e precisa consumir conteúdos com valor concreto
        </p>
        <p className="count">
          {totalContents === null ? (
            <span className="unavailable">
              Não foi possível carregar o total de conteúdos agora.
            </span>
          ) : (
            <>
              <strong>{totalContents.toLocaleString('pt-BR')}</strong>
              <span>conteúdos publicados no TabNews</span>
            </>
          )}
        </p>
        <a className="link" href={TABNEWS_URL} target="_blank" rel="noopener noreferrer">
          Visitar o TabNews
        </a>
      </main>
    </>
  );
}
