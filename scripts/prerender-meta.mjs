// Post-build step: writes one HTML file per route with the correct <title>,
// meta description, canonical and Open Graph tags baked in, so search engines
// and social previews (WhatsApp, LinkedIn, X) see the right metadata without
// running JavaScript. Also writes 404.html, which Vercel serves with a real
// 404 status for unknown URLs.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const seo = JSON.parse(readFileSync(join(root, 'seo', 'routes.json'), 'utf8'));
const template = readFileSync(join(dist, 'index.html'), 'utf8');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function render(path, meta, { noindex = false } = {}) {
  const url = seo.siteUrl + (path === '/' ? '/' : path);
  const swaps = [
    [/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`],
    [/(<meta name="description" content=")[^"]*(")/, `$1${esc(meta.description)}$2`],
    [/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`],
    [/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`],
    [/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(meta.title)}$2`],
    [/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(meta.description)}$2`],
    [/(<meta name="twitter:title" content=")[^"]*(")/, `$1${esc(meta.title)}$2`],
    [/(<meta name="twitter:description" content=")[^"]*(")/, `$1${esc(meta.description)}$2`],
  ];
  let html = template;
  for (const [re, rep] of swaps) {
    if (!re.test(html)) throw new Error(`prerender-meta: pattern not found in index.html: ${re}`);
    html = html.replace(re, rep);
  }
  if (noindex) {
    html = html
      .replace(/\s*<link rel="canonical"[^>]*>/, '')
      .replace('<meta name="robots" content="index, follow" />', '<meta name="robots" content="noindex" />');
  }
  return html;
}

for (const [path, meta] of Object.entries(seo.routes)) {
  // Vercel `cleanUrls` serves /about from about.html (and redirects /about.html -> /about).
  const file = path === '/' ? join(dist, 'index.html') : join(dist, `${path.slice(1)}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, render(path, meta));
  console.log(`prerender-meta: ${path} -> ${file.replace(root + '/', '')}`);
}
writeFileSync(join(dist, '404.html'), render('/404', seo.notFound, { noindex: true }));
console.log('prerender-meta: 404 -> dist/404.html');
