import fs from 'node:fs/promises';
import path from 'node:path';

export const SITE = {
  name: 'Isabel Ke',
  title: 'Isabel Ke | Public Engineering Notebook',
  description:
    'A public engineering notebook about building with AI in practice, drawn from real projects, verification work, reliability lessons, and system understanding.',
  author: 'Isabel Ke',
};

const DEFAULT_ORIGIN = 'https://ike1112.github.io';

export function resolveSiteOrigin(env = process.env) {
  return (env.SITE_ORIGIN || DEFAULT_ORIGIN).replace(/\/+$/, '');
}

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const isoDate = (value) => (value instanceof Date ? value.toISOString() : String(value)).slice(0, 10);

function joinUrl(origin, basePath, appPath) {
  return `${origin}${basePath.replace(/\/+$/, '')}${appPath}`;
}

function assetUrl(origin, basePath, relativePath) {
  if (/^https?:\/\//.test(relativePath)) return relativePath;
  return `${origin}${basePath.replace(/\/+$/, '')}/${relativePath.replace(/^\/+/, '')}`;
}

// Canonical URLs end with a slash: GitHub Pages serves <dir>/index.html and
// redirects the slash-less form to it.
function canonicalFor(origin, basePath, appPath) {
  const url = joinUrl(origin, basePath, appPath);
  return url.endsWith('/') ? url : `${url}/`;
}

export function buildPageMeta({origin, basePath, appPath, title, description, type, cover, coverAlt, date, tags = []}) {
  const canonical = canonicalFor(origin, basePath, appPath);
  const image = cover ? assetUrl(origin, basePath, cover) : '';
  const lines = [
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta name="author" content="${escapeHtml(SITE.author)}" />`,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    `<link rel="alternate" type="application/rss+xml" title="${escapeHtml(SITE.name)}" href="${escapeHtml(joinUrl(origin, basePath, '/rss.xml'))}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE.name)}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  ];
  if (image) {
    lines.push(`<meta property="og:image" content="${escapeHtml(image)}" />`);
    lines.push(`<meta name="twitter:image" content="${escapeHtml(image)}" />`);
    if (coverAlt) {
      lines.push(`<meta property="og:image:alt" content="${escapeHtml(coverAlt)}" />`);
      lines.push(`<meta name="twitter:image:alt" content="${escapeHtml(coverAlt)}" />`);
    }
  }
  if (type === 'article') {
    lines.push(`<meta property="article:published_time" content="${escapeHtml(isoDate(date))}" />`);
    lines.push(`<meta property="article:author" content="${escapeHtml(SITE.author)}" />`);
    for (const tag of tags) lines.push(`<meta property="article:tag" content="${escapeHtml(tag)}" />`);
  }
  return {title, canonical, tags: lines.join('\n    ')};
}

// Replace the template's <title> and inject page-specific tags into <head>.
export function applyMeta(template, meta, noscriptHtml = '') {
  let html = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);
  html = html.replace('</head>', `    ${meta.tags}\n  </head>`);
  if (noscriptHtml) {
    html = html.replace('<div id="root"></div>', `<div id="root"></div>\n    <noscript>${noscriptHtml}</noscript>`);
  }
  return html;
}

function articleNoscript(note) {
  return `<article><h1>${escapeHtml(note.title)}</h1><p>${escapeHtml(isoDate(note.date))}</p>${note.contentHtml ?? ''}</article>`;
}

const IMAGE_TYPES = {'.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif'};

export function buildRss({origin, basePath, notes}) {
  const items = notes
    .map((note) => {
      const link = canonicalFor(origin, basePath, `/articles/${note.id}`);
      const categories = [note.category, ...(note.tags ?? [])]
        .filter(Boolean)
        .map((c) => `      <category>${escapeHtml(c)}</category>`)
        .join('\n');
      const mime = note.cover ? IMAGE_TYPES[path.extname(note.cover).toLowerCase()] : undefined;
      const enclosure = mime
        ? `\n      <enclosure url="${escapeHtml(assetUrl(origin, basePath, note.cover))}" type="${mime}" length="0" />`
        : '';
      const html = String(note.contentHtml ?? '').replace(/]]>/g, ']]]]><![CDATA[>');
      return `    <item>
      <title>${escapeHtml(note.title)}</title>
      <link>${escapeHtml(link)}</link>
      <guid isPermaLink="true">${escapeHtml(link)}</guid>
      <pubDate>${new Date(isoDate(note.date)).toUTCString()}</pubDate>
      <description>${escapeHtml(note.summary)}</description>
      <content:encoded><![CDATA[${html}]]></content:encoded>
${categories}${enclosure}
    </item>`;
    })
    .join('\n');
  const lastBuild = notes.length ? new Date(isoDate(notes[0].date)).toUTCString() : new Date().toUTCString();

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeHtml(SITE.title)}</title>
    <link>${escapeHtml(canonicalFor(origin, basePath, '/'))}</link>
    <description>${escapeHtml(SITE.description)}</description>
    <language>en</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${escapeHtml(joinUrl(origin, basePath, '/rss.xml'))}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
}

export function buildSitemap({origin, basePath, notes}) {
  const urls = [
    {loc: canonicalFor(origin, basePath, '/')},
    {loc: canonicalFor(origin, basePath, '/articles')},
    {loc: canonicalFor(origin, basePath, '/about')},
    ...notes.map((n) => ({loc: canonicalFor(origin, basePath, `/articles/${n.id}`), lastmod: isoDate(n.date)})),
  ];
  const body = urls
    .map((u) => `  <url><loc>${escapeHtml(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

async function writePage(distDir, appPath, html) {
  const target = path.join(distDir, ...appPath.split('/').filter(Boolean), 'index.html');
  await fs.mkdir(path.dirname(target), {recursive: true});
  await fs.writeFile(target, html, 'utf8');
}

export async function generateStaticPages({distDir, basePath, notes, origin = resolveSiteOrigin()}) {
  const template = await fs.readFile(path.join(distDir, 'index.html'), 'utf8');
  const common = {origin, basePath};

  const home = buildPageMeta({...common, appPath: '/', title: SITE.title, description: SITE.description, type: 'website'});
  await fs.writeFile(path.join(distDir, 'index.html'), applyMeta(template, home), 'utf8');

  for (const [appPath, label] of [['/articles', 'Articles'], ['/about', 'About']]) {
    const meta = buildPageMeta({
      ...common,
      appPath,
      title: `${label} | ${SITE.name}`,
      description: SITE.description,
      type: 'website',
    });
    await writePage(distDir, appPath, applyMeta(template, meta));
  }

  for (const note of notes) {
    const meta = buildPageMeta({
      ...common,
      appPath: `/articles/${note.id}`,
      title: `${note.title} | ${SITE.name}`,
      description: note.summary || SITE.description,
      type: 'article',
      cover: note.cover,
      coverAlt: note.coverAlt,
      date: note.date,
      tags: note.tags,
    });
    await writePage(distDir, `/articles/${note.id}`, applyMeta(template, meta, articleNoscript(note)));
  }

  await fs.writeFile(path.join(distDir, 'rss.xml'), buildRss({...common, notes}), 'utf8');
  await fs.writeFile(path.join(distDir, 'sitemap.xml'), buildSitemap({...common, notes}), 'utf8');
}
