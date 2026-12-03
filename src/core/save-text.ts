import { loose } from './draw-parts';

/** Saves text as a file through a link the browser downloads; the link needs no place in the page. */
export function saveText(text: string, fileName: string, type: string) {
  saveFile(new Blob([text], { type }), fileName);
}

/**
 * Saves a file through a link the browser downloads: the file itself, or its address. A browser saves from an address
 * of the page's own site; one of another site opens where `target` says (by default a new tab).
 */
export function saveFile(file: Blob | string, fileName: string, target = '_blank') {
  const own = typeof file === 'string' ? null : typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : null;
  const href = typeof file === 'string' ? file : own;
  if (!href) return;
  const link = loose<HTMLAnchorElement>('a');
  link.attr.add(own ? { href, download: fileName } : { href, download: fileName, target, rel: 'noopener noreferrer' });
  link.attr.add({ click: true });
  void link.dispose();
  if (own) setTimeout(() => URL.revokeObjectURL(own), 1000);
}
