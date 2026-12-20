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
const OG_FONT_FAMILY = '"Plus Jakarta Sans", "Plus Jakarta Sans Ext"';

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

  const weights = [400, 500, 600, 700, 800] as const;
  const fonts: Font[] = [];

  for (const weight of weights) {
    fonts.push({
      name: 'Plus Jakarta Sans',
      data: fs.readFileSync(
        path.join(filesDir, `plus-jakarta-sans-latin-${weight}-normal.woff`),
      ),
      weight,
      style: 'normal',
    });
    fonts.push({
      name: 'Plus Jakarta Sans Ext',
      data: fs.readFileSync(
        path.join(filesDir, `plus-jakarta-sans-latin-ext-${weight}-normal.woff`),
      ),
      weight,
      style: 'normal',
    });
  }

  cachedFonts = fonts;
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
  const sliced = clean.slice(0, MAX_TITLE_CHARS - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const cut = lastSpace > MAX_TITLE_CHARS * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.replace(/[,:;.\-–—]+$/, '').trimEnd()}…`;
}

type SatoriVNode = {
  type: string;
  props: Record<string, unknown>;
};

function buildMonochromeBrandLockup(fontSize: number, color: string): SatoriVNode {
  const promptHeight = Math.round(fontSize * 0.68);
  const promptWidth = Math.round(promptHeight * (46 / 28));

  return {
    type: 'div',
    props: {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: `${Math.round(fontSize * 0.28)}px`,
      },
      children: [
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              fontSize: `${fontSize}px`,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              color,
              lineHeight: 1,
            },
            children: 'TendenciasIA',
          },
        },
        {
          type: 'svg',
          props: {
            width: promptWidth,
            height: promptHeight,
            viewBox: '0 0 46 28',
            fill: 'none',
            style: { marginTop: `${Math.round(fontSize * 0.08)}px` },
            children: [
              {
                type: 'path',
                props: {
                  d: 'M4 3.5L14.5 14L4 24.5',
                  stroke: color,
                  strokeWidth: '5',
                  strokeLinecap: 'square',
                  strokeLinejoin: 'miter',
                },
              },
              {
                type: 'rect',
                props: {
                  x: '23',
                  y: '21.5',
                  width: '21',
                  height: '5',
                  fill: color,
                },
              },
            ],
          },
        },
      ],
    },
  };
}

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

  const rawPng = Buffer.from(resvg.render().asPng());
  const optimizedPng = await sharp(rawPng)
    .png({ compressionLevel: 9, palette: true, quality: 92 })
    .toBuffer();

  return optimizedPng.byteLength < rawPng.byteLength ? optimizedPng : rawPng;
}

export interface ArticleOgInput {
  readonly title: string;
  readonly categoryLabel?: string;
  readonly dateLabel: string;
  readonly heroImageDiskPath: string;
}

export async function renderArticleOgPng(input: ArticleOgInput): Promise<Buffer> {
  const heroBuffer = await sharp(input.heroImageDiskPath)
    .resize(OG_WIDTH, OG_HEIGHT, { fit: 'cover', position: 'centre' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();

  const heroDataUri = `data:image/jpeg;base64,${heroBuffer.toString('base64')}`;
  const displayTitle = truncateTitle(input.title);
  const titleFontSize =
    displayTitle.length > 74 ? 42 : displayTitle.length > 54 ? 48 : 54;

  const tree: SatoriVNode = {
    type: 'div',
    props: {
      style: {
        width: `${OG_WIDTH}px`,
        height: `${OG_HEIGHT}px`,
        display: 'flex',
        position: 'relative',
        backgroundColor: '#101216',
        fontFamily: OG_FONT_FAMILY,
      },
      children: [
        {
          type: 'img',
          props: {
            src: heroDataUri,
            width: OG_WIDTH,
            height: OG_HEIGHT,
            style: {
              position: 'absolute',
              top: 0,
              left: 0,
              width: `${OG_WIDTH}px`,
              height: `${OG_HEIGHT}px`,
              objectFit: 'cover',
            },
          },
        },
        {
          type: 'div',
          props: {
            style: {
              position: 'absolute',
              top: 0,
              left: 0,
              width: `${OG_WIDTH}px`,
              height: '160px',
              display: 'flex',
              backgroundImage:
                'linear-gradient(180deg, rgba(16,18,22,0.58) 0%, rgba(16,18,22,0) 100%)',
            },
          },
        },
        {
          type: 'div',
          props: {
            style: {
              position: 'absolute',
              bottom: 0,
              left: 0,
              width: `${OG_WIDTH}px`,
              height: '400px',
              display: 'flex',
              backgroundImage:
                'linear-gradient(180deg, rgba(16,18,22,0) 0%, rgba(16,18,22,0.58) 42%, rgba(16,18,22,0.92) 78%, rgba(16,18,22,0.97) 100%)',
            },
          },
        },
        {
          type: 'div',
          props: {
            style: {
              position: 'relative',
              width: `${OG_WIDTH}px`,
              height: `${OG_HEIGHT}px`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '42px 54px 44px 54px',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          backgroundColor: 'rgba(16, 18, 22, 0.88)',
                          border: '1px solid rgba(243, 241, 235, 0.18)',
                          borderRadius: '8px',
                          padding: '10px 18px',
                        },
                        children: [buildMonochromeBrandLockup(24, '#f3f1eb')],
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
                    gap: '18px',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          fontSize: `${titleFontSize}px`,
                          fontWeight: 800,
                          lineHeight: 1.08,
                          letterSpacing: '-0.03em',
                          color: '#f3f1eb',
                          maxWidth: '1040px',
                        },
                        children: displayTitle,
                      },
                    },
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          borderTop: '1px solid rgba(243, 241, 235, 0.24)',
                          paddingTop: '16px',
                        },
                        children: [
                          {
                            type: 'div',
                            props: {
                              style: {
                                display: 'flex',
                                fontSize: '19px',
                                fontWeight: 500,
                                color: '#d4d6dc',
                              },
                              children: input.dateLabel,
                            },
                          },
                          {
                            type: 'div',
                            props: {
                              style: {
                                display: 'flex',
                                fontSize: '19px',
                                fontWeight: 700,
                                color: '#f3f1eb',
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
        backgroundColor: '#101216',
        color: '#f3f1eb',
        padding: '48px 60px 44px 60px',
        fontFamily: OG_FONT_FAMILY,
      },
      children: [
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid rgba(243, 241, 235, 0.16)',
              paddingBottom: '20px',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#d4d6dc',
                  },
                  children: 'Inteligencia artificial en español',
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
              gap: '22px',
            },
            children: [
              buildMonochromeBrandLockup(78, '#f3f1eb'),
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    fontSize: '28px',
                    fontWeight: 400,
                    lineHeight: 1.4,
                    color: '#c8ccd5',
                    maxWidth: '880px',
                  },
                  children:
                    'Noticias, modelos, herramientas y análisis técnico con fuentes primarias verificables.',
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
              borderTop: '1px solid rgba(243, 241, 235, 0.16)',
              paddingTop: '18px',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    gap: '22px',
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#f3f1eb',
                  },
                  children: [
                    { type: 'div', props: { style: { display: 'flex' }, children: 'Noticias' } },
                    { type: 'div', props: { style: { display: 'flex', color: '#58606d' }, children: '·' } },
                    { type: 'div', props: { style: { display: 'flex' }, children: 'Modelos' } },
                    { type: 'div', props: { style: { display: 'flex', color: '#58606d' }, children: '·' } },
                    { type: 'div', props: { style: { display: 'flex' }, children: 'Herramientas' } },
                    { type: 'div', props: { style: { display: 'flex', color: '#58606d' }, children: '·' } },
                    { type: 'div', props: { style: { display: 'flex' }, children: 'Análisis' } },
                  ],
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    fontSize: '18px',
                    fontWeight: 700,
                    color: '#f3f1eb',
                  },
                  children: 'tendenciasia.dev',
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
