import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkVegaLite from './src/lib/remark-vega-lite.ts';
import remarkEditorialFlow from './src/lib/remark-editorial-flow.ts';
import rehypeWrapTables from './src/lib/rehype-wrap-tables.ts';
import rehypeImageFigures from './src/lib/rehype-image-figures.ts';
import { createSitemapSerializer } from './src/lib/sitemap-lastmod.ts';

export default defineConfig({
  site: 'https://tendenciasia.dev',
  output: 'static',
  trailingSlash: 'always',
  build: {
    inlineStylesheets: 'never',
  },
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith('/404/'),
      serialize: createSitemapSerializer(),
    }),
  ],
  markdown: {
    remarkRehype: {
      allowDangerousHtml: false,
    },
    remarkPlugins: [remarkVegaLite, remarkEditorialFlow],
    rehypePlugins: [rehypeWrapTables, rehypeImageFigures],
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    },
  },
});
