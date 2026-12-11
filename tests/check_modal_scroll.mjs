import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const outDir = path.join(root, "evidence", "modal-scroll");
const outJson = path.join(root, "evidence", "modal-scroll-check.json");
const baseUrl = (process.env.UAT_BASE_URL || "http://127.0.0.1:4173/index.html").replace(/\/$/, "");
const globalRoot = execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim();
const require = createRequire(import.meta.url);
const playwrightCore = process.env.PLAYWRIGHT_CORE_PATH || path.join(globalRoot, "@playwright", "cli", "node_modules", "playwright-core");
const { chromium } = require(playwrightCore);

const pages = ["overview", "companies", "contacts", "leads", "opportunities", "resources", "events", "sop", "knowledge", "permissions"];
const viewport = { width: 1093, height: 614 };
const displayResolution = "1366x768";
const zoomPercent = 125;
const cases = [];
const pageErrors = [];
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.on("pageerror", error => pageErrors.push(String(error)));

  for (const pageId of pages) {
    await page.setViewportSize(viewport);
    await page.goto(`${baseUrl}?page=${encodeURIComponent(pageId)}`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#pageContent");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(35);

    await page.locator("#createButton").click();
    await page.locator('[data-testid="dialog"]').waitFor({ state: "visible" });
    await page.waitForTimeout(60);

    const beforeShot = path.join(outDir, `${pageId}_${viewport.width}x${viewport.height}_modal_before.png`);
    await page.screenshot({ path: beforeShot, animations: "disabled" });

    const metrics = await page.locator('[data-testid="dialog"]').evaluate(el => {
      const rect = el.getBoundingClientRect();
      const body = el.querySelector(".modal-body");
      const before = body.scrollTop;
      const maxScroll = body.scrollHeight - body.clientHeight;
      body.scrollTop = body.scrollHeight;
      const after = body.scrollTop;
      return {
        dialog: {
          x: rect.x,
          y: rect.y,
          right: rect.right,
          bottom: rect.bottom,
          width: rect.width,
          height: rect.height,
          withinViewport: rect.x >= -1 && rect.y >= -1 && rect.right <= innerWidth + 1 && rect.bottom <= innerHeight + 1
        },
        body: {
          scrollHeight: body.scrollHeight,
          clientHeight: body.clientHeight,
          maxScroll,
          scrollTopBefore: before,
          scrollTopAfter: after,
          scrollable: maxScroll > 0 && after > before
        }
      };
    });

    const afterShot = path.join(outDir, `${pageId}_${viewport.width}x${viewport.height}_modal_scrolled.png`);
    await page.screenshot({ path: afterShot, animations: "disabled" });
    await page.locator("#modalClose").click();

    cases.push({
      pageId,
      displayResolution,
      zoomPercent,
      effectiveCssViewport: `${viewport.width}x${viewport.height}`,
      ...metrics,
      screenshots: {
        before: path.relative(root, beforeShot).split(path.sep).join("/"),
        after: path.relative(root, afterShot).split(path.sep).join("/")
      }
    });
  }

  const report = {
    task: "3222-S4-UAT-009",
    purpose: "1093x614 modal body scroll operability check",
    checkedAt: new Date().toISOString(),
    browser: `Chromium ${browser.version()}`,
    viewport: `${viewport.width}x${viewport.height}`,
    displayResolution,
    zoomPercent,
    method: "Set .modal-body.scrollTop to scrollHeight, then read scrollTop before/after; screenshot before/after.",
    caseCount: cases.length,
    allScrollable: cases.every(item => item.body.scrollable),
    allWithinViewport: cases.every(item => item.dialog.withinViewport),
    pageErrors,
    cases
  };
  fs.writeFileSync(outJson, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  console.log(JSON.stringify({
    outJson,
    caseCount: report.caseCount,
    allScrollable: report.allScrollable,
    allWithinViewport: report.allWithinViewport,
    pageErrors: pageErrors.length
  }, null, 2));
  if (!report.allScrollable || !report.allWithinViewport || pageErrors.length) process.exitCode = 1;
} finally {
  await browser.close();
}
