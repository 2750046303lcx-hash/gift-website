import { readFile, stat, writeFile } from 'node:fs/promises';

const siteDirectory = new URL('../', import.meta.url);
const indexFile = new URL('index.html', siteDirectory);
const contentFile = new URL('../content/gallery.json', import.meta.url);
const [originalHtml, contentJson] = await Promise.all([
  readFile(indexFile, 'utf8'),
  readFile(contentFile, 'utf8'),
]);
const gallery = JSON.parse(contentJson);
const assetPattern = /^assets\/(?:[a-z0-9][a-z0-9._-]*\/)*[a-z0-9][a-z0-9._-]*\.(svg|webp|avif|jpe?g|png)$/;
const tones = new Set(['culture', 'future', 'living', 'brand', 'collect', 'function']);
const labels = {
  placeholder: 'Concept placeholder',
  concept: 'Design concept',
  sample: 'Actual sample photograph',
};

function text(value, field) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`Provide a value for ${field}.`);
  }
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return value.replace(/[&<>"']/g, (character) => entities[character]);
}

async function verifyAsset(path) {
  if (typeof path !== 'string' || !assetPattern.test(path)) {
    throw new Error(`Expected an image in assets/ with a lowercase, URL-safe filename: ${path}`);
  }
  const asset = await stat(new URL(path, siteDirectory)).catch(() => null);
  if (!asset?.isFile()) {
    throw new Error(`Image file missing: ${path}`);
  }
}

async function renderImage(image, { hero = false } = {}) {
  const { src, webp, alt, width, height } = image;
  await verifyAsset(src);
  if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1) {
    throw new Error(`Set the original image width and height for ${src}.`);
  }
  const loading = hero ? 'loading="eager" fetchpriority="high"' : 'loading="lazy" decoding="async"';
  const markup = `<img alt="${text(alt, `${src} alt`)}" ${loading} src="${src}" width="${width}" height="${height}"/>`;
  if (!webp) return markup;

  if (!webp.endsWith('.webp')) throw new Error(`Expected a WebP alternate for ${src}: ${webp}`);
  await verifyAsset(webp);
  return `<picture><source srcset="${webp}" type="image/webp"/>${markup}</picture>`;
}

function statusLabel(status) {
  if (!Object.hasOwn(labels, status)) throw new Error(`Unknown gallery status: ${status}`);
  return labels[status];
}

function replaceRegion(html, name, contents) {
  const opening = `<!-- gallery:${name} -->`;
  const closing = `<!-- /gallery:${name} -->`;
  const start = html.indexOf(opening);
  const stop = html.indexOf(closing);
  if (start < 0 || stop < start || start !== html.lastIndexOf(opening) || stop !== html.lastIndexOf(closing)) {
    throw new Error(`Expected one pair of gallery markers for ${name} in index.html.`);
  }
  return `${html.slice(0, start + opening.length)}\n${contents}\n${html.slice(stop)}`;
}

const heroStatus = gallery.hero.status === 'placeholder'
  ? 'Illustrative placeholder'
  : statusLabel(gallery.hero.status);
const regions = {
  hero: `${await renderImage(gallery.hero.image, { hero: true })}<span class="artlabel">01 / ${heroStatus}</span>`,
  exhibits: (await Promise.all(gallery.exhibitions.map(async (item) => {
    if (!tones.has(item.tone)) throw new Error(`Unknown exhibition tone: ${item.tone}`);
    return `<article class="exhibit ${item.tone}"><div class="art">${await renderImage(item.image)}<span class="tag">${statusLabel(item.status)}</span></div><div class="itemcopy"><small>${text(item.category, 'exhibition category')}</small><h3>${text(item.title, 'exhibition title')}</h3></div></article>`;
  }))).join('\n'),
  exhibitNote: gallery.exhibitions.every((item) => item.status === 'placeholder')
    ? '<p class="fine">Illustrative concept placeholders, not verified products or production cases. Images can be replaced independently.</p>'
    : '<p class="fine">Labels distinguish design concepts and temporary illustrations from actual sample photographs.</p>',
  ideas: (await Promise.all(gallery.ideas.map(async (item) => (
    `<div class="idea-tile">${await renderImage(item.image)}<span>${text(item.label, 'idea label')}</span></div>`
  )))).join('\n'),
  craft: (await Promise.all(gallery.craft.map(async (item) => (
    `<figure>${await renderImage(item.image)}<figcaption><small>ACTUAL SAMPLE DETAIL</small><h3>${text(item.title, 'craft title')}</h3><p>${text(item.description, 'craft description')}</p></figcaption></figure>`
  )))).join('\n'),
  sample: await renderImage(gallery.sample.image),
};
const html = Object.entries(regions).reduce((page, [name, contents]) => replaceRegion(page, name, contents), originalHtml);

if (process.argv[2] === '--check') {
  if (html !== originalHtml) {
    throw new Error('Gallery markup is out of date. Run: node scripts/update-gallery.mjs');
  }
  console.log('Gallery markup and assets are up to date.');
} else {
  if (html !== originalHtml) await writeFile(indexFile, html);
  console.log('Generated index.html gallery markup.');
}
