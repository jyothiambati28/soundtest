// On Cloudflare Pages (CF_PAGES is set there), remove the mock pages from the
// built site so they are never public. Local builds keep them.
import { readdirSync, rmSync } from 'node:fs';
if (process.env.CF_PAGES) {
  const gone = readdirSync('dist').filter((n) => n.startsWith('mock-'));
  for (const n of gone) rmSync('dist/' + n, { recursive: true, force: true });
  console.log('Removed ' + gone.length + ' mock pages from the live build.');
}
