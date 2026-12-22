import * as vega from 'vega';
import * as vegaLite from 'vega-lite';
import type { TopLevelSpec } from 'vega-lite';

const DEFAULT_CHART_WIDTH = 560;
const CONTAINER_KEYS = ['layer', 'hconcat', 'vconcat', 'concat', 'facet', 'repeat', 'spec'] as const;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function assertNoRemoteData(node: unknown, currentPath = 'spec'): void {
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) {
      assertNoRemoteData(node[i], `${currentPath}[${i}]`);
    }
    return;
  }

  if (!isPlainObject(node)) {
    return;
  }

  if ('data' in node && isPlainObject(node.data)) {
    if ('url' in node.data && node.data.url !== undefined) {
      throw new Error(
        `Fuente remota bloqueada en "${currentPath}.data.url": solo se permiten datos declarativos locales (data.values).`,
      );
    }
  }

  if ('datasets' in node && isPlainObject(node.datasets)) {
    for (const [datasetName, datasetVal] of Object.entries(node.datasets)) {
      if (isPlainObject(datasetVal) && 'url' in datasetVal && datasetVal.url !== undefined) {
        throw new Error(
          `Fuente remota bloqueada en "${currentPath}.datasets.${datasetName}.url": solo se permiten datos declarativos locales.`,
        );
      }
      assertNoRemoteData(datasetVal, `${currentPath}.datasets.${datasetName}`);
    }
  }

  if ('transform' in node && Array.isArray(node.transform)) {
    for (let i = 0; i < node.transform.length; i++) {
      const step = node.transform[i];
      if (
        isPlainObject(step) &&
        isPlainObject(step.from) &&
        isPlainObject(step.from.data) &&
        'url' in step.from.data &&
        step.from.data.url !== undefined
      ) {
        throw new Error(
          `Fuente remota bloqueada en "${currentPath}.transform[${i}].from.data.url": solo se permiten datos declarativos locales.`,
        );
      }
      assertNoRemoteData(step, `${currentPath}.transform[${i}]`);
    }
  }

  for (const key of CONTAINER_KEYS) {
    if (key in node) {
      assertNoRemoteData(node[key], `${currentPath}.${key}`);
    }
  }
}

function normalizeWidthsRecursively(node: Record<string, unknown>): void {
  if (node.width === 'container') {
    node.width = DEFAULT_CHART_WIDTH;
  }

  for (const key of CONTAINER_KEYS) {
    const child = node[key];
    if (Array.isArray(child)) {
      for (const item of child) {
        if (isPlainObject(item)) {
          normalizeWidthsRecursively(item);
        }
      }
    } else if (isPlainObject(child)) {
      normalizeWidthsRecursively(child);
    }
  }
}

function isMultiViewComposition(spec: Record<string, unknown>): boolean {
  return (
    'hconcat' in spec ||
    'vconcat' in spec ||
    'concat' in spec ||
    'facet' in spec ||
    'repeat' in spec
  );
}

const blockedLoader = {
  load: () => {
    throw new Error('Carga de recursos externos bloqueada durante compilación Vega-Lite.');
  },
  http: () => {
    throw new Error('Peticiones HTTP bloqueadas durante compilación Vega-Lite.');
  },
  file: () => {
    throw new Error('Lectura de archivos en disco bloqueada durante compilación Vega-Lite.');
  },
  sanitize: () => {
    throw new Error('Resolución de URI bloqueada durante compilación Vega-Lite.');
  },
};

export function isFixedLightBackground(spec: Record<string, unknown>): boolean {
  if (typeof spec.background !== 'string') {
    return false;
  }
  const normalized = spec.background.trim().toLowerCase();
  return normalized === '#fff' || normalized === '#ffffff' || normalized === 'white';
}

