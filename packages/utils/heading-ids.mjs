/** Retain original heading fragments, including anchors parsed as Markdown emphasis. */
export function officialHeadingIds() {
  return (tree, file) => {
    const source = file?.toString();

    /** Remove only the source suffix, retaining the heading's original inline AST. */
    function stripAnchor(node) {
      const start = node.position?.start.offset;
      const end = node.position?.end.offset;
      if (source !== undefined && start !== undefined && end !== undefined) {
        const match = source.slice(start, end).match(/\s*\{#([^\s{}]+)\}\s*$/u);
        if (match) {
          const boundary = start + match.index;
          node.children = node.children.filter(child => (child.position?.start.offset ?? boundary) < boundary);
          const tail = node.children.at(-1);
          if (tail?.type === 'text' && tail.position?.end.offset > boundary) {
            // A Markdown parser may split the anchor at underscores into inline emphasis.
            tail.value = tail.value.replace(/\s*\{#.*$/u, '').trimEnd();
            if (!tail.value) node.children.pop();
          }
          return match[1];
        }
      }

      const tail = node.children.at(-1);
      const match = tail?.type === 'text' && tail.value.match(/\s*\{#([^\s{}]+)\}\s*$/u);
      if (!match) return undefined;
      tail.value = tail.value.slice(0, match.index);
      if (!tail.value) node.children.pop();
      return match[1];
    }

    function walk(node) {
      if (node.type === 'heading') {
        const id = stripAnchor(node);
        if (id) {
          node.data ??= {};
          node.data.hProperties ??= {};
          node.data.hProperties.id = id;
        }
      }
      node.children?.forEach(walk);
    }

    walk(tree);
  };
}

