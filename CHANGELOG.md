# Changelog

What changed in each release, in plain English. Newest first. `/document` adds entries under **Unreleased**.

## Unreleased

### Added
- Hand a request to the agent from GitHub: open a Feature, Bug or Chore issue and add the `claude` label. The agent runs the loop and reports back on the issue with a link to open the pull request (`.github/workflows/claude.yml`, setup in `docs/afk.md`).
- Agentic starter pack: instructions for Claude (`CLAUDE.md`), step-by-step commands (`/sdlc`, `/build`, `/review`…), safety guards, automatic checks on every pull request, and learning notes in `docs/learning/`.
### Changed
- Issue agent now matches the starter pack: filing a Feature, Bug or Chore issue adds the `agent` label and starts Claude (owner only), and Claude opens the pull request itself. Replaces the `claude` label step.
### Fixed
### Security
- Updated Vite and two helper packages to versions without known high or critical security issues (lock file only; no new packages).
