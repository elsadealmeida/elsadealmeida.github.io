// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

/*
 * Endereço do site.
 * No GitHub Actions, SITE_URL e BASE_PATH são preenchidos automaticamente
 * a partir das definições do GitHub Pages (ver .github/workflows/publicar.yml).
 * - Site de utilizador (repositório <conta>.github.io): BASE_PATH vazio.
 * - Site de projeto (repositório com outro nome): BASE_PATH = /<repositório>.
 * - Domínio próprio no futuro: SITE_URL = https://dominio.pt e BASE_PATH vazio.
 */
const site = process.env.SITE_URL || 'https://elsadealmeida.github.io';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404') && !page.includes('/pesquisa/'),
    }),
  ],
  build: { format: 'directory' },
  devToolbar: { enabled: false },
});
