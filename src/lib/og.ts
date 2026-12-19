import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import satori, { type Font } from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import yaml from 'yaml';

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const MAX_TITLE_CHARS = 95;

const require = createRequire(import.meta.url);

let cachedFonts: Font[] | null = null;

function loadOgFonts(): Font[] {
  if (cachedFonts) {
    return cachedFonts;
  }

  const pkgDir = path.dirname(
    require.resolve('@fontsource/plus-jakarta-sans/package.json'),
  );
  const filesDir = path.join(pkgDir, 'files');

  const latin400 = fs.readFileSync(
    path.join(filesDir, 'plus-jakarta-sans-latin-400-normal.woff'),
  );
  const latin700 = fs.readFileSync(
    path.join(filesDir, 'plus-jakarta-sans-latin-700-normal.woff'),
  );
  const latinExt400 = fs.readFileSync(
    path.join(filesDir, 'plus-jakarta-sans-latin-ext-400-normal.woff'),
  );
  const latinExt700 = fs.readFileSync(
    path.join(filesDir, 'plus-jakarta-sans-latin-ext-700-normal.woff'),
  );

  cachedFonts = [
    {
      name: 'Plus Jakarta Sans',
      data: latin400,
      weight: 400,
      style: 'normal',
    },
    {
      name: 'Plus Jakarta Sans',
      data: latin700,
      weight: 700,
      style: 'normal',
    },
    {
      name: 'Plus Jakarta Sans Ext',
      data: latinExt400,
      weight: 400,
      style: 'normal',
    },
    {
      name: 'Plus Jakarta Sans Ext',
      data: latinExt700,
      weight: 700,
      style: 'normal',
    },
  ];

  return cachedFonts;
}

export function resolveHeroImageDiskPath(entryFilePath: string): string {
  const absoluteEntryPath = path.resolve(entryFilePath);
  const rawContent = fs.readFileSync(absoluteEntryPath, 'utf8');
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(rawContent);

  if (!match?.[1]) {
    throw new Error(
      `No se encontró frontmatter YAML válido en "${absoluteEntryPath}".`,
    );
  }

  const frontmatter = yaml.parse(match[1]) as Record<string, unknown> | null;
  const rawHeroImage = frontmatter?.heroImage;

  if (typeof rawHeroImage !== 'string' || rawHeroImage.trim().length === 0) {
    throw new Error(
      `Campo "heroImage" faltante o inválido en el frontmatter de "${absoluteEntryPath}".`,
    );
  }

  const resolvedPath = path.resolve(
    path.dirname(absoluteEntryPath),
    rawHeroImage.trim(),
  );

  if (!fs.existsSync(resolvedPath)) {
    throw new Error(
      `La imagen de portada "${rawHeroImage}" referenciada en "${absoluteEntryPath}" no existe en "${resolvedPath}".`,
    );
  }

  return resolvedPath;
}

function truncateTitle(title: string): string {
  const clean = title.trim().replace(/\s+/g, ' ');
  if (clean.length <= MAX_TITLE_CHARS) {
    return clean;
  }
  return `${clean.slice(0, MAX_TITLE_CHARS - 1).trimEnd()}…`;
}

type SatoriVNode = {
  type: string;
  props: Record<string, unknown>;
};

async function renderVNodeToPng(tree: SatoriVNode): Promise<Buffer> {
  const svg = await satori(
    tree as unknown as Parameters<typeof satori>[0],
    {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      fonts: loadOgFonts(),
    },
  );

  const resvg = new Resvg(svg, {
    fitTo: {
      mode: 'width',
      value: OG_WIDTH,
    },
  });

  const rendered = resvg.render();
  return Buffer.from(rendered.asPng());
}

export interface ArticleOgInput {
  readonly title: string;
  readonly categoryLabel: string;
  readonly dateLabel: string;
  readonly heroImageDiskPath: string;
}

