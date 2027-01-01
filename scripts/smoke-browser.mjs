/** Verify a built independent site using a local browser; no fixed port or source-project path. */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, sep, extname } from "node:path";
import { pathToFileURL } from "node:url";

const dir = resolve(process.argv[2] ?? ".");
const site = (await import(pathToFileURL(resolve(dir, "site.config.mjs")).href)).default;
const root = resolve(dir, "dist");
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".wasm": "application/wasm", ".png": "image/png" };
const server = createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, "http://localhost");
    if (!pathname.startsWith(site.base)) { res.writeHead(404).end(); return; }
    let file = resolve(root, decodeURIComponent(pathname.slice(site.base.length)));
    if (file !== root && !file.startsWith(root + sep)) { res.writeHead(404).end(); return; }
    if ((await stat(file)).isDirectory()) file = resolve(file, "index.html");
    res.writeHead(200, { "content-type": mime[extname(file)] ?? "application/octet-stream" }).end(await readFile(file));
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
const origin = `http://127.0.0.1:${server.address().port}${site.base}`;
let target = origin + (process.argv[3] ?? "getting-started/");
try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: "light" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => { errors.push(error.message); console.log("pageerror", error.stack); }); page.on("console", message => { if (message.type() === "error") console.log(message.text()); }); page.on("response", response => { if (response.status() >= 400) console.log(response.status(), response.url()); });
    await page.goto(target);
    await page.waitForFunction(() => document.querySelector(".reader")?.dataset.ready === "true", undefined, { timeout: 5000 }).catch(async error => { console.log(await page.title(), await page.locator("html").getAttribute("data-reader-script")); throw error; });
    assert.equal(await page.locator("article h1").count(), 1);
    assert.ok(await page.evaluate(() => new Set(Array.from(document.querySelectorAll("[id]"), node => node.id)).size === document.querySelectorAll("[id]").length));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    assert.ok((await page.locator("article").innerText()).length > 20);
    await verifyRailBottom(page);
    await verifyBrandHitArea(page);
    await verifyHiddenToolbarFocus(page, width);
    const diagram = page.locator('.react-doc-diagram:has(.react-diagram-light):has(.react-diagram-dark)').first();
    if (await diagram.count()) {
      const light = diagram.locator('.react-diagram-light');
      const dark = diagram.locator('.react-diagram-dark');
      assert.equal(await light.isVisible(), true);
      assert.equal(await dark.isVisible(), false);
      await light.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector('.react-diagram-light')?.naturalWidth > 0);
      await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
      assert.equal(await light.isVisible(), false);
      assert.equal(await dark.isVisible(), true);
      await dark.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector('.react-diagram-dark')?.naturalWidth > 0);
      await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; window.scrollTo(0, 0); });
    }
    assert.ok(await page.locator('article aside.callout').count() > 0, 'Static callouts render on target page');
    if (width < 900) {
      await page.locator("[data-toggle=left]").click();
      assert.ok(await page.locator("#reader-ui-drawer").evaluate(dialog => dialog.open));
      await page.keyboard.press("Escape");
      assert.ok(!await page.locator("#reader-ui-drawer").evaluate(dialog => dialog.open));
    }
    await verifySearchFocus(page, process.argv[4] ?? "搜索");
    await page.keyboard.press("Control+k");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.querySelector(".reader")?.dataset.ready === "true", undefined, { timeout: 5000 }).catch(async error => { console.log(await page.title(), await page.locator("html").getAttribute("data-reader-script")); throw error; });
    if (process.env.AXE_SCRIPT) {
      await page.addScriptTag({ path: process.env.AXE_SCRIPT });
      const violations = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } })).violations.map(item => ({id:item.id,nodes:item.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})));
      assert.deepEqual(violations, []);
    }
    assert.deepEqual(errors, []);
    await context.close();
    console.log(`Browser smoke passed at ${width}px`);
  }
  if (process.env.VERIFY_ALL === "1") {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const slugs = new Set(["index"]);
    function collect(items) { for (const item of items) { if (item.slug) slugs.add(item.slug); if (item.items) collect(item.items); } }
    collect(site.sidebar);
    const failures = []; page.on("pageerror", error => failures.push(page.url() + ": " + error.message));
    for (const slug of slugs) {
      await page.goto(origin + (slug === "index" ? "" : slug + "/"));
      await page.waitForFunction(() => document.querySelector(".reader")?.dataset.ready === "true");
      assert.ok(await page.locator("article h1").count() === 1, slug);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), slug);
      assert.ok(await page.locator("#reader-ui-document-navigation [aria-current=page]").count() > 0, slug);
      await verifyRailBottom(page);
    }
    assert.deepEqual(failures, []); await context.close(); console.log(`All ${slugs.size} navigation entries verified in Chrome`);
  }
} finally {
  await browser.close();
  server.close();
}

/** Verify that a full-height sticky rail does not move at the last scroll pixel. */
async function verifyRailBottom(page) {
  const geometry = await page.evaluate(async () => {
    const originalY = scrollY;
    const rails = () => Array.from(document.querySelectorAll(".rail"))
      .filter(rail => rail.getBoundingClientRect().width > 0 && getComputedStyle(rail).visibility === "visible")
      .map(rail => ({ top: rail.getBoundingClientRect().top, height: rail.getBoundingClientRect().height }));
    scrollTo(0, 0);
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const before = rails();
    scrollTo(0, document.documentElement.scrollHeight);
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const after = rails();
    const viewport = innerHeight;
    scrollTo(0, originalY);
    return { before, after, viewport };
  });
  assert.deepEqual(geometry.after, geometry.before, "Sticky rails must stay fixed at the bottom: " + page.url());
  for (const rail of geometry.after) {
    assert.equal(rail.top, 0);
    assert.equal(rail.height, geometry.viewport);
  }
}

