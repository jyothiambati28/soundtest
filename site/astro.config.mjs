import { defineConfig } from 'astro/config';

// Change site to your real domain before going live: it is used for canonical URLs.
export default defineConfig({
  site: 'https://example.com',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
