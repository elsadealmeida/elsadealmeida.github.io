import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { publicacoes, urlPublicacao, configuracao, textoPublicacao } from '../../utils/conteudos';
import { primeiraFrase } from '../../utils/markdown';
import { url } from '../../utils/url';

/** RSS do Diário de Bordo (apenas publicações com publicado: true). */
export async function GET(context: APIContext) {
  const cfg = await configuracao();
  const lista = await publicacoes();
  return rss({
    title: `Diário de Bordo · ${cfg.nome}`,
    description: 'O que vou aprendendo com a minha prática como professora de História.',
    site: new URL(url('/'), context.site).href,
    customData: '<language>pt-PT</language>',
    items: lista.map((p) => ({
      title: p.data.titulo,
      pubDate: p.data.data,
      description: p.data.resumo || primeiraFrase(textoPublicacao(p), 400),
      link: url(urlPublicacao(p)),
      categories: [p.data.categoria, ...p.data.etiquetas].filter(Boolean) as string[],
    })),
  });
}