export async function compileVegaLiteToSvg(rawSpec: unknown): Promise<string> {
  if (!isPlainObject(rawSpec)) {
    throw new Error('La especificación Vega-Lite debe ser un objeto JSON válido.');
  }

  assertNoRemoteData(rawSpec);

  const normalizedSpec = structuredClone(rawSpec);
  normalizeWidthsRecursively(normalizedSpec);

  const isMultiView = isMultiViewComposition(normalizedSpec);

  if (!isMultiView) {
    if (
      typeof normalizedSpec.width !== 'number' ||
      !Number.isFinite(normalizedSpec.width) ||
      normalizedSpec.width <= 0
    ) {
      normalizedSpec.width = DEFAULT_CHART_WIDTH;
    }

    if (!('autosize' in normalizedSpec)) {
      normalizedSpec.autosize = {
        type: typeof normalizedSpec.height === 'number' ? 'fit' : 'fit-x',
        contains: 'padding',
      };
    }
  }

  const fixedLight = isFixedLightBackground(normalizedSpec);

  if (!('background' in normalizedSpec)) {
    normalizedSpec.background = 'transparent';
  }

  const existingConfig = isPlainObject(normalizedSpec.config)
    ? normalizedSpec.config
    : {};
  const existingAxis = isPlainObject(existingConfig.axis)
    ? existingConfig.axis
    : {};
  const existingTitle = isPlainObject(existingConfig.title)
    ? existingConfig.title
    : {};
  const existingView = isPlainObject(existingConfig.view)
    ? existingConfig.view
    : {};

  const existingLegend = isPlainObject(existingConfig.legend)
    ? existingConfig.legend
    : {};

  const defaultInk = fixedLight ? '#0f172a' : 'var(--chart-ink)';
  const defaultLabel = fixedLight ? '#1e293b' : 'var(--chart-ink)';
  const defaultSubtitle = fixedLight ? '#475569' : 'var(--chart-ink-muted)';
  const defaultAxis = fixedLight ? '#94a3b8' : 'var(--chart-axis)';
  const defaultGrid = fixedLight ? '#e2e8f0' : 'var(--chart-grid)';

  normalizedSpec.config = {
    ...existingConfig,
    font:
      typeof existingConfig.font === 'string'
        ? existingConfig.font
        : 'Instrument Sans, system-ui, -apple-system, sans-serif',
    axis: {
      labelColor: defaultLabel,
      titleColor: defaultInk,
      gridColor: defaultGrid,
      domainColor: defaultAxis,
      tickColor: defaultAxis,
      labelFontSize: 13,
      titleFontSize: 14,
      labelLimit: 0,
      labelPadding: 8,
      ...existingAxis,
    },
    legend: {
      orient: 'top',
      direction: 'horizontal',
      titleColor: defaultInk,
      labelColor: defaultLabel,
      labelFontSize: 13,
      titleFontSize: 13,
      ...existingLegend,
    },
    title: {
      color: defaultInk,
      subtitleColor: defaultSubtitle,
      fontSize: 16,
      fontWeight: 700,
      anchor: 'start',
      ...existingTitle,
    },
    view: {
      stroke: 'transparent',
      ...existingView,
    },
  };

  let vgSpec: vega.Spec;
  try {
    const compiled = vegaLite.compile(normalizedSpec as unknown as TopLevelSpec);
    vgSpec = compiled.spec;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Error al compilar especificación Vega-Lite: ${message}`);
  }

  const view = new vega.View(vega.parse(vgSpec), {
    renderer: 'none',
    loader: blockedLoader as unknown as vega.Loader,
  });

  let svg: string;
  try {
    svg = await view.toSVG();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Error al renderizar SVG desde Vega: ${message}`);
  } finally {
    view.finalize();
  }

  if (!/<svg\b/i.test(svg) || !/\bviewBox="[^"]+"/i.test(svg)) {
    throw new Error('El SVG compilado por Vega-Lite no contiene un elemento <svg> válido con viewBox.');
  }

  if (/<script\b/i.test(svg) || /\son[a-z]+\s*=/i.test(svg)) {
    throw new Error('El SVG compilado contiene scripts o manejadores de eventos no permitidos.');
  }

  return svg;
}
