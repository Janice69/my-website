# Janice Chew portfolio user guide

<!-- /document adds a section for each feature people can see. Write for someone who has never used the site. -->

## Getting started
1. Open the site's address (`http://localhost:3000` when running it on your own computer).
2. Visitors need no sign-in. To edit, go to `/admin` and sign in with the email and password from your `.env` file (or the host's settings).

## Features

### What visitors see
- **Home page**: your hello, a short intro, your picture, a duck, dog and bunny walking along, then your **Portfolio**. Each card opens your live app (or YouTube video) in a new tab. If you have published items of more than one type, filter buttons (All, Apps, Videos, ...) appear above the cards.
- **My journey** (`/journey`): your learning timeline, oldest step first.
- Old addresses `/about` and `/projects` now lead to the home page.

### Editing the site (admin)
1. Go to `/admin` and sign in.
2. **Items**: add, edit or delete portfolio items, and use the ▲ ▼ arrows to change their order. Each item has a title, type, status (Live, In progress, Coming soon), a one-line summary, a cover picture, the link the card opens, an optional GitHub link and tags. Choose **Draft** to hide an item while you work on it.
3. **Types**: rename a type, change the small label shown on cards, hide a whole type, or add a new one. A type only appears to visitors once it has a published item.
4. **My journey**: edit, add, remove or reorder steps. Tick "Turning point" for a yellow dot or "Where I am now" for a rust dot.
5. **Page text and picture**: change the words on both pages, your contact links (Email and CV buttons only show when filled in) and your picture.
6. Press **Save** in each section. Changes go live straight away and are written to `data/content.json` on the server. Uploaded pictures are saved in `data/uploads/`.

You stay signed in for 8 hours, or until the server restarts.

## Getting help
This is a personal site: Janice maintains it.
