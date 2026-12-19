# Architecture

## In one sentence
A React + Vite front end, served together with a small Node server (`server.js`) that stores all content in one JSON file and protects the admin area with one password.

## Parts
| Part | What it does | Where in the code |
|---|---|---|
| Public pages | Home, About and project pages visitors see | `src/main.jsx`, `src/styles.css` |
| Admin area | Sign-in and the editor for About and projects, at `/admin` | `src/main.jsx`, `src/admin.css` |
| Server | Serves the built site from `dist/`, and the `/api/...` routes | `server.js` |
| Content store | All About text and projects, saved as JSON | `data/content.json` |
| Images | Avatars, covers, favicon | `public/` |
| Sign-in | Checks `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then sets an 8-hour HTTP-only cookie. Sessions live in memory, so a restart signs everyone out. | `server.js` |

`supabase/schema.sql` is left over from an earlier design and isn't used.

## How a request flows
Browser → `server.js`. Requests to `/api/...` are handled by the server: `GET /api/content` returns published projects (all projects when signed in); `PUT /api/content` saves, only when signed in. Any other `GET` returns a file from `dist/`, or `index.html` so the React app can show the right page.

## Outside services
None. Nothing leaves the server.

## Security and threat model
| What could go wrong | How we prevent it |
|---|---|
| Someone edits the site without permission | `PUT /api/content` checks the session cookie on the server |
| Password guessed or leaked | Password only in the server's environment, compared in constant time; never sent to the browser or committed. (No limit on login attempts yet.) |
| Drafts seen by visitors | Unpublished projects are filtered out on the server for signed-out visitors |
| Reading files outside the site | Static paths are normalised and must stay inside `dist/` |
| Huge or broken uploads | Request bodies over about 2 MB are cut off; invalid JSON is rejected |
| Secrets leak | `.env` is git-ignored and blocked for agents; secret scan in CI |

## Key decisions
See `docs/adr/` (created when the first hard-to-reverse decision is made).
