import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const sitemap = readFileSync(resolve(root, 'sitemap.xml'), 'utf8');

export const routes = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)]
  .map(([, address]) => new URL(address).pathname);

function requiredMatch(source: string, pattern: RegExp, label: string) {
  const match = source.match(pattern);
  if (!match) throw new Error(`Missing ${label} in published source`);
  return match[1];
}

export function publishedPage(path: string) {
  if (!routes.includes(path)) throw new Error(`Unknown published route: ${path}`);
  const source = readFileSync(resolve(root, path.slice(1), 'index.html'), 'utf8');
  return {
    head: requiredMatch(source, /<head>([\s\S]*?)<\/head>/i, path + ' head'),
    bodyClass: source.match(/<body\s+class="([^"]+)"/i)?.[1],
    main: requiredMatch(source, /(<main\b[^>]*>[\s\S]*?<\/main>)/i, path + ' main')
      .replace(/<a(?=\s+[^>]*\bhref="\/files\/)/g, '<a data-astro-reload'),
    footer: requiredMatch(source, /(<footer\b[^>]*>[\s\S]*?<\/footer>)/i, path + ' footer'),
  };
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char] ?? char));
}
