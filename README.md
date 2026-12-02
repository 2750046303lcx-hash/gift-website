# FORMVOYA | V3 Sunlight Gallery

Static website hosted by Cloudflare Pages from the repository root. Run `python -m http.server 8000 --bind 127.0.0.1` to view it locally.

## Maintain the site

Update the gallery in `content/gallery.json` or the published business channels in `content/contact.json`. Keep each illustration or photograph labelled by source. Preserve the curated section order, and confirm rights before adding images to the public repository.

- Preview branch: `node scripts/update-gallery.mjs` followed by `node scripts/update-gallery.mjs --check`. This keeps the staging site out of search indexes.
- Production branch: `node scripts/update-gallery.mjs --release` followed by `node scripts/update-gallery.mjs --release --check`. The script validates the authorized publication scope and generates the indexable production configuration.

The current release publishes the AI concepts and nine craft reference illustrations. The identified character concept and three sample photographs are held outside the public deployment. Restore them only after the relevant permission is confirmed. Confirm processes and finish availability for each project.

## Hosting

Use Cloudflare Pages with no build command and the repository root as the output directory. The production branch is `main`; connect the proxied root record to `formvoya.pages.dev`. Preserve the scoped 301 rule for HTTP and `www`, the preview branch, and its noindex.

After publishing, verify the canonical homepage, HTTPS, the 301 locations, `robots.txt`, `sitemap.xml`, and the contact links.
