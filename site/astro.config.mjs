// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// SITE_URL e BASE_PATH permitem gerar a homologação em outro domínio/subpasta
// sem tocar no código. Produção: https://basaincorporadora.com.br e "/".
const site = process.env.SITE_URL || 'https://basaincorporadora.com.br';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  integrations: [
    sitemap({
      filter: (page) => !/\/(obrigado|404)\//.test(page),
      changefreq: 'monthly',
      i18n: undefined,
    }),
  ],
  image: {
    // Formatos modernos com fallback; o hero usa prioridade de carregamento.
    layout: 'constrained',
  },
});
