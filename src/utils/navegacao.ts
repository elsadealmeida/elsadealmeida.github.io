/**
 * Menu principal. Por decisão do caderno de encargos, contém exatamente
 * quatro elementos. As páginas internas (unidades curriculares, PES…) são
 * acessíveis a partir das respetivas secções, não do cabeçalho.
 */
export interface ItemMenu {
  rotulo: string;
  href: string;
  filhos?: ItemMenu[];
}

export const MENU: ItemMenu[] = [
  { rotulo: 'Home', href: '/' },
  {
    rotulo: 'Mestrado',
    href: '/mestrado/',
    filhos: [
      { rotulo: '1.º Ano', href: '/mestrado/1-ano/' },
      { rotulo: '2.º Ano', href: '/mestrado/2-ano/' },
    ],
  },
  { rotulo: 'Diário de Bordo', href: '/diario-de-bordo/' },
  { rotulo: 'Recursos Digitais', href: '/recursos-digitais/' },
];

/** A página atual pertence a esta secção? (Home só é ativa na própria Home.) */
export function ativo(href: string, atual: string) {
  if (href === '/') return atual === '/' || atual === '/sobre-mim/';
  return atual.startsWith(href);
}
