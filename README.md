# FlashIntel website

The public marketing website for FlashIntel (flashintel.net). Plain HTML, CSS and a small script, built by
`build.mjs` into `dist/`. No dependencies and no database. It is separate from the platform: no code or data is
shared at runtime. Requires Node.js 20 or newer.

## Edit with a live preview

Windows: double-click `start-editing.cmd`. Anywhere: `node dev.mjs --open` (or `npm run dev`).

The preview opens at http://127.0.0.1:4174/. Edit any file in `src/` or `public/` and save: the site rebuilds and the
open tab reloads by itself. A build error is printed in the window and the page keeps its last good version.

| To change | Edit |
|---|---|
| Text of a page | `src/pages/<page>.html` (home is `index.html`) |
| Header, menus, footer | `src/partials/header.html`, `src/partials/footer.html` |
| Colors, spacing, layout | `public/assets/css/site.css` (colors are the variables at the top) |
| Interactions (menu, tour, FAQ, contact form) | `public/assets/js/site.js` |
| Title and description of a page | the `<!--meta {...}-->` line at the top of the page file |
| Images | `public/assets/img/` (screenshots in `product/`, social preview `og-image.png`) |

Icons are written as `{{icon:name}}` (20px) or `{{i:name}}` (16px), badges as `{{badge:name}}`; the available names are in
`src/icons.mjs`. Files must be saved as UTF-8 without a byte order mark.

## Check before publishing

`node check.mjs` (or `npm run check`) looks for broken links and anchors, images without alt text, duplicate ids,
missing titles and descriptions, broken characters and inline scripts. `--prod` adds the checks that matter on the
live site (no local addresses, sitemap, canonical links, social image).

## Put it on flashintel.net

1. Windows: double-click `build-for-upload.cmd`. Anywhere: `npm run build` (the same as
   `node build.mjs --prod && node check.mjs --prod`). It builds the public version into `dist/` and stops if anything
   is wrong. `npm run build:preview` (or `node build.mjs`) makes the local preview build instead.
2. Upload the contents of `dist/` to a static host and point the domain at it. Cloudflare Pages and Netlify both read
   `dist/_headers` (security headers) and serve `404.html` for unknown paths; any other static host works if it applies
   the same headers (they are listed in `public/_headers` and `serve.mjs`) and serves `404.html` for unknown paths.
3. Serve the site over HTTPS on `https://flashintel.net` (and redirect `www` to it, or the other way round, so there is
   one address). Canonical links, `sitemap.xml` and the social preview all use `SITE_URL`.

### Keep updating it smoothly (Git)

This folder is its own Git repository (separate from the platform repository, which must never be published: it holds
code and data that are not part of the website). Connect it once, then every push publishes a new version:

1. Create an empty private repository on GitHub (no README), then double-click `connect-github.cmd` and paste its
   address (or run `git remote add origin https://github.com/<account>/flashintel-website.git` and
   `git push -u origin main`).
2. In Cloudflare: Workers & Pages, Create, Import a repository, choose the repository. Keep the defaults: build command
   `npm run build`, deploy command `npx wrangler deploy`, root directory empty. `npm run build` is the production
   build plus the checks, so a broken page never goes live. `wrangler.jsonc` tells Cloudflare to publish `dist/`, serve
   clean addresses and show `404.html` for unknown addresses. The Node version comes from `.node-version`.
3. Attach `flashintel.net` to the Worker: Settings, Domains & Routes, Add, Custom domain.

Daily routine: edit with the live preview, then double-click `save-and-publish.cmd` (or run `git add -A`,
`git commit -m "what changed"`, `git push`). The host builds
and publishes within a minute or two. Every other branch gets a private preview address, so a larger change can be
reviewed before it is merged into `main`. To undo a bad change, revert the commit and push.

## Build settings

`node build.mjs` makes the local preview build. `node build.mjs --prod` makes the public build. Environment variables:

| Variable | Purpose | Preview default | `--prod` default |
|---|---|---|---|
| `SITE_URL` | Public origin: enables canonical links, `og:url`, `og:image` and `sitemap.xml` | not set | `https://flashintel.net` |
| `PLATFORM_URL` | Where the "Request access" links point. Empty removes those links | `http://127.0.0.1:4173` | empty (links removed) |
| `CONTACT_EMAIL` | Address the contact form drafts its email to. Empty switches the form off | `sales@flashintel.net` | `sales@flashintel.net` |

Set `PLATFORM_URL` (for example `https://app.flashintel.net`) once the platform has a public address. A production
build refuses to point at a local address.

The public build also uses clean addresses (`/about` instead of `/about.html`) in links, canonical URLs and the
sitemap, because Cloudflare Pages, Netlify and GitHub Pages serve `/about` from `about.html` and redirect the `.html`
form. For a host that needs the `.html` form, build with `CLEAN_URLS=0`.

The contact form has no server behind it. It checks the fields, then opens the visitor's email app with a message
addressed to `CONTACT_EMAIL`. The website stores and sends nothing. Replace it with a hosted form endpoint if messages
must arrive without the visitor's email app (that needs a form service or an API, and the Content Security Policy in
`public/_headers` and `serve.mjs` must then allow it).

## Structure

- `src/pages/*.html` page content, each starting with a `<!--meta {...}-->` line (title, description, nav key)
- `src/partials/` shared header and footer
- `public/` copied as is into `dist/`: stylesheet, script, fonts, logo, images, `_headers`
- `build.mjs` builds, `dev.mjs` live preview, `serve.mjs` static preview server, `check.mjs` pre-publish checks
- Conditional blocks in pages: `<!--if-email-->…<!--end-email-->`, `<!--if-no-email-->…<!--end-no-email-->`,
  `<!--if-platform-->…<!--end-platform-->`

## Content rules

Only real platform capabilities are described. No invented customers, figures, testimonials, certifications or prices.
Screenshots come from the demo workspace; do not add views that show real third-party organizations.

Before launch the site still needs, from the founder: a privacy policy and terms (the footer has no legal links yet),
the public address of the platform if "Request access" should appear, and customer proof once real examples exist.
