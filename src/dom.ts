export type Child = Node | string;

export function el(tag: string, className = '', children: Child[] = []): HTMLElement {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
}
