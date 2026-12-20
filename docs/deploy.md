# Deploying, staging and rollback

The live site runs on **Cloudflare Workers** as the Worker `janice-portfolio`. Cloudflare serves the pages and pictures in `dist/`, and `worker/app.js` answers the admin and content requests. Content and uploaded pictures are kept in the Cloudflare D1 database `janice-portfolio-content` (tables `site_v2_content` and `site_v2_uploads`). The settings for this are in `wrangler.jsonc`.

`server.js` (the Node server) still works for running the site on your own computer, or on any host that runs Node.

## Environments
| Environment | URL | Used for | Data |
|---|---|---|---|
| Local | http://localhost:3000 | Building and testing | Test data only |
| Preview | A Cloudflare preview link for one version (see step 3 below) | Checking before release | Same database as production: don't save test edits |
| Production | https://janice-portfolio.cslj87.workers.dev | Real visitors | Real data |

## Settings (names only, never values)
| Setting | Purpose | Where it is set |
|---|---|---|
| `ADMIN_EMAIL` | Email used to sign in at `/admin` | Cloudflare: Worker → Settings → Variables and secrets (secret) |
| `ADMIN_PASSWORD` | Admin password | Same place (secret) |
| `SESSION_SECRET` | Signs the sign-in cookie on Cloudflare | Same place (secret) |
| `PORT` | Port for the Node server (optional, default 3000) | Your computer or Node host only |

## Deploy steps
1. Merge the approved pull request into `master`.
2. Build the pages: `npm ci`, then `npm run build`.
3. Upload a new version without switching to it: `npx wrangler versions upload`. Wrangler prints a preview link; open it and run the smoke test.
4. Switch the live site to it: `npx wrangler versions deploy` and pick the new version.
5. Run the **smoke test** again on the live address.
6. Add the release to `CHANGELOG.md`: move items from Unreleased to a dated version.

The first time the new version runs, it starts from `data/content.json` (the content in the repository). After that, edits made in `/admin` are saved in the database and survive every redeploy.

## Smoke test (after every deploy)
- [ ] Home page and `/journey` load
- [ ] Sign in at `/admin` works
- [ ] Portfolio cards show and open the right apps
- [ ] Save something, reload, and it's still there
- [ ] Upload a cover picture and see it on the card
- [ ] No new errors in the Worker's logs (Cloudflare: Worker → Observability)

`/deploy` runs this checklist with the browser and reports the results.

## Rollback
1. In Cloudflare, open the Worker → Deployments, and deploy the previous version (or run `npx wrangler rollback`).
2. Content is not touched by a rollback. The old version's own content stays where it was in the database.
3. Run the smoke test again.
4. Open a bug issue describing what went wrong.
