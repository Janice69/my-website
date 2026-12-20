# Changelog

What changed in each release, in plain English. Newest first. `/document` adds entries under **Unreleased**.

## Unreleased

### Added
- The site can now run on Cloudflare Workers (`worker/app.js`, `wrangler.jsonc`): content and uploaded pictures are kept in the Cloudflare D1 database, and big photos are shrunk before upload. Deploy steps are in `docs/deploy.md`.
- New look (field notebook): home page with your intro, picture, walking duck, dog and bunny, and one Portfolio list whose cards open your live apps; filter buttons by type.
- New "My journey" page (`/journey`) with your learning timeline.
- Admin area rebuilt: items with order arrows and cover upload, types, journey steps, and page text. Uploaded pictures are saved as files in `data/uploads/`.
- Tests for the content rules (`npm test`, using Node's built-in test runner: no new packages).
- Hand a request to the agent from GitHub: open a Feature, Bug or Chore issue and add the `claude` label. The agent runs the loop and reports back on the issue with a link to open the pull request (`.github/workflows/claude.yml`, setup in `docs/afk.md`).
- Agentic starter pack: instructions for Claude (`CLAUDE.md`), step-by-step commands (`/sdlc`, `/build`, `/review`…), safety guards, automatic checks on every pull request, and learning notes in `docs/learning/`.
### Changed
- Issue agent now matches the starter pack: filing a Feature, Bug or Chore issue adds the `agent` label and starts Claude (owner only), and Claude opens the pull request itself. Replaces the `claude` label step.
- The About and Projects pages and project detail pages are gone; their old addresses lead home. Older `data/content.json` files are upgraded automatically.
### Fixed
### Security
- Updated Vite and two helper packages to versions without known high or critical security issues (lock file only; no new packages).
