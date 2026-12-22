// Build-time prerendering for Netlify.
//
// Runs after `vite build` (client) and `vite build --ssr src/entry-server.tsx --outDir dist-ssr`.
// Writes real HTML (content + per-page <head>) for the public pages, an empty app shell for
// scan pages, the 404 page and sitemap.xml. Netlify serves these files directly; see public/_redirects.

import { readFile, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssrDir = join(root, 'dist-ssr');

const { render, PAGES, SITE_URL, canonicalUrl, WEB_APPLICATION_JSON_LD } = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href);
const template = await readFile(join(dist, 'index.html'), 'utf8');

const escapeHtml = (value) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// JSON inside <script>: "<" must not be able to close the tag.
const jsonForScript = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

function head(page, { jsonLd = null } = {}) {
    const title = escapeHtml(page.title);
    const description = escapeHtml(page.description);
    const lines = [
        `<title>${title}</title>`,
        `<meta name="description" content="${description}">`,
        `<meta property="og:title" content="${title}">`,
        `<meta property="og:description" content="${description}">`,
        `<meta name="twitter:title" content="${title}">`,
        `<meta name="twitter:description" content="${description}">`,
    ];

    if (page.path !== null) {
        const url = escapeHtml(canonicalUrl(page.path));
        lines.push(`<link rel="canonical" href="${url}">`, `<meta property="og:url" content="${url}">`);
    }

    if (page.noindex) {
        lines.push('<meta name="robots" content="noindex">');
    }

    if (jsonLd) {
        lines.push(`<script type="application/ld+json">${jsonForScript(jsonLd)}</script>`);
    }

    return lines.join('\n  ');
}

function page(seoHead, body) {
    const html = template.replace(/<!-- seo:start[\s\S]*?<!-- seo:end -->/, seoHead);

    if (html === template) {
        throw new Error('SEO markers not found in dist/index.html');
    }

    return html.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

const outputs = [
    ['index.html', head(PAGES.home, { jsonLd: WEB_APPLICATION_JSON_LD }), render('/')],
    // about.html is served by Netlify at /about (no trailing-slash redirect)
    ['about.html', head(PAGES.about), render('/about')],
    ['privacy.html', head(PAGES.privacy), render('/privacy')],
    ['404.html', head(PAGES.notFound), render('/404')],
];

for (const [file, seoHead, body] of outputs) {
    await writeFile(join(dist, file), page(seoHead, body));
}

// Scan pages are rendered in the browser. The shell gets a generic, noindex head.
await writeFile(join(dist, 'app.html'), page(head({ path: null, title: 'Scan | Tools by Piero Nanni', description: 'SEO scan results.', noindex: true }), ''));

const lastmod = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[PAGES.home, PAGES.about, PAGES.privacy].map((p) => `  <url>
    <loc>${canonicalUrl(p.path)}</loc>
    <lastmod>${lastmod}</lastmod>
  </url>`).join('\n')}
</urlset>
`;
await writeFile(join(dist, 'sitemap.xml'), sitemap);

await rm(ssrDir, { recursive: true, force: true });

console.log(`Prerendered ${outputs.length} pages, app shell and sitemap for ${SITE_URL}`);
