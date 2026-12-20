# Portfolio redesign (field notebook)

Approved by Janice on 2026-12-20. Spec: `.scratch/portfolio-redesign/spec.md`.

- **Pages:** `/` (hero, walkers, Portfolio, contact), `/journey` (timeline), `/admin`. `/about` and `/projects` redirect home.
- **Content:** `data/content.json` holds `site` (page text and links), `types`, `items` and `journey`. `content.js` cleans every save, upgrades the old `{ about, projects }` format, and decides what visitors see (published items of visible types only).
- **Uploads:** `POST /api/upload` (signed in only) accepts PNG, JPG, WebP or GIF under 5 MB and saves it to `data/uploads/`.
- **Hosting:** on Cloudflare, `worker/app.js` replaces `server.js`: content in D1 table `site_v2_content`, pictures in `site_v2_uploads` (up to about 1.4 MB each; the admin area shrinks bigger photos first). See `docs/deploy.md`.
- **Preview:** `npm run build:preview` makes a server-free copy in `dist-preview/` using the starting content; the admin area there doesn't save.
- **Never on the site:** employer-owned Power BI or VBA work, private side projects, the resale home finder.
