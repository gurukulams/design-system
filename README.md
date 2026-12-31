# Gurukulams Design System

The Gurukulams Design System serves as the unified visual and functional blueprint for our educational ecosystem. It is engineered to bridge the gap between complex automation frameworks and intuitive learning experiences, ensuring a seamless transition for users across our diverse subsystems.

## Setup

You need to install `Hugo(exteded)` and `Node JS`

This theme depends on [`@gurukulams/practice-js`](https://github.com/gurukulams/practice-js), hosted on **GitHub Packages**. GitHub Packages requires authentication even for public packages, so before your first `npm i` you need a [personal access token](https://github.com/settings/tokens) with the `read:packages` scope exported as `NODE_AUTH_TOKEN`. The registry mapping itself is already committed in `.npmrc`.

**Linux / macOS**
```bash
export NODE_AUTH_TOKEN="<your PAT with read:packages>"
npm i
npm run dev
```

**Windows (Cmd)**
```bash
set NODE_AUTH_TOKEN=<your PAT with read:packages>
npm i
npm run dev
```

In GitHub Actions no PAT is needed — pass `NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}` and grant `permissions: packages: read`, as both workflows in `.github/workflows/` now do.

You can open the brower with `http://localhost:1234/design-system`

## Translations

A Hugo build **fails** when a book's translation doesn't match the English content, so nothing is published half translated. It runs locally (`hugo`, `hugo server`) and in deployment.

* Every page in `content.en/` needs a page at the same path in each other language, and the other way round.
* Each pair needs the same titles. A title is a heading, or a line that is entirely bold and has a number such as `1.5` (`**Exercise 1.5**`).
* Numbered titles are matched by their number, so keep it the same in every language. Titles without a number are only counted.

The words themselves aren't checked, only that the titles are there.

### Fixing a failure

```
ERROR Translations don't match: titles are missing, or not formatted as titles
content.ta/docs/relations-and-functions/_index.md: en has 59 titles, ta has 51
  only in en: Exercise 1.4 | Unit Exercise - 1
  titles without a number after 1.8: en has 3 [(i) Constant function | ...], ta has 0 []
```

"after 1.8" means after the title numbered 1.8. For each listed title, look in the other language first:

* **The content is already there:** make its title a heading, for example `### Points to Remember`. A bold line only counts when it has a number such as `1.5`.
* **The content is missing:** add it, with its title.

Why the check exists, and how it was tested: [docs/translation-check.md](docs/translation-check.md).

Books get the check with the latest theme. To update a local copy, run `get-theme.sh` again.

A site that is meant to be partly translated can turn it off:

```toml
[params]
  checkTranslations = false
```

### Switching language

The language menu keeps the reader's place, using the same section and exercise numbers.

## Release

```sh
npm version minor
git push --follow-tags
```

## Dependency automation

`@gurukulams/practice-js` updates flow in without manual intervention:

```
practice-js: bump version in package.json, git push to main  ->  publish-package.yml  ->  GitHub Packages
                                                                                             |
design-system: Dependabot (daily)  ->  bump PR  ->  ci.yml  ->  auto-merge  ->  Pages deploy
```

Only `@gurukulams/*` **patch and minor** bumps auto-merge. Majors and all third-party dependencies open a PR and wait for review.

Three one-time GitHub settings are required, none of which live in this repo:

1. **Settings → Secrets and variables → Dependabot** — add `GURUKULAMS_PACKAGES_TOKEN`, a PAT with the `read:packages` scope. Dependabot cannot read Actions secrets, so this is a separate store.
2. **Settings → General** — enable *Allow auto-merge*.
3. **Settings → Branches** — protect `main` and mark the `CI / build` check as required. Without a required check, `--auto` merges immediately and the validation gate is skipped.

## Credits

This project is built upon and inspired by the following open-source technologies:

* **[Hugo](https://gohugo.io/)** - The world’s fastest framework for building websites.
* **[Bootstrap](https://getbootstrap.com/)** - The most popular front-end open-source toolkit, used for our core UI components and grid system.
* **[Hugo Book Theme](https://github.com/alex-shpak/hugo-book)** - A sleek and functional documentation theme that serves as the foundation for our content structure.

