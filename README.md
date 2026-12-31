# parkland.consulting

The website for Parkland Consulting Group. Plain HTML and CSS, no build step, hosted on Cloudflare Pages.

## Pages

| URL | File |
| --- | --- |
| `/` | `index.html` |
| `/services/` | `services/index.html` |
| `/services/under-the-hood/` | `services/under-the-hood/index.html` |
| `/services/growth-strategy/` | `services/growth-strategy/index.html` |
| `/services/scale-strategy/` | `services/scale-strategy/index.html` |
| `/services/communication-strategy/` | `services/communication-strategy/index.html` |
| `/about/` | `about/index.html` |
| `/book/` | `book/index.html` |

Shared styles live in `assets/styles.css`. Old WordPress URLs are redirected in `_redirects`.

## Cloudflare Pages settings

- Framework preset: None
- Build command: leave empty
- Build output directory: `/`

## Common edits

- **Booking link:** change `CAL_LINK` near the bottom of `book/index.html`, plus the fallback link above it.
- **Prices:** search the files for `[PRICE]`, `[MONTHLY RATE]` and `[X WEEKS]`.
- **Accent color:** change `--accent` at the top of `assets/styles.css` (the logo and favicon also use `#C8F04B`).

## Preview locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## After editing styles

Pages load `assets/styles.css?v=...`. When `styles.css` changes, update the `v=` value on every page (the first 8 characters of `sha1sum assets/styles.css`) so browsers fetch the new file.

## Responsive and accessibility checks (run before every publish)

Serve the site locally with `python3 -m http.server 8765`, then run `node checks/responsive.js`. It checks every page at nine screen widths, then runs `checks/a11y.js`, an automated WCAG 2.2 AA check (contrast, image descriptions, headings, link and button names, form labels, tap target sizes, landmarks). Both must pass before anything goes live. A fuller manual accessibility review happens quarterly (January, April, July, October).
It loads every page at 320, 360, 390, 430, 768, 1024, 1280, 1440 and 1920 pixels wide and fails if
anything scrolls sideways or sticks out past the edge of the screen. Add new pages to the list in the script.

## Fonts

Fonts are hosted with the site in `assets/fonts` (Latin subsets, WOFF), not loaded from Google:
Bricolage Grotesque (headlines), IBM Plex Sans (body), IBM Plex Mono (labels) and Familjen Grotesk (logo).
All are free under the SIL Open Font License; the license files sit next to the fonts.

## Insights (articles)

Articles live in `tools/insights_content.py`. Add a new entry at the top of the list, then run
`python3 tools/build_insights.py`. It builds `/insights/`, each article page, the RSS feed and the sitemap entries.
Each article follows the same shape: the short answer, a graphic, an example, The Move (three steps),
a Pattern Check and a Pattern Card. Add new article URLs to `checks/responsive.js`.
