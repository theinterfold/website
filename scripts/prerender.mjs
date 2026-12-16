import { build } from 'vite';
import { HEADER_ENTRANCE_BOOTSTRAP } from '../packages/site-header/lib/index.js';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROUTES, outputPath } from '../seo/routes.mjs';

// A temporary server bundle uses the same Vite asset names as the client.
// Only the resulting HTML is deployed; production remains a static site.
const temporary = await mkdtemp(resolve('node_modules/.interfold-prerender-'));
try {
  await build({
    ssr: { noExternal: ['react-slick', 'hamburger-react'] },
    build: { ssr: 'src/entry-server.tsx', outDir: temporary, emptyOutDir: true, minify: false },
    logLevel: 'warn',
  });
  const { render } = await import(pathToFileURL(resolve(temporary, 'entry-server.js')).href);
  for (const route of [...ROUTES, { path: '/404', error: true }]) {
    const filename = route.error ? '404.html' : outputPath(route);
    const destination = resolve('dist', filename);
    let html = await readFile(destination, 'utf8');
    // Let the browser discover the stylesheet before the app. A cold visit
    // should not need to fetch React or both typefaces to see the page.
    const module = html.match(/<script type="module"[^>]+src="[^"]+"[^>]*><\/script>/)?.[0];
    const analytics = html.match(/<script\s+defer[^>]+join\.theinterfold\.com[^>]+><\/script>/)?.[0];
    if (module && analytics) {
      html = html.replace(analytics, '').replace(module, '').replace('</body>', module + analytics + '</body>');
    }
    html = html.replace('<link rel="stylesheet" crossorigin href="/assets/', '<link rel="stylesheet" href="/assets/');
    // Start the optional page module in parallel on a direct visit.
    const extra = { auction: 'FoldAuctionPage', 'auction-legal': 'AuctionLegalPage',
      privacy: 'WebsiteLegalPage', terms: 'WebsiteLegalPage' }[route.key];
    if (extra) {
      const files = await readdir(resolve('dist/assets'));
      const chunk = files.find(f => f.startsWith(extra + '-') && f.endsWith('.js'));
      if (chunk) html = html.replace('</head>', '<link rel="modulepreload" crossorigin href="/assets/' + chunk + '"></head>');
    }
    const marker = '<div id="root"></div>';
    if (!html.includes(marker)) throw new Error(`Missing root in ${filename}`);
    // Only Home needs the two tiny dot strips. Inline them so even the
    // first exposed row has ink before any worker or asset arrives.
    if (route.path === '/') {
      const strip = async width => {
        const svg = await readFile(resolve('src/styles/dots-' + width + '.svg'), 'utf8');
        return 'url("data:image/svg+xml,' + svg.trim().replaceAll('"', "'").replaceAll('#', '%23').replaceAll('<', '%3C').replaceAll('>', '%3E') + '")';
      };
      const styles = ':root{--if-stroke:' + await strip(1502) + '}@media(max-width:600px){:root{--if-stroke:' + await strip(601) + '}}';
      html = html.replace('</head>', '<style>' + styles + '</style></head>');
    }
    const markup = await render(route.path);
    if (!markup.includes('<h1')) throw new Error(`Missing page content in ${filename}`);
    const path = route.path.replace(/^\/+|\/+$/g, '');
    await writeFile(destination, html.replace(marker, `<div id="root" data-prerendered="" data-route="${path}">${markup}</div><script>${HEADER_ENTRANCE_BOOTSTRAP}</script>`));
  }
  console.log(`Prerendered ${ROUTES.length} pages and the 404 using the existing React components.`);
} finally {
  await rm(temporary, { recursive: true, force: true });
}
