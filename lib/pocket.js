// Server-only: the plates of a module, each as a standalone figure.
import 'server-only';
import { parse } from 'node-html-parser';

export function platesOf(html) {
  const root = parse(html);
  return root.querySelectorAll('figure.plate').map(fig => {
    const pb = fig.querySelector('[data-plate]'), name = pb?.getAttribute('data-plate');
    if (!name || name === 'cover') return null;
    const ch = fig.closest('[data-ch]');
    return { name, title: (fig.querySelector('.ph b')?.text || name).trim(), part: ch?.getAttribute('data-title') || '', ch: ch?.id?.slice(3) || '', html: fig.outerHTML };
  }).filter(Boolean);
}
