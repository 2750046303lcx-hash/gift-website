import { lstat, readFile, stat, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const root = new URL('../',import.meta.url);
const read = p => readFile(new URL(p,root),'utf8');
const write = (p,s) => writeFile(new URL(p,root),s);
const normalizeLineEndings = value => value.replaceAll('\r\n', '\n');
const g=JSON.parse(await read('content/gallery.json'));
const c=JSON.parse(await read('content/contact.json'));
const release = process.argv.includes('--release');
const check = process.argv.includes('--check');
const origin = 'https://formvoya.com';
const businessPaths = ['custom-gifts/', 'museum-shop-collectibles/', 'limited-edition-commemoratives/'];
const excludedAssets = [
  'assets/02-stage-icon.webp',
  'assets/10-real-gourd-openwork.webp',
  'assets/11-real-gourd-blue.webp',
  'assets/12-real-gourd-yellow.webp',
];
const craftDisclaimer = 'Technique illustrations are visual references, not production photos or examples of achievable precision. Available processes and finishes are confirmed for each project.';
// This fingerprint covers only the nine reviewed illustrative captions and labels, not production ability.
const reviewedCraftCopy = 'ca817fc2b6c85c1f17cbf1ebaeeb119b3c9bb8e821af08c737dbd637f1f62bd4';

async function exists(asset) {
  try {
    await lstat(new URL(asset, root));
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

async function checkReleaseScope(html, contactCount) {
  if (c.approved_publication !== true || c.approved_public_contacts !== true || !contactCount) {
    throw Error('Release blocked: publication approval and approved public contact are required.');
  }

  if (c.approved_image_rights === false) {
    const gallery = JSON.stringify(g);
    for (const asset of excludedAssets) {
      if (gallery.includes(asset) || html.includes(asset) || await exists(asset)) {
        throw Error('Release blocked: excluded asset remains in the release: ' + asset);
      }
    }
    const concepts = [...g.exhibits, ...g.ideas];
    if (g.samples.length || concepts.some(item => item.label !== 'Design Concept')) {
      throw Error('Release blocked: the limited release only permits the labelled design-concept gallery without sample photos.');
    }
  } else if (c.approved_image_rights !== true) {
    throw Error('Release blocked: image rights status is missing.');
  }

  if (c.approved_craft_accuracy === false) {
    const copy = g.finishes.map(item => [item.label, item.category, item.title, item.description, item.image.alt]);
    const fingerprint = createHash('sha256').update(JSON.stringify(copy)).digest('hex');
    const craft = html.match(/<section\b[^>]*\bid="craft"[^>]*>[\s\S]*?<\/section>/i)?.[0] ?? '';
    if (g.finishes.length !== 9 || fingerprint !== reviewedCraftCopy
        || !craft.includes(`<p class="fine">${craftDisclaimer}</p>`)) {
      throw Error('Release blocked: the nine reviewed illustrative craft cards and their disclaimer are required.');
    }
  } else if (c.approved_craft_accuracy !== true) {
    throw Error('Release blocked: craft accuracy status is missing.');
  }
}
const esc=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
// Keep source provenance and the reviewed craft fingerprint in the gallery data.
const publicAlt = alt => alt.replace(/^AI design concept: /, 'Design concept: ').replace(/: AI illustration$/, ': technique illustration');
const seen=new Set();
async function image(i,hero=false,eager=false){
 if(!/^assets\/[a-z0-9][a-z0-9._-]*\.(webp|jpg|jpeg|png|avif|svg)$/.test(i.src)||!i.alt||!Number.isInteger(i.width)||i.width<1||!Number.isInteger(i.height)||i.height<1)throw Error('Invalid image: '+i.src);
 const path=new URL(i.src,root);if(!(await stat(path)).isFile())throw Error('Missing '+i.src);
 const hash=createHash('sha256').update(await readFile(path)).digest('hex');if(seen.has(hash))throw Error('Duplicate image: '+i.src);seen.add(hash);
 return `<img alt="${esc(publicAlt(i.alt))}" ${hero?'class="hero-landscape-image" fetchpriority="high" loading="eager"':eager?'loading="eager" decoding="async"':'loading="lazy" decoding="async"'} height="${i.height}" src="${i.src}" width="${i.width}"/>`;
}
const story=t=>`<p class="story">${esc(t.story)}</p>`;const kicker=t=>`<p class="story-kicker">${esc(t.kicker)}</p>`;
const wrap=(a,fn)=>Promise.all(a.map(fn)).then(a=>a.join('\n'));
const region={hero:await image(g.hero,true),exhibits:await wrap(g.exhibits,async t=>`<article class="${esc(t.class.join(' '))}"><div class="art">${await image(t.image)}</div><div class="itemcopy"><small>${esc(t.category)}</small><h3>${esc(t.title)}</h3>${kicker(t)}${story(t)}</div></article>`),ideas:await wrap(g.ideas,async t=>`<div class="idea-tile"><div class="idea-photo">${await image(t.image)}</div><span>${esc(t.category)}</span><h3>${esc(t.title)}</h3>${story(t)}</div>`),finishes:await wrap(g.finishes,async t=>`<article class="finish-card"><div class="finish-photo">${await image(t.image)}</div><div class="finish-copy"><small>${esc(t.category)}</small><h3>${esc(t.title)}</h3><p>${esc(t.description)}</p></div></article>`),samples:await (async()=>{
 if(g.samples.length!==3)throw Error('The approved Selected Works section requires exactly three real sample photographs.');
 const [feature,detail,colour]=g.samples;
 const featureCard=`<article class="works-feature"><div class="works-image">${await image(feature.image,false,true)}</div><div class="works-feature-copy"><span class="works-category">${esc(feature.category)}</span><h3>${esc(feature.title)}</h3><p>${esc(feature.description)}</p></div></article>`;
 const supportCard=async t=>`<article class="works-support-card"><div class="works-image">${await image(t.image,false,true)}</div><div class="works-support-copy"><span class="works-category">${esc(t.category)}</span><h3>${esc(t.title)}</h3><p>${esc(t.description)}</p></div></article>`;
 return featureCard+`<div class="works-support">${await supportCard(detail)}${await supportCard(colour)}</div>`;
})()};
const urls=[];let invalid=[];
const contactSpecs=[
 ['email',/^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/,'Email',x=>'mailto:'+x,x=>x,'Send an enquiry'],
 ['whatsapp',/^(?:\+?[1-9]\d{7,14}|https:\/\/wa\.me\/qr\/[A-Za-z0-9]+)$/,'WhatsApp',x=>x.startsWith('https://')?x:'https://wa.me/'+x.replace(/^\+/,''),x=>x.startsWith('https://')?'Chat directly':x,'Open chat'],
 ['telegram',/^https:\/\/t\.me\/[A-Za-z0-9_]{5,32}\/?$/i,'Telegram',x=>x,x=>'@'+x.split('/').filter(Boolean).at(-1),'Open chat'],
 ['instagram',/^https:\/\/(?:www\.)?instagram\.com\/[\w.]{1,30}\/?$/i,'Instagram',x=>x,x=>'@'+x.split('/').filter(Boolean).at(-1),'View profile'],
 ['tiktok',/^https:\/\/(?:www\.)?tiktok\.com\/@[\w.]+\/?$/i,'TikTok',x=>x,x=>x.split('/').filter(Boolean).at(-1),'View profile']
];
for(const [key,regex,label,transform,display,action] of contactSpecs){let value=String(c[key]??'').trim();if(key==='whatsapp'&&!value.startsWith('https://'))value=value.replace(/[\s()-]/g,'');if(value&&!regex.test(value))invalid.push(key);else if(value)urls.push({key,label,url:transform(value),display:display(value),action});}
if(invalid.length)throw Error('Invalid contact: '+invalid.join(', '));
region.contact=c.approved_public_contacts===true&&urls.length?await wrap(urls,async ({key,label,url,display,action})=>{
 const q=c.qr_codes?.[key];
 const qr=q?`<div class="contact-qr">${await image(q)}<span>Scan to connect</span></div>`:'';
 return `<a class="contact-card" href="${esc(url)}" ${key==='email'?'':'target="_blank" rel="noopener noreferrer"'}><div class="contact-card-copy"><span class="contact-channel">${esc(label)}</span><span class="contact-handle">${esc(display)}</span><span class="contact-action">${esc(action)} <span aria-hidden="true">↗</span></span></div>${qr}</a>`;
}):'Contact details will be available when the site launches.';
const original = normalizeLineEndings(await read('index.html'));
const businessPages = await Promise.all(businessPaths.map(async path => {
  const file = path + 'index.html';
  const original = normalizeLineEndings(await read(file));
  return { file, original };
}));
let html = original;
for(const [name,markup] of Object.entries(region)){const start=`<!-- gallery:${name} -->`,end=`<!-- /gallery:${name} -->`;const a=html.indexOf(start),b=html.indexOf(end);if(a<0||b<a||a!==html.lastIndexOf(start)||b!==html.lastIndexOf(end))throw Error('Bad markers '+name);html=html.slice(0,a+start.length)+'\n'+markup+'\n'+html.slice(b);}
const robotsMeta = /<meta[^>]*name="robots"[^>]*>/i;
const noindex = '<meta name="robots" content="noindex,nofollow">';
function setRobotsMeta(page) {
  if (release) return page.replace(robotsMeta, '');
  if (robotsMeta.test(page)) return page.replace(robotsMeta, noindex);
  return page.replace('<head>', '<head>' + noindex);
}

let headers = '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n';
let robots = 'User-agent: *\nAllow: /\n';
if (release) {
  await checkReleaseScope(html, urls.length);
  robots += `Sitemap: ${origin}/sitemap.xml\n`;
} else {
  headers += '  X-Robots-Tag: noindex, nofollow\n';
  robots += '# Review deployment: noindex is provided by HTML and HTTP headers.\n';
}

const sitemapUrls = release ? ['/', ...businessPaths.map(path => '/' + path)] : [];
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sitemapUrls.map(path => `  <url><loc>${origin}${path}</loc></url>`),
  '</urlset>',
  ''
].join('\n');
const generated = [
  ['index.html', setRobotsMeta(html)],
  ...businessPages.map(({ file, original }) => [file, setRobotsMeta(original)]),
  ['_headers', headers],
  ['robots.txt', robots],
  ['sitemap.xml', sitemap]
];
if (check) {
  const originals = new Map([['index.html', original], ...businessPages.map(page => [page.file, page.original])]);
  for (const [file, output] of generated) {
    const current = originals.get(file) ?? normalizeLineEndings(await read(file));
    if (current !== output) throw Error('Generated file is stale: ' + file);
  }
} else {
  await Promise.all(generated.map(([file, output]) => write(file, output)));
}
console.log(`${seen.size} unique images; ${urls.length} configured contact method(s); ${release?'production':'preview'}; ${check?'check passed':'generated'}`);
