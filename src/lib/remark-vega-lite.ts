import { visit } from 'unist-util-visit';
import { fromHtml } from 'hast-util-from-html';
import { compileVegaLiteToSvg, isFixedLightBackground } from './vega.ts';

interface CodeNode {
  type: string;
  lang?: string | null;
  value?: string;
  position?: {
    start?: { line?: number; column?: number };
  };
  data?: Record<string, unknown>;
}

interface VegaBlockPayload {
  title?: string;
  caption?: string;
  alt: string;
  spec: Record<string, unknown>;
}

function validatePayload(raw: unknown, location: string): VegaBlockPayload {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    throw new Error(`Bloque vega-lite inválido en ${location}: el JSON raíz debe ser un objeto.`);
  }

  const record = raw as Record<string, unknown>;

  if (typeof record.alt !== 'string' || record.alt.trim().length < 5) {
    throw new Error(
      `Bloque vega-lite inválido en ${location}: el campo obligatorio "alt" debe ser una cadena descriptiva en español (mínimo 5 caracteres).`,
    );
  }

  if (typeof record.spec !== 'object' || record.spec === null || Array.isArray(record.spec)) {
    throw new Error(
      `Bloque vega-lite inválido en ${location}: falta el objeto obligatorio "spec".`,
    );
  }

  if (record.caption !== undefined && typeof record.caption !== 'string') {
    throw new Error(
      `Bloque vega-lite inválido en ${location}: "caption" debe ser una cadena de texto.`,
    );
  }

  if (record.title !== undefined && typeof record.title !== 'string') {
    throw new Error(
      `Bloque vega-lite inválido en ${location}: "title" debe ser una cadena de texto.`,
    );
  }

  return {
    title: record.title?.trim() || undefined,
    caption: record.caption?.trim() || undefined,
    alt: record.alt.trim(),
    spec: record.spec as Record<string, unknown>,
  };
}

export default function remarkVegaLite() {
  return async (tree: unknown, file: { path?: string; history?: string[] }) => {
    const filePath = file?.path ?? file?.history?.[0] ?? '<markdown>';
    const targets: CodeNode[] = [];

    visit(tree as Parameters<typeof visit>[0], 'code', (node) => {
      const codeNode = node as unknown as CodeNode;
      if (codeNode.lang === 'vega-lite') {
        targets.push(codeNode);
      }
    });

    for (const node of targets) {
      const line = node.position?.start?.line;
      const location = line ? `${filePath}:${line}` : filePath;

      let parsed: unknown;
      try {
        parsed = JSON.parse(node.value ?? '');
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        throw new Error(`JSON mal formado en bloque vega-lite (${location}): ${reason}`);
      }

      const payload = validatePayload(parsed, location);

      let svg: string;
      try {
        svg = await compileVegaLiteToSvg(payload.spec);
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        throw new Error(`Error al compilar gráfico vega-lite (${location}): ${reason}`);
      }

      const svgFragment = fromHtml(svg, { fragment: true });

      const hChildren: unknown[] = [
        {
          type: 'element',
          tagName: 'div',
          properties: {
            className: ['vega-chart__canvas'],
            role: 'img',
            'aria-label': payload.alt,
          },
          children: svgFragment.children,
        },
      ];

      if (payload.title || payload.caption) {
        const captionChildren: unknown[] = [];
        if (payload.title) {
          captionChildren.push({
            type: 'element',
            tagName: 'strong',
            properties: { className: ['vega-chart__title'] },
            children: [{ type: 'text', value: payload.title }],
          });
          if (payload.caption) {
            captionChildren.push({ type: 'text', value: ' — ' });
          }
        }
        if (payload.caption) {
          captionChildren.push({ type: 'text', value: payload.caption });
        }

        hChildren.push({
          type: 'element',
          tagName: 'figcaption',
          properties: { className: ['vega-chart__caption'] },
          children: captionChildren,
        });
      }

      const figureClasses = ['vega-chart'];
      if (isFixedLightBackground(payload.spec)) {
        figureClasses.push('vega-chart--light');
      }

      node.type = 'vegaChart';
      delete node.lang;
      delete node.value;
      node.data = {
        hName: 'figure',
        hProperties: {
          className: figureClasses,
        },
        hChildren,
      };
    }
  };
}
