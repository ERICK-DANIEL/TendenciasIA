import { visit } from 'unist-util-visit';

interface HastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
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

        parentNode.children[index] = {
          type: 'element',
          tagName: 'div',
          properties: {
            className: ['table-scroll'],
            tabIndex: 0,
            role: 'region',
            'aria-label': 'Tabla de datos',
          },
          children: [element],
        };
      },
    );
  };
}
