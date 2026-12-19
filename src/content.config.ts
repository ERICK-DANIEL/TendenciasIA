import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import {
  createBaseContentSchema,
  extractSlugFromEntryPath,
} from './lib/content-schema';

const seenSlugs = new Map<string, string>();

const articulos = defineCollection({
  loader: glob({
    pattern: '**/index.md',
    base: './src/content/articulos',
    generateId: ({ entry }) => {
      const normalizedEntry = entry.replace(/\\/g, '/').replace(/^\.\//, '');
      const slug = extractSlugFromEntryPath(normalizedEntry);
      const existingEntry = seenSlugs.get(slug);

      if (existingEntry && existingEntry !== normalizedEntry) {
        throw new Error(
          `Slug duplicado "${slug}" detectado entre "${existingEntry}" y "${normalizedEntry}". Cada artículo debe tener un slug único.`,
        );
      }

      seenSlugs.set(slug, normalizedEntry);
      return slug;
    },
  }),
  schema: ({ image }) => createBaseContentSchema(image()),
});

export const collections = {
  articulos,
};
