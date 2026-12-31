// Local smoke test. Use a clean original or fixture directory with at least two people.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.TEAM_PLAYWRIGHT_MODULE || "playwright");
const origin = "http://127.0.0.1:" + Number(process.env.TEAM_PORT || 3388);
const browser = await chromium.launch({ executablePath: process.env.TEAM_CHROMIUM, args: ["--no-sandbox"] });
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", err => errors.push(err.message));
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || url.pathname.endsWith("/website/visits")) return route.abort();
    return route.continue();
  });
  await page.goto(origin + "/team", { waitUntil: "domcontentloaded" });
  const section = page.locator("#team");
  const profiles = section.locator("button[aria-pressed]");
  await profiles.first().waitFor({ state: "visible" });
  await page.evaluate(() => document.fonts.ready);
  const count = await profiles.count();
  assert.ok(count > 1);
  for (const [width, height] of [[360, 800], [768, 1024], [1440, 920], [3440, 1440]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => window.scrollTo(0, 0));
    assert.ok(await section.evaluate(node => node.scrollWidth <= node.clientWidth + 1));
    if (process.env.TEAM_SCREENSHOTS) await page.screenshot({ path: process.env.TEAM_SCREENSHOTS + "/team-" + width + ".png" });
    const portrait = section.locator('[data-depth="0"]');
    assert.equal(await portrait.getAttribute("aria-hidden"), "false");
    assert.equal(await portrait.evaluate(node => getComputedStyle(node).transform), "none");
    const tilts = await section.locator('[data-depth]:not([data-depth="0"])').evaluateAll(nodes =>
      nodes.map(node => new DOMMatrix(getComputedStyle(node).transform).b));
    assert.equal(tilts.length, Math.min(3, count - 1));
    assert.ok(tilts[0] > 0);
    if (count >= 3) assert.ok(tilts[1] < 0);
    await portrait.hover();
    await section.getByRole("button", { name: "Next team member" }).click();
    await profiles.nth(1).and(section.locator('[aria-pressed="true"]')).waitFor();
    await section.getByRole("button", { name: "Previous team member" }).click();
    await profiles.first().and(section.locator('[aria-pressed="true"]')).waitFor();
    await profiles.first().focus();await page.keyboard.press("ArrowLeft");
    await profiles.nth(count - 1).and(section.locator('[aria-pressed="true"]')).waitFor();
    await page.keyboard.press("ArrowRight");
    await profiles.first().and(section.locator('[aria-pressed="true"]')).waitFor();
    await profiles.nth(1).focus();
    await page.keyboard.press("Enter");
    await profiles.nth(1).and(section.locator('[aria-pressed="true"]')).waitFor();
    await profiles.first().click();
    await profiles.first().and(section.locator('[aria-pressed="true"]')).waitFor();
    console.log("Team page passed at " + width + "px");
  }
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
