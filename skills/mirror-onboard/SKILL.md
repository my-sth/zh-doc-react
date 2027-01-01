---
name: mirror-onboard
description: Create a lightweight standalone Chinese mirror of English technical documentation with a verified license.
---

# Onboard a documentation mirror

1. Identify the official English documentation, scope, and license. Record the source version, commit, or dated snapshot, and the licenses of all assets. Prose and code may have different licenses. Clarify uncertain permissions before publishing.
2. Inspect the actual official navigation instead of inferring it from directory structure. Record canonical URLs, titles, and official fragment IDs. Configure the GitHub Pages base path while preserving upstream routes. Handle any legacy aliases at deployment rather than adding a routing engine.
3. Use [Docs Mirror Kit](https://github.com/my-sth/docs-mirror-kit) to create a site with `node create-site.mjs <directory>`. Set the title, base, sidebar, and source in `site.config.mjs`. Install and build each mirror independently; retain source material as permitted by its license. Add local pages only for completed translations; direct untranslated entries to the official English source.
4. Use plain Markdown, licensed static images, and the shared Astro reader. Do not copy upstream site code, React components, MDX runtimes, or interactive examples.
5. Translate in small batches using the mirror-translate skill, and verify each batch using mirror-verify.
