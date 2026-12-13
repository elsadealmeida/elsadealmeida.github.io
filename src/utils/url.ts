/**
 * Endereços internos.
 * O site pode ser publicado na raiz (https://conta.github.io/) ou numa
 * subpasta (https://conta.github.io/repositorio/). Todas as ligações internas
 * passam por `url()` para incluírem automaticamente o caminho base.
 */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export function ehExterna(href: string): boolean {
  return /^(https?:)?\/\//i.test(href) || /^(mailto|tel):/i.test(href);
}

export function url(caminho = '/'): string {
  if (!caminho) return BASE + '/';
  if (ehExterna(caminho) || caminho.startsWith('#')) return caminho;
  const limpo = caminho.startsWith('/') ? caminho : '/' + caminho;
  if (BASE && (limpo === BASE || limpo.startsWith(BASE + '/'))) return limpo;
  return BASE + limpo;
}

/** Remove o caminho base de um endereço (útil para comparar com a página atual). */
export function semBase(pathname: string): string {
  if (BASE && pathname.startsWith(BASE)) return pathname.slice(BASE.length) || '/';
  return pathname;
}

/** Endereço absoluto (para metadados de partilha, RSS e sitemap). */
export function urlAbsoluto(caminho: string, site: URL | undefined): string {
  if (ehExterna(caminho)) return caminho;
  return new URL(url(caminho), site ?? 'http://localhost').href;
}
