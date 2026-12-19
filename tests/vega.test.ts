import { describe, expect, it } from 'vitest';
import { assertNoRemoteData, compileVegaLiteToSvg } from '@lib/vega';

describe('compileVegaLiteToSvg', () => {
  it('compila un gráfico de barras válido con etiquetas largas en español a SVG con viewBox sin scripts', async () => {
    const spec = {
      $schema: 'https://vega.github.io/schema/vega-lite/v5.json',
      data: {
        values: [
          { categoria: 'Modelos lingüísticos rápidos en español (ñ)', valor: 84 },
          { categoria: 'Razonamiento técnico con verificación rápida', valor: 91 },
          { categoria: 'Evaluación crítica de imágenes y gráficos públicos', valor: 76 },
        ],
      },
      mark: { type: 'bar', cornerRadiusEnd: 4 },
      encoding: {
        y: {
          field: 'categoria',
          type: 'nominal',
          title: 'Categoría analizada',
        },
        x: {
          field: 'valor',
          type: 'quantitative',
          title: 'Puntaje porcentual (%)',
        },
      },
    };

    const svg = await compileVegaLiteToSvg(spec);
    expect(svg).toContain('<svg');
    expect(svg).toMatch(/viewBox="[^"]+"/);
    expect(svg).not.toMatch(/<script\b/i);
    expect(svg).toContain('ñ');
    expect(svg).toContain('lingüísticos');
  });

  it('normaliza width: "container" a ancho numérico fijo 560', async () => {
    const spec = {
      width: 'container',
      data: {
        values: [
          { mes: 'Octubre', visitas: 120 },
          { mes: 'Noviembre', visitas: 240 },
        ],
      },
      mark: 'bar',
      encoding: {
        x: { field: 'mes', type: 'nominal' },
        y: { field: 'visitas', type: 'quantitative' },
      },
    };

    const svg = await compileVegaLiteToSvg(spec);
    expect(svg).toContain('width="560"');
    expect(svg).toMatch(/viewBox="0 0 560 /);
  });

  it('rechaza data.url en la raíz y anidado en layer[].data.url', async () => {
    const rootUrlSpec = {
      data: { url: 'https://example.com/data.json' },
      mark: 'bar',
      encoding: {
        x: { field: 'a', type: 'nominal' },
        y: { field: 'b', type: 'quantitative' },
      },
    };

    expect(() => assertNoRemoteData(rootUrlSpec)).toThrow(/data\.url/);
    await expect(compileVegaLiteToSvg(rootUrlSpec)).rejects.toThrow(/data\.url/);

    const nestedLayerSpec = {
      layer: [
        {
          data: { values: [{ a: 'x', b: 1 }] },
          mark: 'bar',
          encoding: {
            x: { field: 'a', type: 'nominal' },
            y: { field: 'b', type: 'quantitative' },
          },
        },
        {
          data: { url: 'https://evil.example/leak.csv' },
          mark: 'line',
          encoding: {
            x: { field: 'a', type: 'nominal' },
            y: { field: 'b', type: 'quantitative' },
          },
        },
      ],
    };

    expect(() => assertNoRemoteData(nestedLayerSpec)).toThrow(/layer\[1\]\.data\.url/);
    await expect(compileVegaLiteToSvg(nestedLayerSpec)).rejects.toThrow(
      /layer\[1\]\.data\.url/,
    );
  });

  it('lanza error ante una especificación mal formada', async () => {
    await expect(compileVegaLiteToSvg(null)).rejects.toThrow();
    await expect(compileVegaLiteToSvg({ mark: 'tipo-inexistente' })).rejects.toThrow();
  });
});
