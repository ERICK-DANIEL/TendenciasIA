import { z } from 'astro/zod';

export const FOLDER_SLUG_REGEX = /^\d{4}-\d{2}-\d{2}-([a-z0-9]+(?:-[a-z0-9]+)*)$/;

export const KEBAB_CASE_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const CATEGORY_VALUES = [
  'noticias',
  'modelos',
  'herramientas',
  'analisis',
] as const;

export type CategoryKey = (typeof CATEGORY_VALUES)[number];

export function extractSlugFromEntryPath(entryPath: string): string {
  const normalized = entryPath.replace(/\\/g, '/').replace(/^\.\//, '');
  const segments = normalized.split('/');

  if (segments.length !== 2 || segments[1] !== 'index.md') {
    throw new Error(
      `Ruta de artículo inválida "${entryPath}". Debe seguir el formato "YYYY-MM-DD-<slug-ascii>/index.md".`,
    );
  }

  const folderName = segments[0];
  const match = FOLDER_SLUG_REGEX.exec(folderName);

  if (!match?.[1]) {
    throw new Error(
      `Nombre de carpeta inválido "${folderName}" en "${entryPath}". Debe cumplir "YYYY-MM-DD-<slug-ascii>" en minúsculas ASCII kebab-case (sin acentos ni ñ).`,
    );
  }

  return match[1];
}

const httpHttpsUrlSchema = z
  .string()
  .trim()
  .refine(
    (value) => {
      try {
        const parsed = new URL(value);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    {
      message: 'La URL de fuente debe ser válida y usar protocolo http:// o https://.',
    },
  );

export function createBaseContentSchema<TImage extends z.ZodTypeAny>(
  imageSchema: TImage,
) {
  return z.object({
    title: z
      .string()
      .trim()
      .min(10, 'El título debe tener al menos 10 caracteres.')
      .max(95, 'El título no debe superar 95 caracteres.'),
    description: z
      .string()
      .trim()
      .min(40, 'La descripción debe tener al menos 40 caracteres.')
      .max(160, 'La descripción no debe superar 160 caracteres.'),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.enum(CATEGORY_VALUES),
    tags: z
      .array(
        z
          .string()
          .regex(
            KEBAB_CASE_REGEX,
            'Cada etiqueta debe estar en formato ASCII kebab-case.',
          ),
      )
      .min(1, 'Debe incluir al menos 1 etiqueta.')
      .max(5, 'No debe incluir más de 5 etiquetas.'),
    heroImage: imageSchema,
    heroImageAlt: z
      .string()
      .trim()
      .min(10, 'El texto alternativo de portada debe tener al menos 10 caracteres.')
      .max(180, 'El texto alternativo de portada no debe superar 180 caracteres.'),
    heroImageCredit: z
      .string()
      .trim()
      .min(2, 'La fuente de la imagen debe tener al menos 2 caracteres.')
      .max(120, 'La fuente de la imagen no debe superar 120 caracteres.')
      .optional(),
    heroImageCreditUrl: httpHttpsUrlSchema.optional(),
    authorTakeaway: z
      .string()
      .trim()
      .min(40, 'La valoración del autor debe tener al menos 40 caracteres.')
      .max(400, 'La valoración del autor no debe superar 400 caracteres.'),
    sources: z
      .array(
        z.object({
          label: z
            .string()
            .trim()
            .min(2, 'La etiqueta de la fuente debe tener al menos 2 caracteres.'),
          url: httpHttpsUrlSchema,
        }),
      )
      .min(1, 'Debe incluir al menos 1 fuente verificable.'),
    draft: z.boolean().default(true),
  });
}
