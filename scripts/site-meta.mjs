// Adds everything that needs the site's public address to the built site:
// canonical link, og:url, og:image, twitter:image, the JSON-LD `url`, sitemap.xml
// and the Sitemap line of robots.txt. Runs after `expo export` (see build:web).
// The address comes from EXPO_PUBLIC_SITE_URL (environment or a .env file),
// e.g. https://example.com — without it nothing is added and a warning is printed.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const KEY = 'EXPO_PUBLIC_SITE_URL';
const MARKER = '<!-- SITE_URL_TAGS -->';

const fromEnvFiles = () => {
  for (const name of ['.env.production.local', '.env.local', '.env.production', '.env']) {
    const file = join(root, name);
    if (!existsSync(file)) continue;
    const match = readFileSync(file, 'utf8').match(new RegExp(`^${KEY}=(.*)$`, 'm'));
    if (match) return match[1].trim().replace(/^["']|["']$/g, '');
  }
  return undefined;
};

const raw = process.env[KEY] ?? fromEnvFiles();
const indexFile = join(dist, 'index.html');

/**
 * Writes index.html and a copy as 404.html. Hosts (Cloudflare Pages, Netlify,
 * GitHub Pages) answer unknown addresses with 404.html and a real 404 status —
 * so a stale file name gets an error, not the page — while the app shows its
 * not-found screen. The copy is kept out of search results.
 */
const writePages = (page) => {
  writeFileSync(indexFile, page);
  const notFound = page.replace(/\s*<link rel="canonical"[^>]*>/, '').replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex" />');
  if (!notFound.includes('content="noindex"')) throw new Error('site-meta: no robots meta in index.html to turn into noindex for 404.html');
  writeFileSync(join(dist, '404.html'), notFound);
};
let html = readFileSync(indexFile, 'utf8');

// The app's scripts and fonts must not hold up the first picture (the rooftop scene that
// public/index.html draws by itself). So in the built page:
// - the scripts stay as preload hints only (downloaded at once, at the front of the queue),
//   and public/loader/loader.js adds the real <script> tags once that picture is on screen;
// - the font preloads move onto loader.js's tag, which requests them at the same moment.
const SCRIPT_TAG = /<script src="(\/_expo\/static\/js\/web\/[^"]+)" defer><\/script>/g;
const FONT_PRELOAD = /\s*<link rel="preload" href="(\/fonts\/[^"]+)" as="font"[^>]*>/g;
const LOADER_TAG = '<script src="/loader/loader.js"></script>';
const scripts = [...html.matchAll(SCRIPT_TAG)].map((match) => match[1]);
const fonts = [...html.matchAll(FONT_PRELOAD)].map((match) => match[1]);
if (scripts.length > 0 && html.includes(LOADER_TAG)) {
  const hints = scripts.map((src) => `<link rel="preload" as="script" href="${src}" data-app />`).join('\n    ');
  html = html
    .replace(SCRIPT_TAG, '')
    .replace(FONT_PRELOAD, '')
    .replace(/(<meta name="viewport"[^>]*>)/, `$1\n    ${hints}`)
    .replace(LOADER_TAG, `<script src="/loader/loader.js" data-fonts="${fonts.join(',')}"></script>`);
} else if (scripts.length > 0) {
  console.warn('site-meta: loader.js tag not found in index.html; the app scripts were left as they are.');
}

if (!raw) {
  html = html.replace(MARKER, '');
  writePages(html);
  console.warn(`site-meta: ${KEY} is not set, so no canonical link, og:url, og:image or sitemap.xml was written.`);
  process.exit(0);
}

const site = new URL(raw);
if (site.protocol !== 'https:') {
  throw new Error(`site-meta: ${KEY} must be an https address, got ${raw}`);
}
const home = new URL('/', site).href;
const image = new URL('/og-image.png', site).href;

const tags = [
  `<link rel="canonical" href="${home}" />`,
  `<meta property="og:url" content="${home}" />`,
  `<meta property="og:image" content="${image}" />`,
  '<meta property="og:image:width" content="1200" />',
  '<meta property="og:image:height" content="630" />',
  '<meta property="og:image:alt" content="Metin Akdaş — Yazılım Geliştiricisi" />',
  `<meta name="twitter:image" content="${image}" />`,
].join('\n    ');

if (!html.includes(MARKER)) {
  throw new Error('site-meta: the SITE_URL_TAGS marker is missing from index.html');
}
html = html.replace(MARKER, tags).replace('"@type": "Person",', `"@type": "Person",\n        "url": "${home}",`);
writePages(html);

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${home}</loc>\n    <lastmod>${today}</lastmod>\n  </url>\n</urlset>\n`,
);
const robotsFile = join(dist, 'robots.txt');
writeFileSync(robotsFile, `${readFileSync(robotsFile, 'utf8').trimEnd()}\n\nSitemap: ${new URL('/sitemap.xml', site).href}\n`);
console.log(`site-meta: canonical, social tags and sitemap.xml written for ${home}`);
