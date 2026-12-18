# Findon-Software

The domain in `CNAME` serves static files from the repository root. No server-side templates, package installation or hosting changes are needed. Use Node.js 22.18+ to regenerate the checked-in HTML, then serve the root locally:

```powershell
node build.mjs
node --test release.test.mjs
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/`. Keep `index.html`, `games/` and `sitemap.xml` in sync with the source data. The build replaces only the paired `metadata`, `navigation` and `portfolio` comment blocks on the homepage. It reuses the homepage head and contact/footer markup on game pages. Edit `build.mjs` rather than the generated blocks or individual game pages.

## Publishing a game

1. Add an entry to `games.json` using the public URL slug as its key. Follow an existing entry for the descriptions, platforms, store URLs, accessibility details and SEO text. Leave unverified languages, accessibility or YouTube video ID empty. The accent is optional; choose a light colour with sufficient contrast against navy.
2. Add official 16:9 WebPs in `img/games/<slug>/`: `hero.webp`, then `1.webp`, `2.webp`, etc. in screenshot description order. Supply each at 1920 x 1080 and a `-small.webp` version at 720 x 405. Never hotlink store artwork. Current images are from the PlayStation listings linked in the catalogue.
3. Set `release` to the UK calendar date (`YYYY-MM-DD`) or leave empty for an undated announcement. `auto` changes the PlayStation link at midnight in London, including on an open page. Use `announced` to withhold the date, `upcoming` to keep the wishlist open or `released` to force availability. Update or clear dates and platform-specific `releaseNote` when plans change. Rebuild after editing and at launch for non-JavaScript visitors.
4. Run the build and tests above. Check the local page, store destinations, gallery and consent state. Include the generated files with the data and assets. Remove obsolete generated directories explicitly if retiring a URL.

## Adding work

Add a `projects.json` record and a local 16:9 image under `img/work/`. The first two records are featured. Use a public demonstration with no personal or confidential data, or an original technical diagram. Describe the actual involvement and outcome; use an empty `url` when there is no verified destination. Rebuild as above.

Public product imagery: [E-PGME](https://epgme.uk/Images/gallery/large/01.jpg), [Kribik](https://kribik.com/tasker/images/screenshot4.webp), [AI Medical Scribe demo](https://github.com/hutchpd/AI-Medical-Scribe/blob/main/demo.gif) and [RectangleRooms](https://rectanglerooms.findonsoftware.com/games/shikaku). The [Console Foundry render](https://consolefoundry.com/chess.webp) retains its model and CC BY 4.0 credits on the homepage.