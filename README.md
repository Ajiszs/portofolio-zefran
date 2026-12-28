# ZEFRAN AZIS — Independent Visual Practice

Portfolio site for still and moving images. Built with [Astro](https://astro.build): static HTML, almost no
JavaScript, and every photo resized and converted to WebP at build time.

```powershell
npm install        # once
npm run dev        # local preview at http://localhost:4321
npm run build      # production site in dist/
npm run preview    # serve dist/ locally
```

Your original exports in the parent folder are never touched — the site keeps its own copies in
`src/assets/projects/`.

---

## Where things live

| What | Where |
| --- | --- |
| Name, email, Instagram, location, domain | `src/data/site.ts` |
| One file per project (series or film) | `src/content/projects/*.md` |
| The photos for each project | `src/assets/projects/<slug>/<slug>-01.jpg …` |
| Self-hosted video files (optional) | `public/video/` |
| About page copy | `src/pages/about.astro` |
| Colours, type, spacing | `src/styles/global.css` |

## Placeholders

Anything written in **[square brackets]** is a placeholder. It shows on the site with a dashed lime
outline so nothing unfinished slips through. Replace the value (and remove the brackets) and the
outline disappears. To find every one:

```powershell
Select-String -Path src\**\*.* -Pattern '\[[^\]]+\]' | Where-Object { $_.Line -notmatch 'categories|\[\]' }
```

Before going live, at minimum fill in: `email`, `instagram`, `location` and `url` in `src/data/site.ts`;
the `[Project notes…]` paragraph in each project file; and the Who / Philosophy lines on the About page.

## Adding a photo series

1. Create `src/assets/projects/night-market/` and copy the photos in, named in sequence:
   `night-market-01.jpg`, `night-market-02.jpg`, …  (Export at 3000–6000 px on the long edge, sRGB.
   No need to make small versions — the build does that.)
2. Copy an existing file such as `src/content/projects/mural.md` to `night-market.md`.
   The file name becomes the URL: `/work/night-market/`.
3. Edit the front matter:

```yaml
---
title: Night Market
categories: [photography, personal]   # photography | film | personal  (first one is shown on cards)
year: 2025
order: 6                              # position in the archive, lower = earlier
featured: true                        # show on the homepage
summary: One or two sentences that introduce the series.
location: Jakarta
equipment: Sony α7 III · 35mm
role: Photography
credits:
  - role: Photography
    name: Zefran Azis

cover: ../../assets/projects/night-market/night-market-01.jpg
coverAlt: Describe the cover photo for screen readers.

gallery:
  - src: ../../assets/projects/night-market/night-market-02.jpg
    alt: Describe the photo.
    span: 12          # width on a 12-column grid: 12 = full, 6 = half, 4 = third …
  - src: ../../assets/projects/night-market/night-market-03.jpg
    alt: Describe the photo.
    span: 5
    start: 2          # optional: which column it starts in — use it for asymmetric offsets
  - src: ../../assets/projects/night-market/night-market-04.jpg
    alt: Describe the photo.
    span: 4
    start: 8

closing:              # optional final frame
  src: ../../assets/projects/night-market/night-market-09.jpg
  alt: Describe the photo.
---

Project notes go here, as normal paragraphs.
```

**Composing a gallery.** Each row holds up to 12 columns. Some patterns that work well:

- Anchor: one landscape at `span: 12` (or `10` with `start: 2`).
- Staggered pair of portraits: `span: 5, start: 2` + `span: 4, start: 8`.
- Detail triptych: three at `span: 4` (starts 1, 5, 9).
- Portrait + landscape: `span: 4, start: 1` + `span: 7, start: 6`.

On phones everything becomes a single full-width column automatically.

## Adding a film

Open `src/content/projects/film-01-placeholder.md` — the comments in it walk through it. In short:
rename it, add a cover still, then fill in `video`:

```yaml
video:
  provider: youtube     # youtube | vimeo | file
  id: AbCdEfGhIjK       # the id from the YouTube/Vimeo URL
  ratio: "2.39 / 1"     # optional, defaults to 16 / 9
```

For `provider: file`, put a compressed MP4 (H.264, ~1080p, ideally under 50 MB) in `public/video/` and
set `id: /video/your-film.mp4`. Camera originals (the 1–2 GB `C00xx.MP4` files) are far too large for
the web — export a delivery version first, or upload to YouTube/Vimeo.

Nothing autoplays. YouTube/Vimeo players load only after the visitor presses play.

Any `gallery` on a film is shown as **film stills**. Set `placeholder: false` once it is real, or
`draft: true` to hide an entry entirely.

## Your portrait on the About page

Put a photo at `src/assets/about/portrait.jpg`, then in `src/pages/about.astro` uncomment the two
`portrait` import lines and the `<Photo …>` line, and delete the `<FilmFrame …>` placeholder below it.

## Deploying

The `dist/` folder is a plain static site — it works on Vercel, Netlify, Cloudflare Pages or GitHub
Pages. Set the real domain in `src/data/site.ts` (`url`) first: it is used for canonical links,
the sitemap and link previews.

## Notes

- **Node / Astro version.** The site uses Astro 6 because this machine has Node 22.20. npm reports
  advisories against Astro 6; most concern server-rendered sites, which this is not, but upgrading is
  still worth doing: install Node 22.23 or newer, then run `npm install astro@latest`.
- The build removes Astro's copies of your full-resolution originals from `dist/`, so only resized
  versions are ever published (see `astro.config.mjs`).
- Motion respects the visitor's "reduce motion" setting. Page transitions use the browser's native
  View Transitions (Chrome, Edge, Safari 18.2+); other browsers simply navigate normally.
