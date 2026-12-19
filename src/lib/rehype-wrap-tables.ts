import { visit } from 'unist-util-visit';

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

function extractText(node: HastNode): string {
  if (node.type === 'text' && typeof node.value === 'string') {
    return node.value;
  }
  if (!Array.isArray(node.children)) {
    return '';
  }
  return node.children.map(extractText).join('');
}

function findPrecedingHeadingText(
  siblings: HastNode[],
  tableIndex: number,
): string | null {
  for (let i = tableIndex - 1; i >= 0; i -= 1) {
    const candidate = siblings[i];
    if (
      candidate?.type === 'element' &&
      candidate.tagName &&
      /^h[2-6]$/.test(candidate.tagName)
    ) {
      const text = extractText(candidate).replace(/\s+/g, ' ').trim();
      if (text.length > 0) {
        return text;
      }
    }
  }
  return null;
}

function addTableHeaderScopes(tableNode: HastNode): void {
  const children = tableNode.children ?? [];
  for (const section of children) {
    if (section.type !== 'element') {
      continue;
    }
    const defaultScope = section.tagName === 'thead' ? 'col' : 'row';
    visit(section as Parameters<typeof visit>[0], 'element', (cellNode: unknown) => {
      const cell = cellNode as HastNode;
      if (cell.tagName !== 'th') {
        return;
      }
      cell.properties = cell.properties ?? {};
      if (!cell.properties.scope) {
        cell.properties.scope = defaultScope;
      }
    });
  }
}

export default function rehypeWrapTables() {
  return (tree: unknown) => {
    visit(
      tree as Parameters<typeof visit>[0],
      'element',
      (node: unknown, index: number | undefined, parent: unknown) => {
        const element = node as HastNode;
        const parentNode = parent as HastNode | undefined;

        if (
          element.tagName !== 'table' ||
          typeof index !== 'number' ||
          !parentNode ||
          !Array.isArray(parentNode.children)
        ) {
          return;
        }

        const parentClasses = Array.isArray(parentNode.properties?.className)
          ? parentNode.properties.className
          : [];
        if (parentNode.tagName === 'div' && parentClasses.includes('table-scroll')) {
          return;
        }

        addTableHeaderScopes(element);

        const headingText = findPrecedingHeadingText(parentNode.children, index);
        const captionText = headingText
          ? `Tabla: ${headingText}`
          : 'Tabla comparativa de datos';

        element.children = element.children ?? [];
        const hasCaption = element.children.some(
          (child) => child.type === 'element' && child.tagName === 'caption',
        );
        if (!hasCaption) {
          element.children.unshift({
            type: 'element',
            tagName: 'caption',
            properties: {
              className: ['sr-only'],
            },
            children: [
              {
                type: 'text',
                value: captionText,
              },
            ],
          });
        }

        parentNode.children[index] = {
          type: 'element',
          tagName: 'div',
          properties: {
            className: ['table-scroll'],
            tabIndex: 0,
            role: 'region',
            'aria-label': captionText,
          },
          children: [element],
        };
      },
    );
  };
}
