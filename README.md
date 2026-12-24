# Vasu-Kut Carbon Exchange

Static, responsive React marketplace catalogue inspired by carbon project discovery workflows, with its own Vasu-Kut visual identity. No backend, user accounts, market prices, purchasing or retirement workflows are included.

## Run locally

Requires Node.js 24 and npm.

```sh
npm install
npm run dev
```

Open the URL printed by Vite. Production validation:

```sh
npm test
npm run build
npm run preview
```

## Three pages

- `#/` — homepage with a full-width auto-rotating featured-project carousel, real dataset statistics, categories and search.
- `#/search` — query, category, country, status, sorting and 12-project pagination. Defaults to India and Registered; users can explicitly clear either filter. Filters are represented in URL parameters for shareable searches.
- `#/project/1842` — full project details by VCS ID; replace 1842 with another ID.

The hash URLs and relative Vite base support GitHub Pages project subpaths without a custom web server or redirect.

## Dataset

All 5,430 records were extracted from the provided `Projects.xlsx` project worksheet; the 20 original columns are preserved in `src/data/projects-*.json`. The file contains 137 distinct nonblank countries and 1,621 records whose status is Registered. Categories are derived heuristically from the name, sectoral scope and AFOLU activity, for navigation only; they are not official registry labels. Source fields, including missing data and registry status, are retained. Source credit prices, issued credit balance and availability were not present. The site displays deterministic illustrative INR prices per tonne in the requested ₹10,000–₹15,000 range, not actual market quotes. Illustrative available tonnes are generated independently for each project in the range 500–50,000; these values are not verified inventory or issued credit balances. Estimated annual reduction/removal figures are not tradable credit quantities. The catalogue is a snapshot and does not validate current registration or credit issuance.

## Photography

84 public-domain or CC0 illustrative photos from Wikimedia Commons are bundled in `public/images`. Source pages, creators and license labels are in `src/images.mjs`, `src/image-library.mjs` and the website footer. Project IDs determine the preferred category image; the result-page allocator chooses a different unused image when needed so no two cards on a page repeat a photograph. The selected photo key is passed to the detail page. Images are illustrative, not actual project site photographs, and can recur on different result pages. To refresh the images from the original sources, run `node scripts/fetch-images.mjs` (requires internet).

## GitHub Pages deployment

1. Create or select a repository authorized to host this catalogue publicly.
2. Commit the project source to the repository's `main` branch (do not commit `node_modules` or `dist`).
3. In repository **Settings → Pages → Build and deployment**, select **GitHub Actions**.
4. Run the `Deploy carbon exchange to GitHub Pages` workflow or push to `main`.
5. When deployment succeeds, open the URL shown in the workflow's deployment job.

The included `.github/workflows/pages.yml` installs dependencies on Node 24, runs tests, builds the site and deploys the `dist` folder.

## Tests

`npm test` verifies the full row count, unique IDs, source fields, filters, search, sorting, no-results handling and missing estimates. A local browser smoke test also validated routing, filters, sorting, pagination, empty state, mobile overflow and image loading on the built site. The complete dataset makes the JavaScript bundle roughly 2.24 MB before gzip (about 429 KB compressed). No backend or runtime network is needed to read the catalogue.
