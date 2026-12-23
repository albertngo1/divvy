// End-to-end smoke test against the production build (`vite build` runs first, see
// package.json). Serves dist/ with `vite preview`, drives headless Chromium through
// playwright-core, and blocks every request that isn't to the local server, so it never
// touches the live site, Google Fonts, votes or presence.
//
// Browsers: uses Playwright's cached Chromium. If it's missing:
//   npx playwright-core install chromium-headless-shell
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { preview } from "vite";
import { chromium } from "playwright-core";
import { isVisible, searchIdeas } from "../../src/search.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, "public/data/ideas.json"), "utf8"));
const IDEAS = DATA.ideas;
// an idea that has a written plan, for the panel test
const WITH_PRD = IDEAS.find((d) => fs.existsSync(path.join(ROOT, "public/data/prds", `${d.slug}.md`)));

let server, browser, base;

before(async () => {
  assert.ok(IDEAS.length > 0, "public/data/ideas.json has no ideas");
  server = await preview({ root: ROOT, logLevel: "silent", preview: { port: 4317, strictPort: false, open: false } });
  base = server.resolvedUrls.local[0];
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  await new Promise((r) => server?.httpServer.close(r));
});

async function open(url = base, { viewport = { width: 1440, height: 900 }, mobile = false, skipToday = true, api } = {}) {
  const ctx = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
  const origin = new URL(base).origin;
  await ctx.route("**/*", (route) => {
    const req = route.request();
    if (!req.url().startsWith(origin) || req.method() !== "GET") return route.abort();
    return route.continue();
  });
  if (api) await ctx.route("**/api/**", api);
  await ctx.routeWebSocket(/.*/, (ws) => ws.close());
  if (skipToday) {
    await ctx.addInitScript(() => {
      const d = new Date();
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      try { localStorage.setItem("divvy_daily_shown", k); } catch { /* ignore */ }
    });
  }
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url);
  await page.waitForFunction(() => document.body.classList.contains("ready"), null, { timeout: 20000 });
  return { ctx, page, errors };
}

