# feature: Notebook redesign with a self-managed portfolio

**Status:** approved by Janice on 2026-12-20 (decision card in the project thread).
Mockups: https://claude.ai/artifact/7RBYewiuW47rF2FLjQ1hsd (Home page, My journey, Admin pages)

## Why

Most visitors arrive from Janice's LinkedIn profile, often on a phone, and give the site
under a minute. The old look felt childish and opened with general cards before any work.
Janice also wants to run the site herself without code: add an app, video or creative
piece, tag it, publish it.

## Who uses it

- **Visitors** (recruiters, hiring managers, people she meets): see who she is, what she
  builds, try it, and reach her.
- **Janice** (the only admin): signs in at `/admin` to manage everything.

## Home page (`/`)

"Field notebook" look: grid paper, serif headings, small handwritten notes.

1. **Hero**: "hi, I'm Janice", heading "A curious builder of *useful and fun things.*", the
   line "Data analyst by day, builder by curiosity. I like turning repetitive work into
   something automatic, and trying creative ideas with AI.", buttons "See what I've built"
   and "LinkedIn", and her first-site avatar as a taped polaroid with a "now building" caption.
2. **Walking doodles**: a duck, a dog and a bunny walk across under the hero. They stay
   still for people who ask for reduced motion.
3. **Portfolio**: one list of cards with filter chips (All, then each type that has
   published items). Each card: cover picture, status and type, title, one line, tags, and
   "Open ↗" (or "Watch ↗" for videos). Tapping a card opens the item's link in a new tab.
   There are no write-up pages.
4. **Contact**: "Let's build something useful." with LinkedIn, plus Email and CV when set.

## My journey page (`/journey`)

Heading "I didn't know what I liked, *so I tried things.*" and the line "This is my
learning journey, not my CV. Each step taught me a little more about what I enjoy, and
gave me one more skill to build with." Then a timeline of steps; each has a year, a
"picked up" label, a title, the role and place, a short story and a handwritten
"what I learned" note. Ends with "See what it turned into." and a link to the portfolio.
Starting steps come from her LinkedIn and her own words (GEODIS 2011 → AI team 2026).

## Admin (`/admin`), no code needed

- **Items**: add, edit, delete, publish or keep as draft, move up or down. Fields: title,
  type, status (Live, In progress, Coming soon), one-line summary, cover picture upload,
  where the card opens (app or YouTube link), optional GitHub link, tags.
- **Types**: add, rename, hide. Starts with Apps, Videos, Creative.
- **Journey**: add, edit, delete and reorder steps.
- **Page text**: hero text, "now building" caption, LinkedIn, email and CV links.

## Never shown

Power BI or VBA work files (employer-owned), TidyGrid Recon, the Singapore resale home
finder, "no computer science degree".

## Starting content

Insights Buddy, Solve the Case, Pingly and Human Bingo (all Live, real screenshots, links to
the live apps only), plus a draft video slot.

## Acceptance criteria

- [ ] Home and journey pages match the mockups on desktop and on a phone-sized screen.
- [ ] A type added in the admin area shows as a filter chip once it has a published item.
- [ ] Hidden types and draft items never reach visitors (not even in the API response).
- [ ] Cards open the item's link in a new tab.
- [ ] Uploaded cover pictures are saved as files; only images under 5 MB are accepted.
- [ ] An old `data/content.json` (with `about` and `projects`) still loads, converted.
- [ ] Walking doodles stop when the visitor prefers reduced motion.
