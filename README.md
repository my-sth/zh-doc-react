# React Chinese Documentation

[简体中文](README.zh-CN.md) | [Read the mirror](https://my-sth.github.io/zh-doc-react/) | [Official English documentation](https://react.dev/)

An unofficial, standalone Simplified Chinese translation of React's English documentation. The mirror covers 51 Learn and 130 Reference documents (181 in total), preserving original routes, navigation hierarchy, heading anchors, code examples, and official static illustrations.

The reader is a static Astro site with navigation, syntax-highlighted code, copy buttons, light/dark themes, and local Pagefind search. Interactive examples link to the corresponding official pages.

## Local development

Use Node.js 24 and pnpm 11.24.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
node scripts/verify-source.mjs
```

`pnpm check` runs unit tests, builds the static site, generates the Pagefind index, and checks internal links, heading anchors, and code blocks. `verify-source.mjs` verifies pinned source checksums, translation metadata, and rendered page titles against repository data. Build output is in `dist/`. The GitHub Pages workflow is in `.github/workflows/pages.yml`; the repository uses GitHub Actions as its Pages source.

An optional browser smoke test uses Playwright and a locally available Chromium executable. Provide `PLAYWRIGHT_MODULE` (if Playwright is not installed in this project), `CHROME_PATH`, and optionally `AXE_SCRIPT` for accessibility checks.

```sh
node scripts/smoke-browser.mjs . learn/your-first-component/ 组件
```

Set `VERIFY_ALL=1` to test every navigation entry.

## Sources and maintenance

- [Pinned upstream English source](https://github.com/reactjs/react.dev/tree/3d9862bce9612a3aefb110d6e1f623e907e8bce2/src/content).
- `source/catalog.json` and `source/snapshot.json`: source catalog, English snapshot, and page-level hashes.
- `src/content/docs/`: Chinese translations and the site index.
- [Translation conventions](source/TRANSLATION.md): source evidence, terminology, links, and maintenance.
- `packages/` and `skills/`: self-contained reader, utilities, and maintenance guidance from [Docs Mirror Kit](https://github.com/my-sth/docs-mirror-kit).

## Attribution and licensing

Original React documentation and illustrations are authored by Meta Platforms, Inc. and React contributors, under CC BY 4.0. See [LICENSE.txt](public/LICENSE.txt) and [NOTICE.txt](public/NOTICE.txt). Official illustrations retain their original attribution.

This independent Chinese translation and static adaptation are not endorsed by the React team.