test("loads and draws every idea", async () => {
  const { ctx, page, errors } = await open();
  assert.equal(await page.textContent("#idea-count"), String(IDEAS.length));
  assert.equal(await page.getAttribute("#cloud", "data-count"), String(IDEAS.length));
  // the canvas actually painted something (not a blank frame)
  await page.waitForTimeout(500);
  const lit = await page.evaluate(() => {
    const c = document.getElementById("cloud");
    const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 4 * 97) if (d[i] > 0) n++;
    return n;
  });
  assert.ok(lit > 200, `canvas looks blank (${lit} sampled pixels drawn)`);
  const rows = await page.locator("#scoreboard .sb-row").count();
  assert.equal(rows, Math.min(30, IDEAS.length));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test("Today opens on a first visit and Escape closes it", async () => {
  const { ctx, page } = await open(base, { skipToday: false });
  await page.waitForSelector(".daily-overlay.open", { timeout: 3000 });
  assert.ok((await page.locator(".daily-row").count()) >= Math.min(5, IDEAS.length));
  await page.keyboard.press("Escape"); // a real (trusted) key press: the old bug ignored these
  await page.waitForFunction(() => !document.querySelector(".daily-overlay")?.classList.contains("open"), null, { timeout: 2000 });
  await ctx.close();
});

test("a deep link opens the idea's plan with all its sections", async () => {
  assert.ok(WITH_PRD, "no idea with a PRD file");
  const { ctx, page, errors } = await open(`${base}?idea=${WITH_PRD.slug}`);
  await page.waitForSelector("#panel.open");
  assert.equal((await page.textContent("#panel-title")).trim(), WITH_PRD.title);
  const md = fs.readFileSync(path.join(ROOT, "public/data/prds", `${WITH_PRD.slug}.md`), "utf8");
  const expected = (md.match(/^## /gm) || []).length;
  await page.waitForFunction((n) => document.querySelectorAll("#panel-prd h2").length === n, expected, { timeout: 5000 });
  // Escape closes the panel and clears ?idea=
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !new URL(location.href).searchParams.has("idea"));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test("search filters the cloud, lists matches, and opens one from the keyboard", async () => {
  // a query that is a real word from some title, so there's at least one hit
  const word = IDEAS.map((d) => d.title.split(/\s+/)).flat().find((w) => w.length >= 4) || IDEAS[0].title;
  const q = word.toLowerCase();
  const expectedCount = IDEAS.filter((d) => isVisible(d, q, new Set())).length;
  const top = searchIdeas(IDEAS, q, new Set(), 6);

  const { ctx, page } = await open();
  await page.fill("#search", q);
  await page.waitForSelector("#search-results [role=option]");
  assert.equal(await page.locator("#search-results [role=option]").count(), top.length);
  assert.equal((await page.textContent("#search-results [role=option] .result-title")).trim(), top[0].title);
  const bar = await page.textContent("#filterbar");
  assert.ok(bar.includes(`${expectedCount} of ${IDEAS.length} match`), `filter bar said: ${bar}`);

  await page.keyboard.press("ArrowDown"); // moves to the 2nd result when there is one
  await page.keyboard.press("Enter");
  const want = top[top.length > 1 ? 1 : 0];
  await page.waitForFunction((slug) => new URL(location.href).searchParams.get("idea") === slug, want.slug);
  assert.equal((await page.textContent("#panel-title")).trim(), want.title);
  await ctx.close();
});

test("a search with no matches says so and offers a way out", async () => {
  const { ctx, page } = await open();
  await page.fill("#search", "zzqx-no-such-idea");
  await page.waitForSelector(".results-empty");
  assert.match(await page.textContent("#filterbar"), /Nothing matches/);
  await page.click("#filterbar .clear");
  assert.equal(await page.inputValue("#search"), "");
  assert.equal(await page.locator("#filterbar").count(), 0);
  await ctx.close();
});

test("a vote that isn't saved is taken back, and a failed poll keeps the counts", async () => {
  const { slug } = IDEAS[0];
  let down = false, polls = 0;
  const { ctx, page } = await open(`${base}?idea=${slug}`, { api: (route) => {
    const what = new URL(route.request().url()).pathname;
    if (what.endsWith("/votes") && down) polls++;
    if (down || !what.endsWith("/votes")) return route.fulfill({ status: 500, body: "db error" });
    return route.fulfill({ json: { counts: { [slug]: 3 }, mine: {}, views: {} } });
  } });
  const count = () => page.textContent(".votebox-count");
  await page.waitForFunction(() => document.querySelector(".votebox-count")?.textContent === "3");
  down = true;
  const saved = page.waitForResponse((r) => r.url().endsWith("/api/vote"));
  await page.click(".votebtn.up");
  await saved;
  await page.waitForFunction(() => document.querySelector(".votebtn.up").getAttribute("aria-pressed") === "false", null, { timeout: 2000 });
  assert.equal(await count(), "3");
  while (!polls) await page.waitForTimeout(250);   // the page asks every 5 s
  await page.waitForTimeout(300);
  assert.equal(await count(), "3");
  await ctx.close();
});

test("mobile: no horizontal overflow, with and without the panel", async () => {
  const slug = (WITH_PRD || IDEAS[0]).slug;
  for (const url of [base, `${base}?idea=${slug}`]) {
    const { ctx, page } = await open(url, { viewport: { width: 393, height: 852 }, mobile: true });
    await page.waitForTimeout(500);
    const m = await page.evaluate(() => ({
      doc: document.documentElement.scrollWidth, body: document.body.scrollWidth, vw: window.innerWidth,
      panel: document.querySelector("#panel")?.getBoundingClientRect().width ?? 0,
    }));
    assert.ok(m.doc <= m.vw && m.body <= m.vw, `page scrolls sideways: ${JSON.stringify(m)}`);
    assert.ok(m.panel <= m.vw, `panel wider than the screen: ${JSON.stringify(m)}`);
    await ctx.close();
  }
});
