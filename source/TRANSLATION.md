# React translation conventions

- Translate independently from the pinned English source in [reactjs/react.dev](https://github.com/reactjs/react.dev). Do not reuse the official Chinese translation. `catalog.json` and `snapshot.json` record the exact upstream commit, canonical URLs, and per-page source hashes.
- Preserve official path case, section hierarchy, heading fragments, substantive content, and original fenced code. Use explicit heading IDs and preserve H1 aliases when necessary; the reader renders the title from frontmatter. Store the canonical English URL in `original` and the corresponding reviewed hash in `sourceHash`.
- Convey technical meaning in idiomatic Chinese. API names, component and Hook names, identifiers, and example literals must remain unchanged. Preferred terminology includes state (状态), props (props), render (渲染), commit (提交), Effect (Effect / 副作用), re-render (重新渲染), and memoization (记忆化).
- Preserve the semantic content of official callouts and licensed static illustrations. Interactive examples remain links to the corresponding official sections; do not add demo runtimes or executable upstream components.
- Use local links under the configured base for completed translations, preserve original fragments, and link explicitly to the official English source for untranslated or outdated material.
- Update source hashes only after reviewing the corresponding translation. Preserve upstream copyright and CC BY 4.0 attribution, and run repository checks before delivering changes. See the mirror-translate and mirror-verify skills.
