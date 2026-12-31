import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { PAGES, SITE_URL, headTags, jsonLdText, postMeta, productMeta } from './src/config/seo';

const escape = (value) => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plainText = (html) => String(html ?? '').replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const link = (href, text) => `<a href="${escape(href)}">${escape(text)}</a>`;
const list = (items) => (items.length ? `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>` : '');

// data-rh lets react-helmet-async take these tags over instead of adding a second set
const head = (page) => [
  `<title>${escape(page.title)}</title>`,
  ...headTags(page).map(([tag, attributes]) => `<${tag} data-rh="true" ${Object.entries(attributes).map(([key, value]) => `${key}="${escape(value)}"`).join(' ')} />`),
  ...(page.jsonLd ?? []).map((data) => `<script data-rh="true" type="application/ld+json">${jsonLdText(data)}</script>`),
].join('\n    ');

const NAV = ['home', 'products', 'services', 'projects', 'about', 'blog', 'contact'];
const NAV_LINKS = list(NAV.map((key) => link(PAGES[key].path, key[0].toUpperCase() + key.slice(1))));

const load = async (api, name, warn) => {
  try {
    const response = await fetch(`${api}/${name}`, { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error(`status ${response.status}`);
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    // The website still works without these: the pages load their own content
    warn(`Search pages: ${name} could not be loaded (${error.message}), so its pages are left out of the sitemap.`);
    return [];
  }
};

/**
 * After the build, writes one HTML file per public page with its own title,
 * description and text, plus sitemap.xml and robots.txt. Search engines and link
 * previews can then read each page without running the app. Plain JavaScript,
 * because the project has no Node types.
 */
export const seoPages = () => {
  let config;
  return {
    name: 'seo-pages',
    apply: 'build',
    configResolved(resolved) { config = resolved; },
    async closeBundle() {
      const out = join(config.root, config.build.outDir);
      const template = readFileSync(join(out, 'index.html'), 'utf8');
      const warn = (message) => config.logger.warn(message);
      const api = config.env.VITE_API_URL;
      const [products, posts, services, projects] = await Promise.all(['products', 'blog', 'services', 'projects'].map((name) => load(api, name, warn)));

      const write = (file, headHtml, body = '') => {
        const html = template
          .replace(/<title>[\s\S]*?<\/title>/, () => headHtml)
          .replace('<div id="root"></div>', () => `<div id="root"></div>${body && `\n    <noscript>${body}${NAV_LINKS}</noscript>`}`);
        mkdirSync(dirname(join(out, file)), { recursive: true });
        writeFileSync(join(out, file), html);
      };

      const productLinks = list(products.map((p) => `${link(`/products/${p.slug}`, p.name)}: ${escape(p.shortDescription)}`));
      const bodies = {
        home: productLinks,
        products: productLinks,
        services: services.map((group) => `<h2>${escape(group.category)}</h2>${list((group.services ?? []).map((s) => `${escape(s.title)}: ${escape(plainText(s.description))}`))}`).join(''),
        projects: list(projects.map((p) => `${escape(p.title)}: ${escape(plainText(p.description))}`)),
        blog: list(posts.map((p) => `${link(`/blog/${p.slug}`, p.title)}: ${escape(p.excerpt)}`)),
      };
      const pages = [
        ...Object.entries(PAGES).map(([key, meta]) => ({ meta, body: `<h1>${escape(meta.title)}</h1><p>${escape(meta.description)}</p>${bodies[key] ?? ''}` })),
        ...products.filter((p) => p.slug).map((p) => ({ meta: productMeta(p), date: p.updatedAt, body: `<h1>${escape(p.name)}</h1><p>${escape(p.shortDescription)}</p><p>${escape(plainText(p.fullDescription))}</p>${list((p.features ?? []).filter(Boolean).map(escape))}` })),
        ...posts.filter((p) => p.slug).map((p) => ({ meta: postMeta(p), date: p.updatedAt, body: `<h1>${escape(p.title)}</h1><p>${escape(p.author)}</p><p>${escape(plainText(p.content))}</p>` })),
      // A slug becomes a file name, so only simple ones get their own file
      ].filter(({ meta }) => /^\/([\w-]+(\/[\w-]+)?)?$/.test(meta.path));

      pages.forEach(({ meta, body }) => write(meta.path === '/' ? 'index.html' : `${meta.path.slice(1)}/index.html`, head(meta), body));
      // For addresses without their own file: the admin panel and anything added after this build
      write('app.html', '<title>Bovine</title>');
      write('404.html', '<title>Page not found | Bovine</title>\n    <meta data-rh="true" name="robots" content="noindex" />');

      const entry = ({ meta, date }) => `  <url><loc>${escape(SITE_URL + meta.path)}</loc>${date ? `<lastmod>${new Date(date).toISOString().slice(0, 10)}</lastmod>` : ''}</url>`;
      writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(entry).join('\n')}\n</urlset>\n`);
      writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
      config.logger.info(`Search pages: ${pages.length} written`);
    },
  };
};
