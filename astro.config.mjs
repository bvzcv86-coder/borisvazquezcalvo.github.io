import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://borisvazquezcalvo.com',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  publicDir: './.astro-public',
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
});
