---
name: mirror-translate
description: Translate English technical documentation into complete, idiomatic Chinese while retaining source evidence and reading fidelity.
---

# Translate and maintain documentation

- Study the pinned English source and its rendered official page. Translate independently without summarizing, expanding, or reusing an existing translation. Preserve API names, code, string literals, parameters, table and list ordering, and technical meaning.
- Store the page title in frontmatter rather than repeating its H1 in the body. Preserve original H2–H6 fragment IDs using explicit anchors (for example, `## 状态 {#state}`). Do not change the case of URL fragments.
- Preserve fenced code verbatim, including syntax-highlight directives. Link to the original when an effect cannot be supported locally.
- Do not add dependencies to reproduce interactive demonstrations or execute remote scripts. Use a concise note linking to the corresponding official section. Retain only licensed static assets and required attributions.
- Rewrite links to completed local translations while preserving fragments. Explicitly link to the English original for untranslated pages.
- Record the canonical English URL in frontmatter `original`, and the reviewed pinned-source hash in `sourceHash`. Retain original source version or commit, attribution, and license in the source catalog and notices. Never update a hash before reviewing the corresponding translation.
