// Small local server for the sound test pages. Run: node serve.js  (then open http://localhost:5173/mic-test)
const http = require('http'), fs = require('fs'), path = require('path');
const root = __dirname, port = 5173;
const alias = { '/': 'index.html', '/speaker-test': 'speaker-v2.html' };
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]).replace(/\/+$/, '') || '/';
  const tries = alias[u] ? [alias[u]] : [u.slice(1), u.slice(1) + '.html'];
  for (const t of tries) {
    const f = path.join(root, t);
    if (f.startsWith(root) && fs.existsSync(f) && fs.statSync(f).isFile()) {
      res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
      return fs.createReadStream(f).pipe(res);
    }
  }
  res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('Not found');
}).listen(port, '127.0.0.1', () => console.log('Sound test pages on http://localhost:' + port));