export async function renderArticleOgPng(input: ArticleOgInput): Promise<Buffer> {
  const thumbBuffer = await sharp(input.heroImageDiskPath)
    .resize(440, 440, { fit: 'cover', position: 'centre' })
    .jpeg({ quality: 80, mozjpeg: true })
    .toBuffer();

  const thumbDataUri = `data:image/jpeg;base64,${thumbBuffer.toString('base64')}`;
  const displayTitle = truncateTitle(input.title);
  const titleFontSize = displayTitle.length > 70 ? 44 : 50;

  const tree: SatoriVNode = {
    type: 'div',
    props: {
      style: {
        width: `${OG_WIDTH}px`,
        height: `${OG_HEIGHT}px`,
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#0f172a',
        color: '#f8fafc',
        padding: '64px',
        fontFamily: '"Plus Jakarta Sans", "Plus Jakarta Sans Ext"',
      },
      children: [
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              width: '584px',
              height: '502px',
              paddingRight: '32px',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    flexDirection: 'column',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          alignItems: 'center',
                          fontSize: '20px',
                          fontWeight: 700,
                          color: '#12b67e',
                          letterSpacing: '0.02em',
                          marginBottom: '24px',
                        },
                        children: input.categoryLabel,
                      },
                    },
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          fontSize: `${titleFontSize}px`,
                          fontWeight: 700,
                          lineHeight: 1.14,
                          letterSpacing: '-0.02em',
                          color: '#f8fafc',
                        },
                        children: displayTitle,
                      },
                    },
                  ],
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    flexDirection: 'column',
                    borderTop: '1px solid #334155',
                    paddingTop: '24px',
                    gap: '8px',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          fontSize: '22px',
                          fontWeight: 400,
                          color: '#cbd5e1',
                        },
                        children: input.dateLabel,
                      },
                    },
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          fontSize: '22px',
                          fontWeight: 700,
                          color: '#f8fafc',
                          letterSpacing: '-0.01em',
                        },
                        children: 'tendenciasia.dev',
                      },
                    },
                  ],
                },
              },
            ],
          },
        },
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              width: '440px',
              height: '440px',
              borderRadius: '12px',
              overflow: 'hidden',
              border: '1px solid #334155',
              backgroundColor: '#1e293b',
            },
            children: [
              {
                type: 'img',
                props: {
                  src: thumbDataUri,
                  width: 440,
                  height: 440,
                  style: {
                    width: '440px',
                    height: '440px',
                    objectFit: 'cover',
                  },
                },
              },
            ],
          },
        },
      ],
    },
  };

  return renderVNodeToPng(tree);
}

export async function renderDefaultOgPng(): Promise<Buffer> {
  const tree: SatoriVNode = {
    type: 'div',
    props: {
      style: {
        width: `${OG_WIDTH}px`,
        height: `${OG_HEIGHT}px`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#0f172a',
        color: '#f8fafc',
        padding: '76px 84px',
        fontFamily: '"Plus Jakarta Sans", "Plus Jakarta Sans Ext"',
      },
      children: [
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              fontSize: '22px',
              fontWeight: 700,
              color: '#12b67e',
              letterSpacing: '0.01em',
            },
            children: 'Inteligencia artificial en español',
          },
        },
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    fontSize: '82px',
                    fontWeight: 700,
                    lineHeight: 1.02,
                    letterSpacing: '-0.03em',
                    color: '#f8fafc',
                  },
                  children: 'TendenciasIA',
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    fontSize: '30px',
                    fontWeight: 400,
                    lineHeight: 1.35,
                    color: '#cbd5e1',
                    maxWidth: '860px',
                  },
                  children:
                    'Noticias, modelos, herramientas y análisis técnico con fuentes verificables.',
                },
              },
            ],
          },
        },
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: '1px solid #334155',
              paddingTop: '24px',
              fontSize: '24px',
              fontWeight: 700,
              color: '#f8fafc',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: { display: 'flex' },
                  children: 'tendenciasia.dev',
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    fontWeight: 400,
                    color: '#94a3b8',
                    fontSize: '20px',
                  },
                  children: 'Equipo TendenciasIA',
                },
              },
            ],
          },
        },
      ],
    },
  };

  return renderVNodeToPng(tree);
}
