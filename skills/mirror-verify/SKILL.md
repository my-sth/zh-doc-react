---
name: mirror-verify
description: Verify translation accuracy, static output, and browser reading behavior before delivering a documentation mirror.
---

# Verify a documentation mirror

1. Compare each translation to the original section by section. Verify tables, notes, code, lists, demonstration links, and official fragment IDs. Do not introduce executable upstream components or unlicensed assets.
2. Run `pnpm check`. Build with the actual configured base path. Verify internal links and fragments, page coverage, and original sources.
3. Use a real browser at desktop and mobile widths. Verify navigation, outline, light and dark themes, search, code copying, and long code or tables. Check for horizontal overflow and runtime errors.
4. For interaction changes, test keyboard navigation, focus, input composition, mobile layout, modal behavior, and accessibility using axe where available. Automated checks alone do not establish full WCAG compliance. Prefer ordinary multi-page navigation.
5. Report the actual page count, static output size, browser JavaScript size, build time, and any unverified behavior. Deploy the static `dist` output to GitHub Pages only when the destination and authorization are confirmed.
