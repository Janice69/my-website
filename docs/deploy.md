# Deploying, staging and rollback

<!-- STARTER: Fill in the Staging and Production rows and step 2 once you know where the site is hosted. -->

## Environments
| Environment | URL | Used for | Data |
|---|---|---|---|
| Local | http://localhost:3000 | Building and testing | Test data only |
| Staging / UAT | <URL> | Checking before release | Test data only |
| Production | <URL> | Real users | Real data |

**Rule:** every change goes to staging first, passes the smoke test, and only then goes to production.

## Settings (names only, never values)
| Setting | Purpose | Where it is set |
|---|---|---|
| `ADMIN_EMAIL` | Email used to sign in at `/admin` | Host's environment settings |
| `ADMIN_PASSWORD` | Admin password | Host's environment settings |
| `PORT` | Port to listen on (optional, default 3000) | Host's environment settings |

## Deploy steps
1. Merge the approved pull request into `master`.
2. <How the platform builds and deploys: e.g. "pushing to main deploys automatically">.
3. Make sure `data/content.json` is on storage that survives restarts and redeploys, or your admin edits will be lost.
4. Run the **smoke test** below.
5. Add the release to `CHANGELOG.md`: move items from Unreleased to a dated version.

## Smoke test (after every deploy)
- [ ] Home page loads
- [ ] Sign in at `/admin` works
- [ ] Projects show on the home page
- [ ] Save something, reload, and it's still there
- [ ] No new errors in the logs

`/deploy` runs this checklist with the browser and reports the results.

## Rollback
1. Redeploy the previous working version: <how, e.g. "revert the merge commit and push" or "pick the previous build in the portal">.
2. Keep a copy of `data/content.json` before deploying, so content can be put back if needed.
3. Run the smoke test again.
4. Open a bug issue describing what went wrong.
