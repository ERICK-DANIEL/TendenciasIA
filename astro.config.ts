import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkVegaLite from './src/lib/remark-vega-lite.ts';
import rehypeWrapTables from './src/lib/rehype-wrap-tables.ts';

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
    }),
  ],
  markdown: {
    remarkRehype: {
      allowDangerousHtml: false,
    },
    remarkPlugins: [remarkVegaLite],
    rehypePlugins: [rehypeWrapTables],
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    },
  },
});
