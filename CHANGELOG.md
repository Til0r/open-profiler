# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

## 1.6.1 (2026-12-21)

### Bug Fixes

* **seo:** Publish an ISO 8601 timestamp for `ProfilePage.dateModified` on both language versions and keep sitemap dates in `YYYY-MM-DD` format.

## 1.6.0 (2026-12-19)


### Features

* **i18n:** Added an Italian version at `/it/`, prerendered with its own title, description, canonical address, `og:locale`, structured data and `hreflang` links, plus a language switch next to the theme switch. Interface texts live in one typed dictionary and the content in `config/open-profiler.config.it.json`
* **contributions:** Added a Contributions section that lists the repositories you do not own where your pull requests were merged, found on GitHub at build time. `config/contributions.hidden.txt` keeps repositories out of the page and out of the repository, and the script logs what it found and what it hid. Each row shows the owner's GitHub picture, saved in `src/assets/contributions` at build time so visitors never load it from GitHub, and repository descriptions are cleaned of emoji, `:shortcodes:` and colons
* **about:** The motto is a `motto` field in the config, shown under the bio as a large, colorless quotation without borders, with its own label, instead of a bold italic sentence inside the bio text
* **hero:** From the `md` breakpoint up the portrait moves to the right of the text and grows from 128 to 224 px (288 px on `lg`), so the hero uses its full width. On phones nothing changes
* **skills:** Added Vue.js, Git, GitHub, Chrome Extensions and Ethereum, with their logos, in both languages, and a test that every skill has its logo file. Java now uses the Java cup from [Devicon](https://devicon.dev) (MIT) instead of the OpenJDK mascot
* **404:** Added a "not found" page as a normal Angular route, prerendered and published as `404.html`, and set Cloudflare to serve it
* **security:** Generate `/.well-known/security.txt` from `contact.mail` at build time, with an `Expires` date a year ahead
* **console:** Added an easter egg in the browser console, with the hidden commands `hireMe()`, `skills()`, `projects()` and `coffee()`, all read from the config
* **github-stats:** The browser now fetches fresh GitHub numbers after the page loads and keeps them for six hours. The page still ships with the numbers from the last build, which stay if the request fails
* **headers:** Added a `_headers` file with long-lived caching for hashed assets, security headers and a Content-Security-Policy whose script hashes are generated at build time
* **a11y:** Added a skip link, moved the navigation and footer outside `<main>`, and announced the links that open in a new tab
* **assets:** Redrew the project cover icons with one size, position and shadow, and centered the System Versions and Version Wizard covers
* **assets:** Redesigned the social preview image (light, wide-column grid, 1800×945, JPEG) so it stays sharp on high-density screens, and rebuilt the GitHub social preview banner in light mode, without the icon and with a wide-column grid
* **seo:** Added `twitter:image:alt` and `og:image:type`


### Bug Fixes

* **a11y:** The language switch shows the language name, so its accessible name matches its visible text
* **avatar:** Declared the portrait as 400×400, which is its real size, to stop the `NG02952` warning from `NgOptimizedImage`
* **husky:** Removed the deprecated lines from the pre-commit hook and switched `prepare` to `husky`


### Build System

* **deps:** Updated Angular to 22.3.4 (CLI and SSR to 22.3.2), anime.js to 5.1 and the remaining compatible packages. Jasmine 7 stays out because it breaks karma-jasmine
* **ci:** Added a test step for the build scripts to the CI workflow, and made the specs independent of their random order
* **stats:** The GitHub scripts skip the download when their file was refreshed today, so a few builds in a row no longer use up GitHub's hourly limit (`npm run stats:force` overrides), and `github-contributions` keeps the previous details of a repository when a lookup fails
* **seo:** The Content-Security-Policy script now reads every HTML page of the build, and the sitemap links the two languages with `xhtml:link` alternates


### Tests

* Added specs for the console easter egg, the GitHub numbers (calculation, service and the swap in `AppComponent`) and `scripts/csp-headers.mjs`


### Documentation

* Rewrote the GitHub activity section of the README for the browser refresh, and trimmed boilerplate from CONTRIBUTING

## 1.5.0 (2026-12-18)


### Features

* **ssr:** Prerender the page statically with hydration ([2b7b756](https://github.com/Til0r/open-profiler/commit/2b7b756fc728c66b5d40a123cc332802cd0dbf67))
* **github-stats:** Added a contribution heatmap and language stats ([397f1e4](https://github.com/Til0r/open-profiler/commit/397f1e4c56549b0bd15ecb5a8cb82a68130922ac))
* **ui:** Redesigned the page with a clean registry layout ([4ba5eac](https://github.com/Til0r/open-profiler/commit/4ba5eac98d02b4fdb4ed4ab011c31f4643de3a2d))
* **ui:** Added a dot portrait, local time and scroll motion ([ecb1854](https://github.com/Til0r/open-profiler/commit/ecb185424bb83e436af17582c7997b47875cc8b4))
* **content:** Updated the profile, projects and covers from the CV ([012540a](https://github.com/Til0r/open-profiler/commit/012540a6783b918fce9fea9663c71aad50c683b3))
* **seo:** Added structured data, `llms.txt`, `robots.txt` and a sitemap ([7719b2d](https://github.com/Til0r/open-profiler/commit/7719b2dfd9804089acd4f85ac89b898f3ae55464))
* **seo:** Updated the title, description and structured metadata ([4331906](https://github.com/Til0r/open-profiler/commit/4331906218fa286786aaf066a568050a60e0d92f))
* **brand:** Added the logo, favicons and social image ([e42893b](https://github.com/Til0r/open-profiler/commit/e42893b0f4e3ecb217d12c896a353f3ecfe218bd))
* **assets:** Redesigned the project covers ([3c7ce7d](https://github.com/Til0r/open-profiler/commit/3c7ce7d4d4411d8e4221acba1d5f129a8491672c))


### Build System

* Upgraded to Angular 22 and pinned the toolchain versions ([2e2c1f3](https://github.com/Til0r/open-profiler/commit/2e2c1f39bdb8c7f5fc19b42076fa808ec0cdc644))
* Added the Cloudflare deploy and the sitemap `lastmod` script ([f19b803](https://github.com/Til0r/open-profiler/commit/f19b8037c14bcc2e7347e230d2eac172f0864849))


### Continuous Integration

* Added pull request checks and a daily GitHub stats refresh ([10280de](https://github.com/Til0r/open-profiler/commit/10280de2a299ebf279e9528f4aca432f8c61a3d5))
* Added a manual Cloudflare deploy behind a `production` environment ([87eb7a2](https://github.com/Til0r/open-profiler/commit/87eb7a2cebb2c3e2e18e9e456b35febab8a639aa))


### Documentation

* Rewrote the README and the configuration guide ([512b214](https://github.com/Til0r/open-profiler/commit/512b214c1a295dea409baaf5cc2bef0b2f66a4b5))
* Added a security policy, issue templates and a pull request template ([505f797](https://github.com/Til0r/open-profiler/commit/505f7974ab3db5d9fbb2eacdf3acb7b23bfae060))

## 1.0.0 (2024-01-30)


### Features

* **about:** Added new section about ([91986e8](https://github.com/Til0r/open-profiler/commit/91986e8add011ebf78082900acea55bff807cdb0))
* **angular:** Migrated to last version angular cli ([048834e](https://github.com/Til0r/open-profiler/commit/048834e9d64a5c59e0219cb9d907004c18cf1d44))
* **angular:** Migrated to last version angular core ([7fd7491](https://github.com/Til0r/open-profiler/commit/7fd74910e78638e21487884086a124568f31d433))
* **avatar:** Added avatar to base information ([3c0fc3c](https://github.com/Til0r/open-profiler/commit/3c0fc3cca124c95c9c5d898fe2b5db0cf1ba7864))
* **city:** Added field city to base information ([60c76b9](https://github.com/Til0r/open-profiler/commit/60c76b9e0fd9a6472d822947296cea2e55aa189d))
* **CODE_OF_CONDUCT:** Created CODE_OF_CONDUCT.md ([7bde6ec](https://github.com/Til0r/open-profiler/commit/7bde6ecd5f00fff6dd436d34365b79e5a758c4b3))
* **color-schema:** Added color-schema switch, and fix shared classes ([baa9791](https://github.com/Til0r/open-profiler/commit/baa979188b91060e652322b0ef02b585b445daba))
* **color:** Adjust config color customization ([7578676](https://github.com/Til0r/open-profiler/commit/75786760b62a64de6386854b12feb35e24c9b538))
* **color:** Handled color properties to open-profiler config ([d1c6f7e](https://github.com/Til0r/open-profiler/commit/d1c6f7e1042d4a6bdaca88033f76e4416ba6cb10))
* **component:** Added signal ([0a8d454](https://github.com/Til0r/open-profiler/commit/0a8d4542c9e62c960826d65f13937e63386acdd3))
* **config:** Draft open profiler config ([67810a1](https://github.com/Til0r/open-profiler/commit/67810a19749d4d896ef5ddd844b6e8d841ef45c2))
* **config:** Update config with my personal information ([ac9204f](https://github.com/Til0r/open-profiler/commit/ac9204f7ccf4c8c96e052633883bdd3d14cc5cbf))
* **contact:** Added contact section ([3a356e5](https://github.com/Til0r/open-profiler/commit/3a356e5ef8585f03b043293e0b9fbaa31f11703e))
* **CONTRIBUTING:** Created CONTRIBUTING guidelines ([a955d31](https://github.com/Til0r/open-profiler/commit/a955d3155288f5d9d9e796657a262a68eb60c6d5))
* **css-freamework:** Added Tailwindcss ([c933999](https://github.com/Til0r/open-profiler/commit/c933999bec1007daeb571c72a0a00c6d5b2e916a))
* **education:** Added section education, created elements component badges and experience ([11866e5](https://github.com/Til0r/open-profiler/commit/11866e5c1ac03eb18586a55d2ef2b8470af640a1))
* **experience:** Added nested experiences, optimize icon generation ([76f0cb6](https://github.com/Til0r/open-profiler/commit/76f0cb6af35430bc9a8b7b665a669f7bf57be0a8))
* **font:** Added local font family ([d96f628](https://github.com/Til0r/open-profiler/commit/d96f628447c55ce135d7d5ceb8652783609e3d0e))
* **general:** Created models, env, installed lodash and fix style ([d6e4dfb](https://github.com/Til0r/open-profiler/commit/d6e4dfb11e0a72bbfee206796cef586beeb3b4d5))
* **general:** First draft ([5c822d7](https://github.com/Til0r/open-profiler/commit/5c822d73f35bea7702b23428c3de41afc9cdb5ce))
* **github-action:** Implemented a GitHub Action triggering on tags, executing the build process, and creating a release ([db3401f](https://github.com/Til0r/open-profiler/commit/db3401fbaecfbc83a4be9782917bec4947d55464))
* **icon:** Generate icon ([92c9087](https://github.com/Til0r/open-profiler/commit/92c9087ed6229b01db9848349ace73ea9b19dfdb))
* **image:** Implemented NgOptimizedImage ([584b74d](https://github.com/Til0r/open-profiler/commit/584b74dfe5bc145f69042673efff9743402669a6))
* **images:** Created a directive for images error handler ([2430795](https://github.com/Til0r/open-profiler/commit/2430795a3f3087a46b6b5928a85c040ae05cbf27))
* **initial:** Initial commit ([cdc9d99](https://github.com/Til0r/open-profiler/commit/cdc9d99f83c9b94e37df59ba8e3279097d7a78d4))
* **input:** Transformed @Input in signal input ([44cb6b2](https://github.com/Til0r/open-profiler/commit/44cb6b2f5ca4cb416b46a3dcaff5c16ed755ae44))
* **LICENSE:** Added LICENSE ([2e2d143](https://github.com/Til0r/open-profiler/commit/2e2d143c1fcfe8ce7fdbb743838802ab8cd1db32))
* **lint:** Added pre-commit hook, prettier and eslint ([de8518a](https://github.com/Til0r/open-profiler/commit/de8518ac8b3a0ddda64f317bcf89add810c41c9f))
* **meta-tags:** Created script and config for automatic update of meta tags on precommit ([ce01cb4](https://github.com/Til0r/open-profiler/commit/ce01cb4e7494ef5db3c289f6b3da6dadd2bcdaa2))
* **README:** Created README.md to explain open profile configuration ([721c46f](https://github.com/Til0r/open-profiler/commit/721c46f63936d8f9e614dbed87c1a6b0a323708b))
* **readme:** Update Readme ([0769a82](https://github.com/Til0r/open-profiler/commit/0769a8274cfde209bd208b237a15187286055fd3))
* **section:** Added icon to section name ([47023c9](https://github.com/Til0r/open-profiler/commit/47023c962255eea47ffdb76cd09b22503bf0f2ae))
* **seo:** Added seo meta tag ([1e8062a](https://github.com/Til0r/open-profiler/commit/1e8062a4585362daa1daf0392096c11ac5ac289f))
* **seo:** Update seo config ([a33ab82](https://github.com/Til0r/open-profiler/commit/a33ab82cb692dc13e263eff4644d6635baa2659c))
* **socials:** Added socials information to project section ([2e1f0e5](https://github.com/Til0r/open-profiler/commit/2e1f0e5ce8213bc6de5bd4aa47b02ead13d99b07))
* **socials:** Created component socials ([14ab282](https://github.com/Til0r/open-profiler/commit/14ab282ef4379d614c1832a85da3dc76d8c3902c))
* **style:** Draft new style ([5c10119](https://github.com/Til0r/open-profiler/commit/5c101194ba6c19f04c5ba81106e4c179b329f8d6))


### Bug Fixes

* **angular.json:** Added lodash to allowedCommonJsDependencies ([95a18bd](https://github.com/Til0r/open-profiler/commit/95a18bd0f2beb545b441888317d507bfa8c2771a))
* **color-schema:** Fix toggle color scheme ([91be5b6](https://github.com/Til0r/open-profiler/commit/91be5b60c0d7f7c8e76286857d06cdbac7cd3c2f))
* **color:** Update default color ([8bf493e](https://github.com/Til0r/open-profiler/commit/8bf493e841ec79fe25d5fe82b05388012a40f5c8))
* **config:** Enriched data config ([27c47ca](https://github.com/Til0r/open-profiler/commit/27c47cad8d446db49af269c3bbef4c983acfac23))
* **config:** Generated generic data config ([4aca27a](https://github.com/Til0r/open-profiler/commit/4aca27a361f9e5d53424eebcc2a96464eb10776d))
* **contact:** Fix style contact section ([1d24392](https://github.com/Til0r/open-profiler/commit/1d243924de76bfdce2dc171611cd83b0cf7eabc0))
* **date:** Fix format date experience ([689160f](https://github.com/Til0r/open-profiler/commit/689160fdb33de8804040217bef4bec3fecd2dc42))
* **date:** Fix format pipe date in experience component ([4de7cf9](https://github.com/Til0r/open-profiler/commit/4de7cf95d416efad0945e7d859f7327ad4244c12))
* **experience:** Implemented badges for experience section, and fix general style ([4926967](https://github.com/Til0r/open-profiler/commit/492696718403131777ff91732e0983960224b3cb))
* **experience:** Ordered experience by date.start ([cd899ca](https://github.com/Til0r/open-profiler/commit/cd899cace0f83f39a40e56d54079d109671a656b))
* **font:** Removed link font ([dd08386](https://github.com/Til0r/open-profiler/commit/dd0838661a4c8761863362fbbcae2d8f71e4d2f5))
* **footer:** Update footer information ([b6c44d4](https://github.com/Til0r/open-profiler/commit/b6c44d4908699184d7bf184373c35c7dbf6dabbc))
* **general:** Added external redirect on projects and relocated about description to innerHTML ([8c053c2](https://github.com/Til0r/open-profiler/commit/8c053c223ef4952c7af6c91f5fda4de83b4bd295))
* **general:** Updated the base properties to a banner in model, adjusted the styling, and relocated the Open Profiler config to the outer directory ([aed6e82](https://github.com/Til0r/open-profiler/commit/aed6e82cb7bdfd605a9bf1390a5b07b6c4bdf7fe))
* **meta:** Fix meta description ([46d7af4](https://github.com/Til0r/open-profiler/commit/46d7af479ef2ad9e15f4b9b6e09f4c4a93fd807e))
* **package:** Update information in package.json ([90e266e](https://github.com/Til0r/open-profiler/commit/90e266eb557fb2f30e5ee60096f4488fe4d094db))
* **profiler:** Fix possible null template section ([07a2288](https://github.com/Til0r/open-profiler/commit/07a22880d25684cdbd7afe71597db989e288ba0b))
* **projects:** Fix projects image ([2b214c1](https://github.com/Til0r/open-profiler/commit/2b214c1869d8d551ec2fea6206454f42f1871191))
* **README:** Update build information process ([3c8314a](https://github.com/Til0r/open-profiler/commit/3c8314af00e2b5e828d80cd06d4b3aad41d614bc))
* **README:** Update README.md description ([b3cd3c3](https://github.com/Til0r/open-profiler/commit/b3cd3c36eaeef262333f76eb45f8a95bb7b31125))
* **readme:** Updated information in README.md ([3e1c1f4](https://github.com/Til0r/open-profiler/commit/3e1c1f4ee57e20dee2200f64ef6eec32bc55afac))
* **seo:** Fix script meta tag update also title selector ([cc86cfb](https://github.com/Til0r/open-profiler/commit/cc86cfbac455e81fff82a837949c8c42b3cd2f1e))
* **style:** Draft style ([75c14c1](https://github.com/Til0r/open-profiler/commit/75c14c13e215c19c77bb122caf46d17c06476347))
* **style:** Fit the view element ([5b2fecc](https://github.com/Til0r/open-profiler/commit/5b2fecc46ae1680dc33e8b9666ca437e8799f839))
* **style:** Fix general style ([759ce7f](https://github.com/Til0r/open-profiler/commit/759ce7f511871b799632afae5bbedeba55bbb43f))
* **style:** Fix style ([57ab49b](https://github.com/Til0r/open-profiler/commit/57ab49b5cc16902b80a089c224722c19409eec50))
* **style:** Fix style on Projects section ([78ad5e1](https://github.com/Til0r/open-profiler/commit/78ad5e1471da223416b412d3e300b570e0d9c2e8))
