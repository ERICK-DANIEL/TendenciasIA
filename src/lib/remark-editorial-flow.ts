import { visit } from 'unist-util-visit';

interface CodeNode {
  type: string;
  lang?: string | null;
  value?: string;
  position?: {
    start?: { line?: number; column?: number };
  };
  data?: Record<string, unknown>;
}

interface FlowStep {
  readonly number?: string;
  readonly kicker?: string;
  readonly title: string;
  readonly summary: string;
  readonly meta?: string;
  readonly highlight?: boolean;
}

const FLOW_VARIANTS = ['cards', 'pipeline', 'timeline', 'split', 'metrics'] as const;
type FlowVariant = (typeof FLOW_VARIANTS)[number];

interface FlowPayload {
  readonly label?: string;
  readonly variant: FlowVariant;
  readonly steps: readonly FlowStep[];
}

function validateFlowPayload(raw: unknown, location: string): FlowPayload {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    throw new Error(
      `Bloque flow inválido en ${location}: el JSON raíz debe ser un objeto.`,
    );
  }

  const record = raw as Record<string, unknown>;
  if (!Array.isArray(record.steps) || record.steps.length < 2 || record.steps.length > 4) {
    throw new Error(
      `Bloque flow inválido en ${location}: "steps" debe contener entre 2 y 4 tarjetas.`,
    );
  }

  const steps: FlowStep[] = record.steps.map((item, idx) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      throw new Error(
        `Bloque flow inválido en ${location}: el paso #${idx + 1} debe ser un objeto.`,
      );
    }
    const step = item as Record<string, unknown>;
    if (typeof step.title !== 'string' || step.title.trim().length < 2) {
      throw new Error(
        `Bloque flow inválido en ${location}: falta "title" válido en el paso #${idx + 1}.`,
      );
    }
    if (typeof step.summary !== 'string' || step.summary.trim().length < 5) {
      throw new Error(
        `Bloque flow inválido en ${location}: falta "summary" válido en el paso #${idx + 1}.`,
      );
    }

    return {
      number:
        typeof step.number === 'string' && step.number.trim()
          ? step.number.trim()
          : String(idx + 1).padStart(2, '0'),
      kicker:
        typeof step.kicker === 'string' && step.kicker.trim()
          ? step.kicker.trim()
          : undefined,
      title: step.title.trim(),
      summary: step.summary.trim(),
      meta:
        typeof step.meta === 'string' && step.meta.trim()
          ? step.meta.trim()
          : undefined,
      highlight: step.highlight === true,
    };
  });

  let variant: FlowVariant = 'cards';
  if (record.variant !== undefined) {
    if (
      typeof record.variant !== 'string' ||
      !FLOW_VARIANTS.includes(record.variant as FlowVariant)
    ) {
      throw new Error(
        `Bloque flow inválido en ${location}: "variant" debe ser uno de ${FLOW_VARIANTS.join(', ')}.`,
      );
    }
    variant = record.variant as FlowVariant;
  }

  return {
    label:
      typeof record.label === 'string' && record.label.trim()
        ? record.label.trim()
        : undefined,
    variant,
    steps,
  };
}

function textNode(value: string) {
  return { type: 'text', value };
}

function el(
  tagName: string,
  properties: Record<string, unknown>,
  children: unknown[] = [],
) {
  return {
    type: 'element',
    tagName,
    properties,
    children,
  };
}

export default function remarkEditorialFlow() {
  return (tree: unknown, file: { path?: string; history?: string[] }) => {
    const filePath = file?.path ?? file?.history?.[0] ?? '<markdown>';
    const targets: CodeNode[] = [];

    visit(tree as Parameters<typeof visit>[0], 'code', (node) => {
      const codeNode = node as unknown as CodeNode;
      if (codeNode.lang === 'flow') {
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
        throw new Error(`JSON mal formado en bloque flow (${location}): ${reason}`);
      }

      const payload = validateFlowPayload(parsed, location);

      const listItems = payload.steps.map((step, index) => {
        const cardClasses = ['editorial-flow__card'];
        if (step.highlight) {
          cardClasses.push('editorial-flow__card--highlight');
        }

        const headerChildren: unknown[] = [
          el('span', { className: ['editorial-flow__num'] }, [
            textNode(step.number ?? String(index + 1).padStart(2, '0')),
          ]),
        ];

        if (step.kicker) {
          headerChildren.push(
            el('span', { className: ['editorial-flow__kicker'] }, [
              textNode(step.kicker),
            ]),
          );
        }

        const bodyChildren: unknown[] = [
          el(
            'span',
            {
              className: ['editorial-flow__ghost'],
              'aria-hidden': 'true',
            },
            [textNode(step.number ?? String(index + 1).padStart(2, '0'))],
          ),
          el('div', { className: ['editorial-flow__head'] }, headerChildren),
          el('p', { className: ['editorial-flow__title'] }, [
            textNode(step.title),
          ]),
          el('p', { className: ['editorial-flow__summary'] }, [
            textNode(step.summary),
          ]),
        ];

        if (step.meta) {
          bodyChildren.push(
            el('span', { className: ['editorial-flow__meta'] }, [
              textNode(step.meta),
            ]),
          );
        }

        return el(
          'li',
          {
            className: cardClasses,
            'data-step-index': String(index + 1),
          },
          bodyChildren,
        );
      });

      node.type = 'editorialFlow';
      delete node.lang;
      delete node.value;
      node.data = {
        hName: 'ol',
        hProperties: {
          className: [
            'editorial-flow',
            `editorial-flow--${payload.variant}`,
            `editorial-flow--cols-${payload.steps.length}`,
          ],
          'aria-label': payload.label ?? 'Flujo de pasos',
        },
        hChildren: listItems,
      };
    }
  };
}
