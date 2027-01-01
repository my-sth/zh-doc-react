/** Verify translation metadata and rendered pages against the pinned English snapshot. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const catalog = JSON.parse(await readFile("source/catalog.json", "utf8"));
const snapshot = JSON.parse(await readFile("source/snapshot.json", "utf8"));
const pages = catalog.groups.flatMap(group => group.pages);
assert.equal(pages.length, 181);
assert.equal(snapshot.snapshotHash, catalog.snapshotHash);

/** Extract fences without normalizing code, other than CRLF line endings. */
function fences(body) {
  let marker = "", block = [], out = [];
  for (const line of body.replaceAll("\r\n", "\n").split("\n")) {
    const m = line.match(/^\s{0,3}(\x60{3,}|~{3,})/u)?.[1];
    if (!marker && m) {
      marker = m;
      block = [line];
    } else if (marker) {
      block.push(line);
      if (m && marker[0] === m[0] && m.length >= marker.length) {
        out.push(block.join("\n"));
        marker = "";
      }
    }
  }
  if (marker) out.push(block.join("\n"));
  return out;
}

/** Decode the escaped text emitted by the Astro H1, without a runtime parser dependency. */
function decodeHtml(value) {
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
  return value.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/giu, (_, entity) => {
    if (entity.startsWith('#x')) return String.fromCodePoint(parseInt(entity.slice(2), 16));
    if (entity.startsWith('#')) return String.fromCodePoint(parseInt(entity.slice(1), 10));
    return entities[entity];
  });
}

let count = 0;
let renderedTitles = 0;
for (const page of pages) {
  assert.equal(createHash("sha256").update(snapshot.pages[page.path]).digest("hex"), page.hash, page.path + " upstream mismatch");
  const route = new URL(page.url).pathname.replace(/^\//u, "").replace(/\/$/u, "");
  const copied = await readFile(join("src/content/docs", route + ".md"), "utf8");
  assert.ok(copied.includes("sourceHash: " + JSON.stringify(page.hash)), route);
  assert.ok(copied.includes("original: " + JSON.stringify(page.url)), route);
  const title = JSON.parse(copied.match(/^title:\s*(.+)$/mu)?.[1]);
  assert.ok(typeof title === 'string' && title.length && title !== 'undefined', route + ' title');
  const html = await readFile(join('dist', route, 'index.html'), 'utf8');
  const rendered = html.match(/<h1\b[^>]*\bid="reader-ui-top"[^>]*>([^<]*)<\/h1>/u)?.[1];
  assert.equal(rendered !== undefined ? decodeHtml(rendered) : undefined, title, route + ' rendered title');
  const alias = copied.match(/^<span id="([^"]+)"><\/span>$/mu)?.[1];
  if (alias) assert.ok(html.includes('id="' + alias + '"'), route + ' rendered H1 alias');
  renderedTitles++;
  const renderedFences = fences(copied);
  count += renderedFences.length;
}
console.log({ sourceHashes: pages.length, codeFences: count, renderedTitles });

