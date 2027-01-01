/** Verify a standalone build with the site's own base and document collection. */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import site from "../../site.config.mjs";

for (const [script, ...args] of [
  ["check-links.mjs", "dist", site.base],
  ["verify-pages.mjs", "src/content/docs", "dist"],
]) {
  const child = spawnSync(process.execPath, [fileURLToPath(new URL(script, import.meta.url)), ...args], { stdio: "inherit" });
  if (child.error) throw child.error;
  if (child.status !== 0) process.exit(child.status ?? 1);
}
