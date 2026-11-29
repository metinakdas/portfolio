// Serves the production build (dist/) locally the way a real static host does:
// text files compressed (brotli or gzip), hashed files cached for a year, and
// the security headers from public/_headers on the page. `expo serve` sends
// everything uncompressed, which makes local speed tests look far worse than
// the deployed site. Usage: node scripts/preview-server.mjs [port]
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const port = Number(process.argv[2] ?? process.env.PORT ?? 8090);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.wasm': 'application/wasm',
  '.riv': 'application/octet-stream',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
};
/** Worth compressing; pictures, fonts and video already are. */
const COMPRESSIBLE = new Set(['.html', '.js', '.json', '.css', '.svg', '.txt', '.xml', '.wasm', '.riv']);

if (!existsSync(join(root, 'index.html'))) {
  console.error('preview: dist/ is missing. Run "npm run build:web" first.');
  process.exit(1);
}

// The page-wide headers of public/_headers (the block under "/*").
const pageHeaders = [];
const headersFile = join(root, '_headers');
if (existsSync(headersFile)) {
  let isPageBlock = false;
  for (const line of readFileSync(headersFile, 'utf8').split(/\r?\n/)) {
    if (!line.startsWith(' ')) {
      isPageBlock = line.trim() === '/*';
    } else if (isPageBlock) {
      const at = line.indexOf(':');
      const name = line.slice(0, at).trim();
      // Plain http on localhost: these two would break or mean nothing here.
      if (name === 'Strict-Transport-Security') continue;
      pageHeaders.push([name, line.slice(at + 1).trim().replace(/;?\s*upgrade-insecure-requests/, '')]);
    }
  }
}

const cacheControl = (path) => {
  if (path.startsWith('/_expo/static/') || path.startsWith('/assets/')) return 'public, max-age=31536000, immutable';
  if (/^\/(fonts|animations|hero)\//.test(path)) return 'public, max-age=604800';
  return 'no-cache';
};

/** Compressed copies, made once per file and encoding. */
const compressed = new Map();
const compress = (file, encoding) => {
  // Keyed by the file's change time too, so a rebuild is picked up without restarting.
  const key = `${encoding}:${file}:${statSync(file).mtimeMs}`;
  if (!compressed.has(key)) {
    const data = readFileSync(file);
    compressed.set(key, encoding === 'br' ? brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 9 } }) : gzipSync(data, { level: 9 }));
  }
  return compressed.get(key);
};

createServer((request, response) => {
  let path;
  try {
    path = decodeURIComponent((request.url ?? '/').split('?')[0]);
  } catch {
    path = '/';
  }
  let file = normalize(join(root, path));
  let status = 200;
  // Never outside dist/; unknown paths get the app with a 404 status, as on the host (404.html, see site-meta.mjs).
  if (!file.startsWith(root + sep) || !existsSync(file) || !statSync(file).isFile()) {
    const notFound = join(root, '404.html');
    const isHome = path === '/' || path === '/index.html';
    file = !isHome && existsSync(notFound) ? notFound : join(root, 'index.html');
    status = file === notFound ? 404 : 200;
  }
  const extension = extname(file);
  const isPage = extension === '.html';
  const headers = { 'Content-Type': TYPES[extension] ?? 'application/octet-stream', 'Cache-Control': isPage ? 'no-cache' : cacheControl(path) };
  if (isPage) {
    for (const [name, value] of pageHeaders) headers[name] = value;
  }

  const accepts = String(request.headers['accept-encoding'] ?? '');
  if (COMPRESSIBLE.has(extension)) {
    const encoding = /\bbr\b/.test(accepts) ? 'br' : /\bgzip\b/.test(accepts) ? 'gzip' : null;
    headers.Vary = 'Accept-Encoding';
    if (encoding) {
      const body = compress(file, encoding);
      response.writeHead(status, { ...headers, 'Content-Encoding': encoding, 'Content-Length': body.length });
      response.end(request.method === 'HEAD' ? undefined : body);
      return;
    }
  }

  const { size } = statSync(file);
  headers['Accept-Ranges'] = 'bytes';
  // Video players ask for parts of the file.
  const range = /^bytes=(\d*)-(\d*)$/.exec(String(request.headers.range ?? ''));
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start <= end && start < size) {
      response.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 });
      createReadStream(file, { start, end }).pipe(response);
      return;
    }
  }
  response.writeHead(status, { ...headers, 'Content-Length': size });
  if (request.method === 'HEAD') {
    response.end();
  } else {
    createReadStream(file).pipe(response);
  }
}).listen(port, () => {
  console.log(`preview: production build on http://localhost:${port} (compressed, like a real host)`);
});
