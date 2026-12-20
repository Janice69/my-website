# Learning glossary

Technical terms, in plain English. Agents add new terms as they come up. (Terms about *your
app's subject*, such as "member", "claim" or "dashboard", go in `GLOSSARY.md` instead.)

Format: **Term**: what it is, in one sentence. *Like:* an everyday comparison.

**Git**: a tool that saves snapshots of your project, so you can see what changed and go back. *Like:* save points in a game.

**Branch**: a separate copy of the project's history to work on, without touching the main version. *Like:* a draft copy of a document.

**Pull request (PR)**: a request to merge a branch into the main version, where changes get reviewed first. *Like:* sending a draft to your manager for sign-off.

**Test**: code that checks other code does what it should. *Like:* a checklist an inspector ticks off.

**TDD (test-driven development)**: writing the test before the code, so you know exactly what "working" means. *Like:* writing the exam answer key before teaching the lesson.

**CI (continuous integration)**: a machine that re-runs all the checks on every pull request. *Like:* a second inspector who didn't build the thing.

**Environment variable**: a setting given to the app when it starts (like a database address or a secret key), kept out of the code. *Like:* a key handed over at the door instead of written on the wall.

**Hook**: a small script Claude Code runs automatically before or after each action. *Like:* a security guard checking every bag.

**GitHub Actions**: GitHub's own computers, which run jobs for you when something happens in your repository (a new pull request, a label added to an issue). *Like:* a rule in your inbox that files every email from your bank.

**Workflow file**: a file in `.github/workflows/` that tells GitHub Actions what to do and when. *Like:* a recipe card pinned in the kitchen.

**Label**: a coloured tag on a GitHub issue. Adding the `claude` label hands the issue to the agent. *Like:* a sticky note saying "for Sam" on a folder.

**Repository secret**: a password or token stored in GitHub's settings, which workflows can use but nobody can read back. *Like:* a locked key box that only the cleaner's code opens.

**Static preview**: a copy of the site's pages that works without the server, so it can be opened from a simple link. Nothing you change in it is saved. *Like:* a printed brochure of a shop: you can look, but you can't buy.

**Upload folder** (`data/uploads/`): where pictures you upload in the admin area are kept on the server. Back it up together with `data/content.json`. *Like:* the photo album that goes with your notebook.

**Reduced motion**: a phone or computer setting for people who find animation uncomfortable. When it's on, the walking animals stand still. *Like:* a "do not disturb" sign the site respects.

**Cloudflare Worker**: a small program that Cloudflare runs on its own computers around the world, close to each visitor. Your website's server part runs as one. *Like:* a shop assistant who stands in every branch at once.

**D1**: Cloudflare's database, where your site's text, items and uploaded pictures are kept. *Like:* a filing cabinet that stays put even when the shop is redecorated.

**Wrangler**: Cloudflare's command-line tool for uploading a new version of a Worker. *Like:* the delivery van that takes the new shop display to the store.
