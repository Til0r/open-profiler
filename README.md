<p align="center">
  <img src="./docs/banner.png" alt="Open Profiler: a clean, fast portfolio template for Angular, configured with one JSON file" />
</p>

<p align="center">
  <a href="./LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-1ca955?style=flat-square" /></a>
  <img alt="Angular 22" src="https://img.shields.io/badge/Angular-22-0a0a0b?style=flat-square&logo=angular&logoColor=white" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-0a0a0b?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img alt="Lighthouse 100 on every category" src="https://img.shields.io/badge/Lighthouse-100%20%C3%97%204-1ca955?style=flat-square" />
</p>

# Open Profiler

Open Profiler is a portfolio template built with Angular. You fork it, edit one JSON file and deploy the result as static files. The page is prerendered, so search engines and AI crawlers read your content without running JavaScript.

<p align="center">
  <img src="./docs/preview-light.png" alt="Open Profiler in light mode" width="49%" />
  <img src="./docs/preview-dark.png" alt="Open Profiler in dark mode" width="49%" />
</p>

## What you get

- **One configuration file.** Name, bio, experience, skills, projects and contact details all live in [`config/open-profiler.config.json`](./config/open-profiler.config.json). Sections you leave empty disappear.
- **GitHub activity.** The page shows your contributions for the last year, your repositories, stars and main languages. It ships with the numbers from the last build, then the visitor's browser fetches fresh ones, so they stay current without a redeploy.
- **Contributions.** A list of the repositories you do not own where your pull requests were merged, found on GitHub at build time. A plain text file, [`config/contributions.hidden.txt`](./config/contributions.hidden.txt), keeps repositories you do not want to show out of the page and out of the repository.
- **Two languages.** English at `/` and Italian at `/it/`, each prerendered with its own title, description, canonical address and `hreflang` links. The Italian content lives in [`config/open-profiler.config.it.json`](./config/open-profiler.config.it.json).
- **A hero with character.** On desktop the portrait is drawn as a grid of dots that part around the cursor and spring back. Touch devices, reduced-motion settings and small screens get the plain photo.
- **Light and dark themes.** The switch remembers the visitor's choice, and your primary color adapts to both.
- **Gentle motion.** Sections and project covers ease in as you scroll, powered by [anime.js](https://animejs.com). Set `animations` to `false` to turn it all off. The page already skips motion for visitors who ask for reduced motion.
- **Search and AI visibility.** Static prerendering, canonical and social meta tags, JSON-LD for the person and their projects, `robots.txt`, a sitemap and an `llms.txt` file.
- **Fast and accessible.** Lighthouse scores 100 on performance, accessibility, best practices and SEO, on mobile and desktop.

## Quick start

You need Node.js 24 (see [`.nvmrc`](./.nvmrc)).

```bash
git clone https://github.com/<your-user>/open-profiler.git
cd open-profiler
npm install
npm start
```

The app runs at `http://localhost:4200`. Edit the config, save, and the page reloads.

## Configure it

1. Edit [`config/open-profiler.config.json`](./config/open-profiler.config.json). The [configuration guide](./src/app/shared/config/README.md) lists every field.
2. Set your GitHub user name under `github.username` to enable the activity section.
3. Update [`config/seo.config.json`](./config/seo.config.json) for the page title, description and social image.
4. Replace the avatar and project images in [`src/assets`](./src/assets).

| Key | What it controls |
| --- | --- |
| `banner` | Name, role, city, headline, social links and avatar |
| `about` | The bio, as a short HTML string |
| `experiences`, `education` | Dated entries, with optional nested entries and technologies |
| `badges` | Skills, shown as logo tiles |
| `projects` | Cards with a cover image, links and a "Built with" line |
| `contact` | Email address and the closing message |
| `color` | Primary color and optional theme backgrounds |
| `github` | Your user name for the activity section |
| `animations` | `false` switches off every animation and transition |

## GitHub activity

`npm run stats` downloads your public numbers and writes them to `config/github-stats.json`. It also runs before every `npm run build`, and a [scheduled workflow](./.github/workflows/stats.yml) refreshes the file every day. If GitHub is unreachable, the script keeps the previous file and the build continues. The contribution calendar comes from [github-contributions-api.jogruber.de](https://github-contributions-api.jogruber.de), because GitHub's REST API does not expose it without a token.

The file is what crawlers and the first paint see. In the browser, `GithubStatsService` then asks GitHub for fresh numbers and keeps the answer in `localStorage` for six hours, which stays well inside the 60 unauthenticated requests per hour GitHub allows. If a request fails, the numbers from the build stay on screen. This means a visitor's browser contacts `api.github.com` and `github-contributions-api.jogruber.de`. To avoid that, drop the `GithubStatsService` call from `PageComponent`.

Both scripts skip the download when their file was already refreshed today, so a few builds in a row do not use up GitHub's hourly limit. Run `npm run stats:force` to download anyway.

## Contributions

`scripts/github-contributions.mjs` asks GitHub for your merged pull requests in repositories you do not own, groups them by repository and writes `config/github-contributions.json`. It runs with `npm run stats` and before every build. Each row shows the repository, its description, language and stars, and a link to your merged pull requests there.

- **Hide a repository.** Add `owner/name` (or just `owner` for everything from that owner) to [`config/contributions.hidden.txt`](./config/contributions.hidden.txt), one per line. The script removes it before writing the JSON, so a hidden name never reaches the repository or the page. The script logs what it found, what it hid and any entry that matched nothing.
- **Show fewer.** `"github": { "username": "...", "contributions": { "limit": 4 } }` caps the list (the default is 6).
- **Turn it off.** `"contributions": false` under `github`.
- **Higher limits.** Set `GITHUB_TOKEN` and the script uses it; the stats workflow already does.

## Languages

The page is built once per language: `/` is English and `/it/` is Italian, both prerendered. A visitor switches with the link next to the theme switch; nothing redirects automatically, because search engines should see both.

- **Content** comes from `config/open-profiler.config.<lang>.json`. It has the same structure as the English file, and a test fails if anything other than the texts drifts apart (dates, links, icons).
- **Interface texts** (menu, section names, buttons, "opens in a new tab") are in [`ui-strings.constant.ts`](./src/app/shared/constants/ui-strings.constant.ts).
- **Title, description and sharing image** come from `config/seo.config.<lang>.json`.
- **Add a language:** add it to `ELocale` and `LocaleConstant`, add its strings and config files, give it a route in `app.routes.ts` and add it to `src/sitemap.xml`.
- **Drop Italian:** delete the `it` route, the Italian files and the `ELocale.It` entries.

## Build and deploy

```bash
npm run build
```

The static site lands in `dist/open-profiler/browser`. Upload that folder to any static host, such as Netlify, Cloudflare or GitHub Pages.

For Cloudflare there is a ready-made path: copy [`.env.example`](./.env.example) to `.env` and set `CLOUDFLARE_ACCOUNT_ID` (git ignores `.env`, so the ID never reaches the repository), edit the worker name and route in [`cloudflare.config.ts`](./cloudflare.config.ts), then run `npm run deploy:cloudflare`. In GitHub Actions, the [deploy workflow](./.github/workflows/deploy.yml) reads `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` from repository secrets, and waits for approval on a `production` environment. It builds the site, wraps the output for Cloudflare and deploys it.

The build also publishes a `404.html` (the prerendered `/404` route, which Cloudflare serves for unknown addresses) and `/.well-known/security.txt`, generated from `contact.mail` with an `Expires` date a year ahead.

If you push a tag, the [release workflow](./.github/workflows/release.yml) builds the project and attaches the archive to a GitHub release.

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Development server with reload |
| `npm run build` | Production build with prerendering |
| `npm run stats` | Refreshes the GitHub numbers and contributions (once a day) |
| `npm run stats:force` | Same, ignoring the once-a-day check |
| `npm run build:cloudflare` | Production build, then packages it for Cloudflare |
| `npm run deploy:cloudflare` | Builds and deploys to Cloudflare |
| `npm test` | Unit tests |
| `npm run test:scripts` | Tests of the build scripts |
| `npx ng lint` | Linting |

## Contributing

Contributions are welcome. Read [CONTRIBUTING](./CONTRIBUTING.md) before you open a pull request. Every pull request runs lint, tests and a build. To report a vulnerability, see [SECURITY](./SECURITY.md).

## License

Open Profiler is released under the [MIT License](./LICENSE).
