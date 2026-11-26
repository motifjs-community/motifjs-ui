/** An XML document with one element per line, indented, for reading; text stays escaped. */
export function prettyXml(xml: string): string {
  const declaration = xml.startsWith('<?xml') ? `${xml.slice(0, xml.indexOf('?>') + 2)}\n` : '';
  const root = new DOMParser().parseFromString(xml, 'text/xml').documentElement;
  return declaration + writeElement(root, 0);
}

function writeElement(element: Element, depth: number): string {
  const pad = '  '.repeat(depth);
  const attributes = Array.from(element.attributes)
    .map((a) => ` ${a.name}="${escapeXml(a.value)}"`)
    .join('');
  const name = element.tagName;
  if (element.firstElementChild) {
    const children = Array.from(element.children)
      .map((c) => writeElement(c, depth + 1))
      .join('\n');
    return `${pad}<${name}${attributes}>\n${children}\n${pad}</${name}>`;
  }
  if (!element.childNodes.length) return `${pad}<${name}${attributes}/>`;
  return `${pad}<${name}${attributes}>${escapeXml(element.textContent ?? '')}</${name}>`;
}

function escapeXml(text: string): string {
  return text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
}
