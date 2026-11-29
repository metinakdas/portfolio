// Copies the Rive runtime's WebAssembly file into public/ so the site serves it
// itself instead of the runtime fetching it from a public CDN (unpkg.com).
// Runs before `start` and `build:web`, so the file always matches the installed
// @rive-app/canvas version.
import { copyFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const source = join(dirname(require.resolve('@rive-app/canvas/package.json')), 'rive.wasm');
const target = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'rive', 'rive.wasm');

mkdirSync(dirname(target), { recursive: true });
copyFileSync(source, target);
console.log(`rive.wasm copied to ${target}`);

// The hero's rooftop poster is the page's largest first-view image. A copy with
// a fixed name lets public/index.html preload it before any JavaScript runs
// (bundled assets get a content hash in their name, which the HTML cannot know).
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const poster = join(root, 'public', 'hero', 'scene-poster.webp');
mkdirSync(dirname(poster), { recursive: true });
copyFileSync(join(root, 'assets', 'images', 'hero', 'scene-poster.webp'), poster);
console.log(`hero poster copied to ${poster}`);
