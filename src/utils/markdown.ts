/**
 * Converte texto Markdown (escrito no Pages CMS ou nos ficheiros) em HTML.
 * - Acrescenta o caminho base às ligações e imagens internas (/documentos/…).
 * - Abre as ligações externas num novo separador, com indicação acessível.
 * - Acrescenta carregamento diferido às imagens.
 */
import { Marked } from 'marked';
import { url, ehExterna } from './url';

const marked = new Marked({ gfm: true, breaks: false });

marked.use({
  renderer: {
    link({ href, title, tokens }) {
      const texto = this.parser.parseInline(tokens);
      const t = title ? ` title="${title}"` : '';
      if (ehExterna(href) && !href.startsWith('mailto:')) {
        return `<a href="${href}"${t} target="_blank" rel="noopener noreferrer">${texto}<span class="sr-only"> (abre num novo separador)</span></a>`;
      }
      return `<a href="${url(href)}"${t}>${texto}</a>`;
    },
    image({ href, title, text }) {
      const t = title ? ` title="${title}"` : '';
      return `<img src="${url(href)}" alt="${text}"${t} loading="lazy" decoding="async">`;
    },
  },
});

export function md(texto?: string | null): string {
  if (!texto) return '';
  return marked.parse(texto, { async: false }) as string;
}

/** Versão para uma única linha (sem parágrafo envolvente). */
export function mdLinha(texto?: string | null): string {
  if (!texto) return '';
  return marked.parseInline(texto, { async: false }) as string;
}

/** Texto simples, sem formatação (para resumos e metadados). */
export function textoSimples(texto?: string | null): string {
  if (!texto) return '';
  return md(texto)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Primeira frase de um texto (usado como resumo quando não há resumo próprio). */
export function primeiraFrase(texto?: string | null, max = 220): string {
  const t = textoSimples(texto);
  if (!t) return '';
  const m = t.match(/^.+?[.!?](\s|$)/);
  const frase = (m ? m[0] : t).trim();
  return frase.length > max ? frase.slice(0, max).replace(/\s+\S*$/, '') + '…' : frase;
}

export function tempoLeitura(texto?: string | null): number {
  const palavras = textoSimples(texto).split(' ').filter(Boolean).length;
  return Math.max(1, Math.round(palavras / 200));
}
