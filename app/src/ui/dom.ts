// Fabrique d'éléments de page. Les textes passent toujours par `textContent` : rien du contenu n'est interprété comme du HTML.
type Child = Node | string | null;
type Attributes = Readonly<Record<string, string | number | boolean | null | ((event: Event) => void)>>;

/** Élément avec ses attributs (`on…` : écouteur ; `false` ou `null` : attribut absent) et ses enfants. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attributes: Attributes = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (typeof value === 'function') element.addEventListener(name.slice(2), value);
    else if (value === true) element.setAttribute(name, '');
    else if (value !== false && value !== null) element.setAttribute(name, String(value));
  }
  element.append(...children.filter((c): c is Node | string => c !== null));
  return element;
}
/** N'écrit que si le texte change : appelé à chaque image. */
export function setText(element: HTMLElement, text: string): void { if (element.textContent !== text) element.textContent = text; }