/** The site-title link must not absorb clicks in the surrounding blank toolbar. */
async function verifyBrandHitArea(page) {
  const geometry = await page.locator(".toolbar .brand").evaluate(link => {
    const rect = link.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(link.querySelector("span"));
    const text = range.getBoundingClientRect();
    return { linkWidth: rect.width, textWidth: text.width, href: link.getAttribute("href") };
  });
  assert.ok(geometry.linkWidth > 0 && geometry.linkWidth <= geometry.textWidth + 1, "Brand link must fit its title");
  assert.ok(geometry.href);
}

/** A pointer tap may not move the sticky mobile controls before click; keyboard focus should reveal them. */
async function verifyHiddenToolbarFocus(page, width) {
  const toolbarHeight = await page.locator(".toolbar").evaluate(node => node.offsetHeight);
  const canScroll = await page.evaluate(height => document.documentElement.scrollHeight - innerHeight > height * 2, toolbarHeight);
  if (!canScroll) return;
  const hideToolbar = async () => {
    await page.evaluate(() => {
      document.querySelector("main").focus({ preventScroll: true });
      scrollTo(0, 0);
    });
    await page.waitForFunction(() => scrollY === 0 &&
      (parseFloat(document.querySelector(".reader-chrome").style.getPropertyValue("--toolbar-offset")) || 0) === 0);
    await page.evaluate(async () => {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      scrollTo(0, 600);
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    await page.waitForFunction(height => {
      const chrome = document.querySelector(".reader-chrome");
      return parseFloat(chrome.style.getPropertyValue("--toolbar-offset")) === height;
    }, toolbarHeight, {timeout:5000}).catch(async error => {
      console.log("toolbar debug", await page.evaluate(() => ({y:scrollY,active:document.activeElement?.outerHTML.slice(0,100),motion:document.documentElement.dataset.motion,offset:document.querySelector(".reader-chrome").style.getPropertyValue("--toolbar-offset"),height:document.querySelector(".toolbar").offsetHeight})));
      throw error;
    });
  };
  await hideToolbar();
  if (width < 900) {
    await page.locator("[data-toggle=left]").click();
    assert.ok(await page.locator("#reader-ui-drawer").evaluate(dialog => dialog.open), "First pointer tap must open the drawer even with hidden toolbar");
    await page.locator("#reader-ui-drawer [data-close]").click();
    await page.waitForFunction(() => !document.querySelector("#reader-ui-drawer").open);
    await hideToolbar();
  }
  // An actual keyboard traversal from main reaches the preceding chrome control.
  await page.keyboard.press("Shift+Tab");
  await page.waitForFunction(() => {
    const chrome = document.querySelector(".reader-chrome");
    return chrome.contains(document.activeElement) && document.activeElement.matches(":focus-visible") &&
      parseFloat(chrome.style.getPropertyValue("--toolbar-offset")) === 0;
  });
  await page.evaluate(() => {
    document.activeElement.blur();
    scrollTo(0, 0);
  });
}

/** Search stays modal in both directions; Tab reaches actual native links and arrows work. */
async function verifySearchFocus(page, query) {
  const focus = selector => page.locator(selector).evaluate(node => document.activeElement === node);
  const input = "#reader-ui-query", close = "#reader-ui-search [data-close]", clear = ".search-clear";
  const first = "#reader-ui-search-results .search-row";
  await page.keyboard.press("Control+k");
  assert.ok(await focus(input));
  assert.equal(await page.locator(".search-head").evaluate(node => getComputedStyle(node).boxShadow), "none");
  await page.keyboard.press("Shift+Tab");
  assert.ok(await focus(close), "Reverse Tab from first control must wrap within dialog");
  await page.keyboard.press("Tab");
  assert.ok(await focus(input));
  await page.locator(input).fill(query);
  const links = page.locator(first);
  await links.first().waitFor({ timeout: 15000 });
  await page.keyboard.press("Tab");
  assert.ok(await focus(clear));
  await page.keyboard.press("Tab");
  assert.ok(await focus(close));
  await page.keyboard.press("Tab");
  assert.ok(await links.first().evaluate(node => document.activeElement === node && node.tagName === "A"), "Tab must reach first result link");
  await page.keyboard.press("Shift+Tab");
  assert.ok(await focus(close));
  await page.keyboard.press("Tab");
  if (await links.count() > 1) {
    await page.keyboard.press("ArrowDown");
    assert.ok(await links.nth(1).evaluate(node => document.activeElement === node));
  }
  await page.keyboard.press("End");
  assert.ok(await links.last().evaluate(node => document.activeElement === node));
  const more = page.locator("#reader-ui-search-more");
  await page.keyboard.press("Tab");
  if (await more.isVisible()) {
    assert.ok(await more.evaluate(node => document.activeElement === node));
    await page.keyboard.press("Tab");
  }
  assert.ok(await focus(input), "Forward Tab must wrap to input");
  await page.keyboard.press("Shift+Tab");
  assert.ok(await page.locator("#reader-ui-search").evaluate(node => node.contains(document.activeElement)));
  await page.keyboard.press("Control+k");
  assert.ok(await focus(input));
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("#reader-ui-search").open);
  await page.locator("[data-search]").click();
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("#reader-ui-search").open && document.activeElement === document.querySelector("[data-search]"));
  await page.keyboard.press("Control+k");
  assert.ok(await focus(input));
}
