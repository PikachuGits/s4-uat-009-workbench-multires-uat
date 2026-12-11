import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const screenshotDir = path.join(root, "evidence", "screenshots");
const outputPath = path.join(root, "evidence", "uat-results.json");
const baseUrl = (process.env.UAT_BASE_URL || "http://127.0.0.1:4173/index.html").replace(/\/$/, "");
const globalRoot = execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim();
const require = createRequire(import.meta.url);
const playwrightCore = process.env.PLAYWRIGHT_CORE_PATH || path.join(globalRoot, "@playwright", "cli", "node_modules", "playwright-core");
const { chromium } = require(playwrightCore);

const pages = ["overview", "companies", "contacts", "leads", "opportunities", "resources", "events", "sop", "knowledge", "permissions"];
const resolutions = [[1366, 768], [1440, 900], [1920, 1080], [2560, 1440]];
const zooms = [90, 100, 125];
const issues = [];
const cases = [];
const pageErrors = [];
const startedAt = new Date().toISOString();
fs.mkdirSync(screenshotDir, { recursive: true });

function safeName(value) {
  return String(value).replace(/[^a-zA-Z0-9_-]+/g, "-");
}

const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.on("pageerror", error => pageErrors.push(String(error)));

  for (const pageId of pages) {
    for (const [screenWidth, screenHeight] of resolutions) {
      for (const zoomPercent of zooms) {
        const cssWidth = Math.round(screenWidth * 100 / zoomPercent);
        const cssHeight = Math.round(screenHeight * 100 / zoomPercent);
        const suffix = `${screenWidth}x${screenHeight}_z${zoomPercent}`;
        await page.setViewportSize({ width: cssWidth, height: cssHeight });
        await page.goto(`${baseUrl}?page=${encodeURIComponent(pageId)}`, { waitUntil: "domcontentloaded" });
        await page.waitForSelector("#pageContent");
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(35);

        const sidebarBefore = await page.locator("#sidebar").evaluate(el => el.getBoundingClientRect().width);
        await page.locator("#sidebarToggle").click();
        await page.waitForTimeout(210);
        const sidebarToggled = await page.locator("#sidebar").evaluate(el => el.getBoundingClientRect().width);
        await page.locator("#sidebarToggle").click();
        await page.waitForTimeout(210);
        const sidebarRestored = await page.locator("#sidebar").evaluate(el => el.getBoundingClientRect().width);

        const layout = await page.evaluate(() => {
          const doc = document.documentElement;
          const sidebar = document.querySelector("#sidebar");
          const tables = [...document.querySelectorAll('[data-testid="table-scroll"]')].map(el => {
            const style = getComputedStyle(el);
            return { clientWidth: el.clientWidth, scrollWidth: el.scrollWidth, overflowX: style.overflowX, needsHorizontalScroll: el.scrollWidth > el.clientWidth + 1 };
          });
          const board = document.querySelector('[data-testid="kanban-scroll"]');
          const boardColumns = [...document.querySelectorAll('[data-testid="kanban-column"]')].map(el => el.getBoundingClientRect().width);
          const chart = document.querySelector('[data-testid="responsive-chart"]');
          const chartWrap = chart?.closest(".chart-wrap");
          const chartRect = chart?.getBoundingClientRect();
          const chartWrapRect = chartWrap?.getBoundingClientRect();
          return {
            viewport: { width: innerWidth, height: innerHeight },
            document: { clientWidth: doc.clientWidth, scrollWidth: doc.scrollWidth, scrollHeight: doc.scrollHeight },
            pageHorizontalOverflow: doc.scrollWidth > innerWidth + 1,
            sidebarWidth: sidebar.getBoundingClientRect().width,
            tableCount: tables.length,
            tables,
            board: board ? { clientWidth: board.clientWidth, scrollWidth: board.scrollWidth, horizontalScrollAvailable: board.scrollWidth > board.clientWidth + 1, columnWidths: boardColumns } : null,
            chart: chartRect && chartWrapRect ? { width: chartRect.width, height: chartRect.height, containerWidth: chartWrapRect.width, withinContainer: chartRect.width <= chartWrapRect.width + 1 && chartRect.width > 0 && chartRect.height > 0 } : null
          };
        });

        const sidebarToggleWorks = Math.abs(sidebarBefore - sidebarToggled) >= 120 && Math.abs(sidebarBefore - sidebarRestored) < 2;
        const tableOverflowContained = layout.tables.every(t => ["auto", "scroll"].includes(t.overflowX));
        const boardOk = !layout.board || (layout.board.columnWidths.length === 4 && layout.board.columnWidths.every(width => width >= 225));
        const chartOk = !layout.chart || layout.chart.withinContainer;
        const baseScreenshotName = `${safeName(pageId)}_${suffix}.png`;
        const baseScreenshot = path.join(screenshotDir, baseScreenshotName);
        await page.screenshot({ path: baseScreenshot, animations: "disabled" });

        await page.locator("#createButton").click();
        const modal = await page.locator('[data-testid="dialog"]').evaluate(el => {
          const r = el.getBoundingClientRect();
          const body = el.querySelector(".modal-body");
          return {
            x: r.x, y: r.y, right: r.right, bottom: r.bottom,
            width: r.width, height: r.height,
            bodyScrollHeight: body.scrollHeight, bodyClientHeight: body.clientHeight,
            withinViewport: r.x >= -1 && r.y >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1,
            internalScroll: body.scrollHeight > body.clientHeight + 1
          };
        });
        const modalScreenshot = ["events", "permissions"].includes(pageId) || !modal.withinViewport;
        let modalScreenshotPath = null;
        if (modalScreenshot) {
          modalScreenshotPath = path.join(screenshotDir, `${safeName(pageId)}_${suffix}_modal.png`);
          await page.screenshot({ path: modalScreenshotPath, animations: "disabled" });
        }
        await page.locator("#modalClose").click();

        const checks = {
          pageOverflow: !layout.pageHorizontalOverflow,
          tableScrollContained: tableOverflowContained,
          sidebarToggle: sidebarToggleWorks,
          boardColumns: boardOk,
          chartResponsive: chartOk,
          modalWithinViewport: modal.withinViewport
        };
        const failedChecks = Object.entries(checks).filter(([, passed]) => !passed).map(([name]) => name);
        const row = {
          pageId,
          displayResolution: `${screenWidth}x${screenHeight}`,
          zoomPercent,
          effectiveCssViewport: `${cssWidth}x${cssHeight}`,
          sidebarWidthBefore: sidebarBefore,
          sidebarWidthAfterToggle: sidebarToggled,
          sidebarWidthRestored: sidebarRestored,
          layout,
          modal,
          checks,
          failedChecks,
          screenshot: `evidence/screenshots/${baseScreenshotName}`,
          modalScreenshot: modalScreenshotPath ? `evidence/screenshots/${path.basename(modalScreenshotPath)}` : null,
          result: failedChecks.length ? "fail" : "pass"
        };
        cases.push(row);
        for (const check of failedChecks) {
          issues.push({
            issueId: `ISS-${String(issues.length + 1).padStart(3, "0")}`,
            pageId,
            displayResolution: row.displayResolution,
            zoomPercent,
            effectiveCssViewport: row.effectiveCssViewport,
            check,
            priority: check === "pageOverflow" || check === "modalWithinViewport" ? "P1" : "P2",
            screenshot: row.modalScreenshot || row.screenshot
          });
        }
      }
    }
  }

  const report = {
    task: "3222-S4-UAT-009",
    mode: "mock_visual_uat",
    startedAt,
    completedAt: new Date().toISOString(),
    browser: `Chromium ${browser.version()}`,
    browserZoomMethod: "effective_css_viewport_equivalent",
    formula: "effective CSS viewport = rounded physical display resolution / zoom fraction",
    pages,
    resolutions,
    zoomPercent: zooms,
    expectedCases: 120,
    caseCount: cases.length,
    screenshotCount: fs.readdirSync(screenshotDir).filter(name => name.endsWith(".png")).length,
    passCount: cases.filter(row => row.result === "pass").length,
    failCount: cases.filter(row => row.result === "fail").length,
    issueCount: issues.length,
    issues,
    pageErrors,
    cases
  };
  fs.writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  console.log(JSON.stringify({ outputPath, caseCount: report.caseCount, passCount: report.passCount, failCount: report.failCount, issueCount: report.issueCount, screenshotCount: report.screenshotCount, pageErrors: report.pageErrors.length }, null, 2));
  if (report.caseCount !== report.expectedCases || report.pageErrors.length) process.exitCode = 1;
} finally {
  await browser.close();
}
