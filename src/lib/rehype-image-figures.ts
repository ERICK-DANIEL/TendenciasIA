interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

function isWhitespaceText(node: HastNode): boolean {
  return node.type === 'text' && typeof node.value === 'string' && node.value.trim() === '';
}

function isBreak(node: HastNode): boolean {
  return node.type === 'element' && node.tagName === 'br';
}

function isImage(node: HastNode): boolean {
  return node.type === 'element' && node.tagName === 'img';
}

function isEmphasis(node: HastNode): boolean {
  return node.type === 'element' && node.tagName === 'em';
}

function isStandaloneImageParagraph(node: HastNode | undefined): HastNode | null {
  if (!node || node.type !== 'element' || node.tagName !== 'p') {
    return null;
  }
  const significant = (node.children ?? []).filter((child) => !isWhitespaceText(child));
  if (significant.length === 1 && isImage(significant[0]!)) {
    return significant[0]!;
  }
  return null;
}

function isCaptionParagraph(node: HastNode | undefined): HastNode[] | null {
  if (!node || node.type !== 'element' || node.tagName !== 'p') {
    return null;
  }
  const significant = (node.children ?? []).filter((child) => !isWhitespaceText(child));
  if (significant.length === 1 && isEmphasis(significant[0]!)) {
    return significant[0]!.children ?? [];
  }
  return null;
}

function extractInlineImageAndCaption(node: HastNode): {
  image: HastNode;
  captionChildren: HastNode[];
} | null {
  if (node.type !== 'element' || node.tagName !== 'p') {
    return null;
  }
  const significant = (node.children ?? []).filter(
    (child) => !isWhitespaceText(child) && !isBreak(child),
  );
  if (significant.length === 2 && isImage(significant[0]!) && isEmphasis(significant[1]!)) {
    return {
      image: significant[0]!,
      captionChildren: significant[1]!.children ?? [],
    };
  }
  return null;
}

function createEditorialFigure(image: HastNode, captionChildren: HastNode[]): HastNode {
  return {
    type: 'element',
    tagName: 'figure',
    properties: {
      className: ['editorial-figure'],
    },
    children: [
      {
        type: 'element',
        tagName: 'div',
        properties: {
          className: ['editorial-figure__media'],
        },
        children: [image],
      },
      {
        type: 'element',
        tagName: 'figcaption',
        properties: {
          className: ['editorial-figure__caption'],
        },
        children: captionChildren,
      },
    ],
  };
}

function transformChildren(children: HastNode[]): void {
  for (let i = 0; i < children.length; i += 1) {
    const current = children[i];
    if (!current) {
      continue;
    }

    // Pattern 1: ![alt](src)\n*Caption* inside the same <p>
    const inlineMatch = extractInlineImageAndCaption(current);
    if (inlineMatch) {
      children[i] = createEditorialFigure(inlineMatch.image, inlineMatch.captionChildren);
      continue;
    }

    // Pattern 2: <p><img /></p> followed by optional whitespace and <p><em>Caption</em></p>
    const standaloneImage = isStandaloneImageParagraph(current);
    if (standaloneImage) {
      let nextIdx = i + 1;
      while (nextIdx < children.length && isWhitespaceText(children[nextIdx]!)) {
        nextIdx += 1;
      }
      const captionChildren = isCaptionParagraph(children[nextIdx]);
      if (captionChildren) {
        children.splice(
          i,
          nextIdx - i + 1,
          createEditorialFigure(standaloneImage, captionChildren),
        );
        continue;
      }
    }

    if (Array.isArray(current.children) && current.tagName !== 'figure') {
      transformChildren(current.children);
    }
  }
}

export default function rehypeImageFigures() {
  return (tree: unknown) => {
    const root = tree as HastNode;
    if (Array.isArray(root.children)) {
      transformChildren(root.children);
    }
  };
}
