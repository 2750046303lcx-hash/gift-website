# FORMVOYA | V3 Sunlight Gallery

Static website hosted by Cloudflare Pages from the repository root. Run `python -m http.server 8000 --bind 127.0.0.1` to view it locally.

## Maintain the site

Update the gallery in `content/gallery.json` or the published business channels in `content/contact.json`. Keep each illustration or photograph labelled by source. Preserve the curated section order, and confirm rights before adding images to the public repository.

- For a dedicated staging checkout, run `node scripts/update-gallery.mjs` followed by `node scripts/update-gallery.mjs --check`. The script sets noindex on the homepage and business pages, adds the HTTP robots header, and clears the sitemap entries.
- For production and production-ready review branches, run `node scripts/update-gallery.mjs --release` followed by `node scripts/update-gallery.mjs --release --check`. Cloudflare Pages preview deployments set a separate `X-Robots-Tag: noindex` at the edge. Check that header on a real preview before sharing it.

The current release distinguishes visual design concepts, nine technique-reference illustrations and the three approved physical sample photographs. Confirm materials, processes, suppliers and permissions per project. Label any future production case with its documented scope and approval. Read [Brand Positioning & Copy Guardrails](docs/brand-positioning-and-copy-guardrails.md) before changing public positioning, lists of examples, collaboration steps, image labels or SEO/GEO copy.

The homepage links to distinct pages for corporate gifts, museum shop collectibles and commemorative editions. When adding an approved business page, register its path in `scripts/update-gallery.mjs` and link to it from the site. Keep its canonical, Open Graph URL and JSON-LD URL aligned to the production URL.

## Hosting

Use Cloudflare Pages with no build command and the repository root as the output directory. The production branch is `main`; connect the proxied root record to `formvoya.pages.dev`. Preserve the scoped 301 rule for HTTP and `www`, the preview branch, and its noindex.

After publishing, verify the canonical URLs, HTTPS, redirect destinations and query preservation, `robots.txt`, `sitemap.xml`, the 404 and the contact links. The production Pages hostname can be redirected at the Cloudflare account level with an exact-host Bulk Redirect. Keep the rule separate from preview hostnames and from apex/WWW canonicalization.
