import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  renderArticleOgPng,
  renderDefaultOgPng,
  resolveHeroImageDiskPath,
} from '@lib/og';

const MAX_OG_BYTES = 500 * 1024;

describe('Generador de tarjetas OG (1200x630)', () => {
  let tempDir: string;
  let tempHeroPath: string;
  let tempMarkdownPath: string;

  beforeAll(async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tendenciasia-og-test-'));
    tempHeroPath = path.join(tempDir, 'hero.png');

    await sharp({
      create: {
        width: 800,
        height: 600,
        channels: 3,
        background: { r: 15, g: 23, b: 42 },
      },
    })
      .png()
      .toFile(tempHeroPath);

    tempMarkdownPath = path.join(tempDir, 'index.md');
    fs.writeFileSync(
      tempMarkdownPath,
      '---\ntitle: "Prueba"\nheroImage: "./hero.png"\n---\n\nContenido.\n',
      'utf8',
    );
  });

  afterAll(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('resuelve la ruta absoluta de heroImage desde el frontmatter YAML en disco', () => {
    expect(resolveHeroImageDiskPath(tempMarkdownPath)).toBe(tempHeroPath);
  });

  it('genera tarjeta OG de artículo 1200x630 válida (<500 KB) con 95 caracteres y acentos/ñ/¿/¡', async () => {
    const title95 =
      '¿Cómo evalúa España, México y Perú la lingüística útil? ¡Análisis de Ñandú, Árbol, Éxito y Ü!  '.slice(
        0,
        95,
      );
    expect(title95.length).toBe(95);

    const buffer = await renderArticleOgPng({
      title: title95,
      categoryLabel: 'Análisis',
      dateLabel: '17 de diciembre de 2026',
      heroImageDiskPath: tempHeroPath,
    });

    expect(buffer.byteLength).toBeGreaterThan(1000);
    expect(buffer.byteLength).toBeLessThan(MAX_OG_BYTES);

    const metadata = await sharp(buffer).metadata();
    expect(metadata.format).toBe('png');
    expect(metadata.width).toBe(1200);
    expect(metadata.height).toBe(630);
  });

  it('genera tarjeta OG por defecto 1200x630 válida (<500 KB)', async () => {
    const buffer = await renderDefaultOgPng();

    expect(buffer.byteLength).toBeGreaterThan(1000);
    expect(buffer.byteLength).toBeLessThan(MAX_OG_BYTES);

    const metadata = await sharp(buffer).metadata();
    expect(metadata.format).toBe('png');
    expect(metadata.width).toBe(1200);
    expect(metadata.height).toBe(630);
  });
});
