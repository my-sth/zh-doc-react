/** The shared Astro configuration is evaluated at build time, not in the browser. */
import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import remarkDirective from "remark-directive";
import { officialHeadingIds } from "./heading-ids.mjs";
import { readerContrastTransformer } from "../reader-theme/code-contrast.mjs";

/** Render Markdown callouts as static, semantic asides. */
function staticCallouts() {
  return tree => {
    function walk(node) {
      if (node.type === "containerDirective") {
        node.data ??= {};
        node.data.hName = "aside";
        node.data.hProperties = { className: ["callout"], role: "note" };
      }
      node.children?.forEach(walk);
    }
    walk(tree);
  };
}

/** Configure the static reader for an independent site and its Pages base. */
export function readerConfig(site) {
  if (!/^\/(?:[^?#]*\/)?$/.test(site.base)) throw new Error("base must start and end with /");
  return defineConfig({
    site: site.site,
    base: site.base,
    output: "static",
    trailingSlash: "always",
    markdown: {
      processor: unified({
        remarkPlugins: [remarkDirective, staticCallouts, officialHeadingIds],
        smartypants: false,
      }),
      shikiConfig: {
        themes: { light: "github-light", dark: "github-dark" },
        defaultColor: false,
        transformers: [readerContrastTransformer()],
      },
    },
  });
}
