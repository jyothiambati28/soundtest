import { defineConfig } from 'astro/config';

// The site's public address, used for canonical URLs.
export default defineConfig({
  site: 'https://soundtest.dev',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
