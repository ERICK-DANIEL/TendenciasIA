import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkVegaLite from './src/lib/remark-vega-lite.ts';

export default defineConfig({
  site: 'https://tendenciasia.dev',
  output: 'static',
  trailingSlash: 'always',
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
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    },
  },
});
