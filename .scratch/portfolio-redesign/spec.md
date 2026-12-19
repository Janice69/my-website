# feature: Notebook redesign with self-managed categories

**Status:** needs-owner-approval

## Why

Most visitors will arrive from Janice's LinkedIn profile, often on a phone, and give the
site under a minute. The current look feels childish, and the page opens with general
cards before showing any work. Janice also wants to run the site herself without any
code: add a project, video or experiment, choose where it shows, and publish it.

## Who uses it

- **Visitors** (recruiters, hiring managers, people she meets): see who she is, what she
  builds and how to reach her.
- **Janice** (the only admin): signs in at `/admin` to manage everything.

## What visitors see

The "Field notebook" look chosen from the mockups
(https://claude.ai/artifact/7RBYewiuW47rF2FLjQ1hsd#artboard-Notebook):
grid-paper top section, serif headings, small handwritten notes, the watercolour avatar
as a taped photo.

Home page, top to bottom:

1. **Intro**: a short greeting, a one-line pitch, a short paragraph, and two buttons
   (see my work, LinkedIn). All of it can be edited in the admin area.
2. **Now building** note: a short line about what she's working on now, such as the
   HDB resale project. It can be edited and hidden.
3. **One section per category**, in the order Janice sets, for example
   "Things I've built" (projects), "Videos" and "Playground". Each section shows that
   category's published items as cards.
4. **How I got here**: her logistics → Excel → data → AI story, editable.
5. **Contact**: LinkedIn, email and CV links, editable.

Each item has its own page with its cover, the story (why, what she built, what she
learned), tags, links (live site, GitHub) and, for videos, the video playing on the page.

There is no Power BI or VBA section, because that work belongs to her employer. Power BI
and data skills appear in the intro and the story instead.

## What Janice can do in the admin area, without code

- **Categories**: add, rename, reorder, hide or delete a category, and set its heading
  and short handwritten note. Starts with: Projects, Videos, Playground.
- **Items**: add, edit, delete, publish or hide. Each item has a title, category,
  status (Live, In progress, Coming soon), one-line summary, longer story, cover image
  upload, gallery images, tags, live link, GitHub link and video link.
- **Order**: move items up and down inside a category, and mark one item as featured.
- **Page text**: intro, avatar, now-building note, story and contact links.
- **Preview**: see an item as visitors will before publishing it.

## Acceptance criteria

- [ ] The home page matches the chosen notebook look on desktop and on an Android phone.
- [ ] A new category added in the admin area shows on the home page without code changes.
- [ ] A YouTube or Vimeo link on an item plays on that item's page.
- [ ] Hidden categories, and draft items, never show to visitors.
- [ ] Existing content (Human Bingo, Pingly, About text) carries over without loss.
- [ ] Every admin change is saved to `data/content.json`. There is still no database.
- [ ] The text is readable (good contrast), and the site works with a keyboard.
- [ ] `npm run build` and `npm audit --audit-level=high` pass, and the browser tests in
      `tests/e2e/` are updated and pass.

## Not in this change

- Pulling projects in automatically from GitHub (an option for later, see below).
- A blog, more than one admin, or a database.
- Hosting and going live (see `docs/deploy.md`).

## Open questions for Janice

1. **GitHub import:** should the admin area have an "Import from GitHub" button that
   lists your public repositories and fills in a draft item from one? It saves typing,
   and you'd still review each draft before publishing. Suggested: later, as a second step.
2. **Project details:** a one-line description and a link for Insights Buddy, Rec,
   Sherlock Holmes and the HDB resale project. These go in through the admin area after the
   build, so they don't block it.
