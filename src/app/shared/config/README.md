# Configuration guide

Everything on the page comes from [`config/open-profiler.config.json`](../../../../config/open-profiler.config.json). The shape of the file is defined by [`OpenProfilerModel`](../models/open-profiler.model.ts).

## General rules

- A section you leave out or leave empty is not shown.
- Dates use `YYYY-MM-DD`. An entry without an `end` date reads "Now".
- Local images live in `src/assets` and are referenced with relative paths, such as `./assets/avatar.webp`.
- Text fields are plain strings. Only `about` accepts HTML.

## Fields

### `banner`

| Field                  | Notes                                                                                                                                                                         |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`, `role`, `city` | Shown at the top. The city follows the role on the same line.                                                                                                                 |
| `headline`             | One sentence under your name, set in larger type.                                                                                                                             |
| `headlineHighlight`    | A phrase from `headline` to mark with the primary color. Ignored if it does not appear in the headline.                                                                       |
| `socials`              | A list of `{ "icon": "github", "redirect": "https://..." }`. Known icons get a proper label, such as GitHub or LinkedIn. Other icons are labelled with the site they link to. |
| `avatarUrl`            | Square images work best.                                                                                                                                                      |

### `experiences` and `education`

Each entry has `title`, `company`, `date`, and optionally `description`, `badges` and `children`. Use `children` for roles held inside one employer, for example client engagements. Entries are sorted by start date.

### `badges` (skills)

Skills are grouped, and the groups are merged into one set of logo tiles. Each skill is `{ "label": "Angular", "icon": "angular" }`.

Logos are single-color SVG files stored in `src/assets/skills`, named after the icon in lowercase. A dot becomes `dot`, so `web3.js` looks for `web3dotjs.svg`. You can take logos from [Simple Icons](https://simpleicons.org), which no longer has some brands (Java, VS Code and AWS among them); [Devicon](https://devicon.dev) (MIT) has them, and the Java logo here comes from there. A skill without a file shows an empty tile, so add the logo or remove the skill. Skills listed inside an experience entry show only their label.

### `projects`

| Field                 | Notes                                                                                                            |
| --------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `name`, `description` | Required.                                                                                                        |
| `redirect`            | The whole card links here.                                                                                       |
| `heroLink`            | Cover image. Add `heroWidth` and `heroHeight` in pixels so the page reserves the right space and never crops it. |
| `stack`               | A list of technologies, shown as "Built with ...".                                                               |
| `socials`             | Extra links under the card, with the same format as in `banner`.                                                 |

### `github`

`{ "username": "your-user" }` enables the activity section. Run `npm run stats` to download your numbers into `config/github-stats.json`.

The same user name drives the **Contributions** section (repositories you do not own where your pull requests were merged). Add `"contributions": { "limit": 4 }` to show fewer than the default 6, or `"contributions": false` to hide the section. To keep specific repositories out, list them in `config/contributions.hidden.txt`: one `owner/name` or `owner` per line, `#` for comments.

### Languages

`config/open-profiler.config.json` is the English page (`/`) and `config/open-profiler.config.it.json` the Italian one (`/it/`). Keep the same structure and translate only the texts; a test fails if dates, links or icons differ. `config/seo.config.it.json` holds the Italian title and description.

### `color`

`primary` is your brand color. `light.background` and `dark.background` override the page backgrounds and are optional.

### `animations`

Set to `false` to switch off every transition.

## Before you publish

Update [`config/seo.config.json`](../../../../config/seo.config.json), `src/llms.txt`, `src/sitemap.xml` and `src/robots.txt` with your own domain, and replace `src/assets/og-image.jpg` with your own image (1.91:1, under 300 KB, for example 1800 × 945).
