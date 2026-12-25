import { cp, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const publicDir = resolve('.astro-public');
await mkdir(publicDir, { recursive: true });

// Keep the published binary and discovery files at their existing URLs.
for (const path of ['assets', 'files', 'favicon.svg', 'robots.txt', 'sitemap.xml', 'CNAME', '.nojekyll']) {
  await cp(resolve(path), resolve(publicDir, path), { recursive: true, force: true });
}
