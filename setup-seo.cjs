// Run once with your confirmed public root URL; rerun whenever the domain changes.
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const input = process.argv[2];
if (!input) { console.error('Usage: node setup-seo.cjs https://your-real-domain'); process.exit(1); }
let u;
try { u = new URL(input); } catch { console.error('Enter a valid absolute HTTPS URL.'); process.exit(1); }
if (u.protocol !== 'https:' || u.username || u.password || u.search || u.hash || !['/', ''].includes(u.pathname) || !u.hostname.includes('.') || /^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(u.hostname) || /(^|\.)example\.(com|org|net)$/.test(u.hostname)) {
  console.error('Use your real public HTTPS site root, not a local or example URL.'); process.exit(1);
}
const base = u.origin + '/';
const image = base + 'assets/social-preview.jpg';
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const file = path.join(root, 'index.html');
let html = fs.readFileSync(file, 'utf8');
const block = /<!-- SEO_URL_START -->[\s\S]*?<!-- SEO_URL_END -->/;
if (!block.test(html)) throw new Error('Missing SEO configuration markers.');
html = html.replace(block, `<!-- SEO_URL_START -->\n<link rel="canonical" href="${esc(base)}">\n<meta property="og:url" content="${esc(base)}">\n<meta property="og:image" content="${esc(image)}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="Illustrative Jilani chicken pakodi dishes">\n<meta name="twitter:image" content="${esc(image)}">\n<!-- SEO_URL_END -->`);
html = html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, a, data, b) => {
  const schema = JSON.parse(data); schema.url = base; schema['@id'] = base + '#business'; schema.image = image; return a + JSON.stringify(schema).replace(/</g, '\\u003c') + b;
});
const template = fs.readFileSync(path.join(root,'sitemap.xml.template'),'utf8');
fs.writeFileSync(file,html);
fs.writeFileSync(path.join(root,'sitemap.xml'),template.replace('PUBLIC_HOMEPAGE_URL',esc(base)));
fs.writeFileSync(path.join(root,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${base}sitemap.xml\n`);
console.log('SEO configured for: ' + base + '\nCanonical URL, social metadata, business schema, sitemap.xml and robots.txt updated. Redeploy these files.');
