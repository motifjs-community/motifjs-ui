import { loose } from './draw-parts';

/** Saves text as a file through a link the browser downloads; the link needs no place in the page. */
export function saveText(text: string, fileName: string, type: string) {
  if (typeof URL.createObjectURL !== 'function') return;
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = loose<HTMLAnchorElement>('a');
  link.attr.add({ href: url, download: fileName, click: true });
  void link.dispose();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
