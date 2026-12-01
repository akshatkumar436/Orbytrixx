// Post-build step. For every route it writes an HTML file that already holds:
//  - the full page content, rendered by React at build time, so search engines
//    and AI crawlers (which often don't run JavaScript) can read every page;
//  - the right <title>, description, canonical and social tags;
//  - structured data (organisation, page, breadcrumbs, services, FAQ).
// It also writes 404.html (served by Vercel with a real 404 status),
// sitemap.xml and llms.txt, and checks the CSP hash of the inline intro script.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const serverDir = join(root, 'dist-server');
const seo = JSON.parse(readFileSync(join(root, 'seo', 'routes.json'), 'utf8'));
const template = readFileSync(join(dist, 'index.html'), 'utf8');
const { render, services, faqs } = await import(pathToFileURL(join(serverDir, 'entry-server.js')).href);

const SITE = seo.siteUrl;
const ORG_ID = `${SITE}/#organization`;
const SITE_ID = `${SITE}/#website`;
const today = new Date().toISOString().slice(0, 10);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const urlFor = (path) => SITE + (path === '/' ? '/' : path);

// ---------- Structured data ----------

const organization = {
  '@type': 'ProfessionalService',
  '@id': ORG_ID,
  name: 'Orbytrixx',
  url: `${SITE}/`,
  logo: { '@type': 'ImageObject', url: `${SITE}/icon-512.png`, width: 512, height: 512 },
  image: `${SITE}${seo.ogImage}`,
  description:
    'Digital studio in Greater Noida, India, building websites and web apps, AI chatbots and voice assistants, and running digital marketing, video and AI ads, graphic design, data analysis and martech for growing businesses in India and worldwide.',
  foundingDate: '2025-12-24',
  email: 'contact@orbytrixx.com',
  telephone: '+91-7488932243',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Greater Noida',
    addressRegion: 'Uttar Pradesh',
    addressCountry: 'IN',
  },
  areaServed: 'Worldwide',
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'sales',
    email: 'contact@orbytrixx.com',
    telephone: '+91-7488932243',
    url: `${SITE}/contact`,
    availableLanguage: 'English',
  },
  knowsAbout: [
    'Web development',
    'Website design',
    'AI chatbots',
    'AI voice assistants',
    'Digital marketing',
    'Search engine optimisation',
    'Google Ads',
    'Meta Ads',
    'Video editing',
    'AI ad creatives',
    'Graphic design',
    'Brand identity',
    'Data analysis',
    'Google Analytics 4',
    'Marketing automation',
    'CRM integration',
  ],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Services',
    itemListElement: services.map((s) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: s.title, description: s.summary, url: `${SITE}/services#${s.slug}` },
    })),
  },
  sameAs: [
    'https://www.linkedin.com/company/144041057/',
    'https://x.com/orbytrixx',
    'https://www.instagram.com/orbytrixx/',
    'https://github.com/orbytrixx',
  ],
};

const website = {
  '@type': 'WebSite',
  '@id': SITE_ID,
  url: `${SITE}/`,
  name: 'Orbytrixx',
  publisher: { '@id': ORG_ID },
  inLanguage: 'en',
};

const PAGE_TYPE = { '/about': 'AboutPage', '/contact': 'ContactPage', '/services': 'CollectionPage' };
const CRUMB = {
  '/services': 'Services',
  '/about': 'About',
  '/why-us': 'Why us',
  '/careers': 'Careers',
  '/contact': 'Contact',
  '/privacy': 'Privacy policy',
};

function structuredData(path, meta) {
  const url = urlFor(path);
  const graph = [organization, website];
  const page = {
    '@type': PAGE_TYPE[path] ?? 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: meta.title,
    description: meta.description,
    isPartOf: { '@id': SITE_ID },
    about: { '@id': ORG_ID },
    inLanguage: 'en',
  };
  graph.push(page);

  if (CRUMB[path]) {
    page.breadcrumb = { '@id': `${url}#breadcrumb` };
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: CRUMB[path], item: url },
      ],
    });
  }

  if (path === '/') {
    // Matches the "Common questions" section on the page, word for word.
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }

  if (path === '/services') {
    page.mainEntity = {
      '@type': 'ItemList',
      itemListElement: services.map((s, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'Service',
          '@id': `${SITE}/services#${s.slug}`,
          name: s.title,
          description: s.desc,
          serviceType: s.title,
          url: `${SITE}/services#${s.slug}`,
          provider: { '@id': ORG_ID },
          areaServed: 'Worldwide',
        },
      })),
    };
  }

  // "</" inside JSON would end the script tag early
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

