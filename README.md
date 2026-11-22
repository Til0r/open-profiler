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
- **GitHub activity.** The page shows your contributions for the last year, your repositories, stars and main languages. A build step downloads the numbers, so visitors never call GitHub.
- **Light and dark themes.** The switch remembers the visitor's choice, and your primary color adapts to both.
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

## GitHub activity

`npm run stats` downloads your public numbers and writes them to `config/github-stats.json`. It also runs before every `npm run build`. If GitHub is unreachable, the script keeps the previous file and the build continues. The contribution calendar comes from [github-contributions-api.jogruber.de](https://github-contributions-api.jogruber.de), because GitHub's REST API does not expose it without a token.

## Build and deploy

```bash
npm run build
```

The static site lands in `dist/open-profiler/browser`. Upload that folder to any static host, such as Netlify, Cloudflare Pages or GitHub Pages. If you push a tag, the [release workflow](./.github/workflows/release.yml) builds the project and attaches the archive to a GitHub release.

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Development server with reload |
| `npm run build` | Production build with prerendering |
| `npm run stats` | Refreshes the GitHub numbers |
| `npm test` | Unit tests |
| `npx ng lint` | Linting |

## Contributing

Contributions are welcome. Read [CONTRIBUTING](./CONTRIBUTING.md) before you open a pull request.

## License

Open Profiler is released under the [MIT License](./LICENSE).