// ---------- Pages ----------

async function page(path, meta, { noindex = false } = {}) {
  const url = urlFor(path);
  const swaps = [
    [/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`],
    [/(<meta name="description" content=")[^"]*(")/, `$1${esc(meta.description)}$2`],
    [/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`],
    [/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`],
    [/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(meta.title)}$2`],
    [/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(meta.description)}$2`],
    [/(<meta name="twitter:title" content=")[^"]*(")/, `$1${esc(meta.title)}$2`],
    [/(<meta name="twitter:description" content=")[^"]*(")/, `$1${esc(meta.description)}$2`],
    [/<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => `<script type="application/ld+json">${structuredData(path, meta)}</script>`],
    [/<div id="root"><\/div>/, () => `<div id="root">${body}</div>`],
  ];
  const body = await render(path === '/404' ? '/this-page-does-not-exist' : path);
  if (!body.includes('<h1')) throw new Error(`prerender: ${path} rendered without an <h1>`);
  if (/<script[\s>]/.test(body) || body.includes('<div hidden')) {
    throw new Error(`prerender: ${path} has streamed chunks or inline scripts; the CSP would block them`);
  }
  let html = template;
  for (const [re, rep] of swaps) {
    if (!re.test(html)) throw new Error(`prerender: pattern not found in index.html: ${re}`);
    html = html.replace(re, rep);
  }
  if (noindex) {
    html = html
      .replace(/\s*<link rel="canonical"[^>]*>/, '')
      .replace('<meta name="robots" content="index, follow" />', '<meta name="robots" content="noindex" />')
      .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '');
  }
  return html;
}

for (const [path, meta] of Object.entries(seo.routes)) {
  // Vercel `cleanUrls` serves /about from about.html (and redirects /about.html -> /about).
  const file = path === '/' ? join(dist, 'index.html') : join(dist, `${path.slice(1)}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, await page(path, meta));
  console.log(`prerender: ${path} -> ${file.replace(root + '/', '')}`);
}
writeFileSync(join(dist, '404.html'), await page('/404', seo.notFound, { noindex: true }));
console.log('prerender: 404 -> dist/404.html');

// ---------- sitemap.xml ----------

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...Object.keys(seo.routes).map((p) => `  <url><loc>${urlFor(p)}</loc><lastmod>${today}</lastmod></url>`),
  '</urlset>',
  '',
].join('\n');
writeFileSync(join(dist, 'sitemap.xml'), sitemap);
console.log('prerender: sitemap.xml');

// ---------- llms.txt (a plain summary for AI tools, see llmstxt.org) ----------

const pageLinks = Object.entries(seo.routes)
  .filter(([p]) => p !== '/')
  .map(([p, m]) => `- [${CRUMB[p]}](${urlFor(p)}): ${m.description}`);
const llms = [
  '# Orbytrixx',
  '',
  `> ${organization.description}`,
  '',
  'Founded on 24 December 2025 in Greater Noida, Uttar Pradesh, India, by two engineers.',
  'Email: contact@orbytrixx.com. Phone: +91 74889 32243. Start a project: https://www.orbytrixx.com/contact',
  '',
  '## Services',
  '',
  ...services.map((s) => `- [${s.title}](${SITE}/services#${s.slug}): ${s.desc}`),
  '',
  '## Pages',
  '',
  `- [Home](${SITE}/): ${seo.routes['/'].description}`,
  ...pageLinks,
  '',
  '## Common questions',
  '',
  ...faqs.flatMap((f) => [`### ${f.q}`, '', f.a, '']),
].join('\n');
writeFileSync(join(dist, 'llms.txt'), llms);
console.log('prerender: llms.txt');

// ---------- CSP check for the inline intro script ----------

const inline = template.match(/<script>([\s\S]*?)<\/script>/);
if (inline) {
  const hash = `'sha256-${createHash('sha256').update(inline[1]).digest('base64')}'`;
  const vercel = readFileSync(join(root, 'vercel.json'), 'utf8');
  if (!vercel.includes(hash)) {
    throw new Error(`prerender: add ${hash} to script-src in vercel.json (the inline script in index.html changed)`);
  }
}

rmSync(serverDir, { recursive: true, force: true });
