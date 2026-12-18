import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const screenshotDir = path.join(root, "evidence", "screenshots");
const outputPath = path.join(root, "evidence", "uat-results.json");
const baseUrl = process.env.UAT_BASE_URL || "http://127.0.0.1:4173/";
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(root, "app", "node_modules", "playwright-core"));

// 桌面 Chrome 在 100% 缩放下的标签栏 + 地址栏物理像素高度，用于从屏幕高度中扣除浏览器 UI。
const BROWSER_CHROME_INSET_PX = 88;

function findChromiumExecutable() {
  if (process.env.PLAYWRIGHT_CHROMIUM_PATH) return process.env.PLAYWRIGHT_CHROMIUM_PATH;
  const cacheRoot = path.join(os.homedir(), "Library", "Caches", "ms-playwright");
  if (!fs.existsSync(cacheRoot)) return undefined;
  const candidates = fs
    .readdirSync(cacheRoot)
    .filter((name) => /^chromium_headless_shell-\d+$/.test(name))
    .sort()
    .reverse()
    .map((name) => path.join(cacheRoot, name, "chrome-headless-shell-mac-arm64", "chrome-headless-shell"))
    .filter((p) => fs.existsSync(p));
  return candidates[0];
}

const pages = ["overview", "companies", "contacts", "leads", "opportunities", "resources", "events", "sop", "knowledge", "permissions"];
const resolutions = [[1366, 768], [1440, 900], [1920, 1080], [2560, 1440]];
const zooms = [90, 100, 125];
const issues = [];
const cases = [];
const pageErrors = [];
const startedAt = new Date().toISOString();
fs.mkdirSync(screenshotDir, { recursive: true });
for (const name of fs.readdirSync(screenshotDir)) {
  if (name.endsWith(".png")) fs.unlinkSync(path.join(screenshotDir, name));
}

function safeName(value) {
  return String(value).replace(/[^a-zA-Z0-9_-]+/g, "-");
}

function pageUrl(pageId) {
  const url = new URL(baseUrl);
  url.searchParams.set("page", pageId);
  return url.toString();
}

/** 真实浏览器缩放模型：DPR = zoom/100，CSS 视口 = 物理像素 ÷ 缩放，高度先扣浏览器工具栏/地址栏。 */
function viewportFor(screenWidth, screenHeight, zoomPercent) {
  const zoom = zoomPercent / 100;
  return {
    cssWidth: Math.round(screenWidth / zoom),
    cssHeight: Math.round((screenHeight - BROWSER_CHROME_INSET_PX) / zoom),
    deviceScaleFactor: zoom,
  };
}

const executablePath = findChromiumExecutable();
const browser = await chromium.launch({ headless: true, executablePath });
try {
  const contexts = new Map();
  for (const zoomPercent of zooms) {
    const first = viewportFor(resolutions[0][0], resolutions[0][1], zoomPercent);
    contexts.set(
      zoomPercent,
      await browser.newContext({
        viewport: { width: first.cssWidth, height: first.cssHeight },
        deviceScaleFactor: first.deviceScaleFactor,
      }),
    );
  }

  for (const pageId of pages) {
    for (const [screenWidth, screenHeight] of resolutions) {
      for (const zoomPercent of zooms) {
        const context = contexts.get(zoomPercent);
        const page = await context.newPage();
        page.on("pageerror", (error) => pageErrors.push({ pageId, message: String(error) }));
        const { cssWidth, cssHeight, deviceScaleFactor } = viewportFor(screenWidth, screenHeight, zoomPercent);
        const suffix = `${screenWidth}x${screenHeight}_z${zoomPercent}`;
        try {
          await page.setViewportSize({ width: cssWidth, height: cssHeight });
          await page.goto(pageUrl(pageId), { waitUntil: "networkidle" });
          await page.waitForSelector("#pageContent");
          await page.evaluate(() => document.fonts.ready);
          await page.waitForTimeout(120);

          const sidebarBefore = await page.locator("#sidebar").evaluate((el) => el.getBoundingClientRect().width);
          const chartBefore = await page.evaluate(() => {
            const wrap = document.querySelector('[data-testid="responsive-chart"]');
            const svg = wrap?.querySelector("svg");
            if (!wrap || !svg) return null;
            return {
              containerWidth: wrap.getBoundingClientRect().width,
              svgWidth: svg.getBoundingClientRect().width,
            };
          });

          await page.locator("#sidebarToggle").click();
          await page.waitForTimeout(320);
          const sidebarToggled = await page.locator("#sidebar").evaluate((el) => el.getBoundingClientRect().width);
          const chartAfterCollapse = await page.evaluate(() => {
            const wrap = document.querySelector('[data-testid="responsive-chart"]');
            const svg = wrap?.querySelector("svg");
            if (!wrap || !svg) return null;
            return {
              containerWidth: wrap.getBoundingClientRect().width,
              svgWidth: svg.getBoundingClientRect().width,
            };
          });
          const collapsedOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
          await page.locator("#sidebarToggle").click();
          await page.waitForTimeout(320);
          const sidebarRestored = await page.locator("#sidebar").evaluate((el) => el.getBoundingClientRect().width);

          const layout = await page.evaluate(() => {
            const doc = document.documentElement;
            const tables = [...document.querySelectorAll(".t-table__content")].map((el) => {
              const style = getComputedStyle(el);
              const fixedLeft = el.querySelector(".t-table__cell--fixed-left");
              const beforeX = fixedLeft ? fixedLeft.getBoundingClientRect().x : null;
              const beforeScroll = el.scrollLeft;
              el.scrollLeft = el.scrollWidth;
              const afterScroll = el.scrollLeft;
              const afterX = fixedLeft ? fixedLeft.getBoundingClientRect().x : null;
              el.scrollLeft = beforeScroll;
              return {
                className: el.className,
                clientWidth: el.clientWidth,
                scrollWidth: el.scrollWidth,
                overflowX: style.overflowX,
                needsHorizontalScroll: el.scrollWidth > el.clientWidth + 1,
                scrollableWhenNeeded: el.scrollWidth <= el.clientWidth + 1 || afterScroll > 0,
                hasFixedLeftColumn: !!fixedLeft,
                fixedLeftStable: beforeX === null ? null : Math.abs(beforeX - afterX) <= 1,
              };
            });
            const board = document.querySelector('[data-testid="kanban-scroll"]');
            const boardCols = [...document.querySelectorAll('[data-testid="kanban-column"]')].map((el) => el.getBoundingClientRect().width);
            const chartWrap = document.querySelector('[data-testid="responsive-chart"]');
            const chartSvg = chartWrap?.querySelector("svg");
            const chartWrapRect = chartWrap?.getBoundingClientRect();
            const chartSvgRect = chartSvg?.getBoundingClientRect();
            return {
              viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio },
              document: { clientWidth: doc.clientWidth, scrollWidth: doc.scrollWidth, scrollHeight: doc.scrollHeight },
              pageHorizontalOverflow: doc.scrollWidth > innerWidth + 1,
              sidebarWidth: document.querySelector("#sidebar").getBoundingClientRect().width,
              tableCount: tables.length,
              tables,
              board: board
                ? {
                    clientWidth: board.clientWidth,
                    scrollWidth: board.scrollWidth,
                    overflowX: getComputedStyle(board).overflowX,
                    columnCount: boardCols.length,
                    columnWidths: boardCols,
                    minColumnWidth: boardCols.length ? Math.min(...boardCols) : 0,
                  }
                : null,
              chart:
                chartWrapRect && chartSvgRect
                  ? {
                      containerWidth: chartWrapRect.width,
                      svgWidth: chartSvgRect.width,
                      svgHeight: chartSvgRect.height,
                      withinContainer: chartSvgRect.width <= chartWrapRect.width + 1 && chartSvgRect.width > 0 && chartSvgRect.height > 0,
                    }
                  : null,
            };
          });

          const baseScreenshotName = `${safeName(pageId)}_${suffix}.png`;
          const baseScreenshot = path.join(screenshotDir, baseScreenshotName);
          await page.screenshot({ path: baseScreenshot, animations: "disabled" });

          await page.locator("#createButton").click();
          await page.locator(".t-dialog").waitFor({ state: "visible" });
          await page.waitForTimeout(220);
          const modal = await page.locator(".t-dialog").evaluate((el) => {
            const r = el.getBoundingClientRect();
            const body = el.querySelector(".t-dialog__body");
            const before = body.scrollTop;
            body.scrollTop = body.scrollHeight;
            const after = body.scrollTop;
            body.scrollTop = before;
            const style = getComputedStyle(body);
            return {
              x: r.x,
              y: r.y,
              right: r.right,
              bottom: r.bottom,
              width: r.width,
              height: r.height,
              withinViewport: r.x >= -1 && r.y >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1,
              overflowBottomPx: Math.max(0, Math.round(r.bottom - innerHeight)),
              overflowRightPx: Math.max(0, Math.round(r.right - innerWidth)),
              bodyScrollHeight: body.scrollHeight,
              bodyClientHeight: body.clientHeight,
              bodyOverflowY: style.overflowY,
              internalScroll: body.scrollHeight > body.clientHeight + 1,
              bodyScrollable: body.scrollHeight > body.clientHeight + 1 ? after > before : null,
            };
          });

          const checks = {
            pageOverflow: !layout.pageHorizontalOverflow && !collapsedOverflow,
            tableScrollContained: layout.tables.every(
              (t) =>
                ["auto", "scroll"].includes(t.overflowX) &&
                (!t.needsHorizontalScroll || t.scrollableWhenNeeded) &&
                (t.hasFixedLeftColumn ? t.fixedLeftStable !== false : true),
            ),
            sidebarToggle: Math.abs(sidebarBefore - sidebarToggled) >= 100 && Math.abs(sidebarBefore - sidebarRestored) < 2,
            boardColumns: !layout.board || (layout.board.columnCount === 4 && layout.board.minColumnWidth >= 230 && layout.board.overflowX === "auto"),
            chartResponsive:
              !layout.chart ||
              (layout.chart.withinContainer &&
                !!chartBefore &&
                Math.abs(chartBefore.svgWidth - chartBefore.containerWidth) <= 1 &&
                Math.abs(chartAfterCollapse.svgWidth - chartAfterCollapse.containerWidth) <= 1),
            modalWithinViewport: modal.withinViewport,
          };
          const failedChecks = Object.entries(checks)
            .filter(([, passed]) => !passed)
            .map(([name]) => name);

          const modalScreenshotRelevant = failedChecks.length > 0 || ["events", "permissions"].includes(pageId);
          let modalScreenshotPath = null;
          if (modalScreenshotRelevant) {
            const modalShotName = `${safeName(pageId)}_${suffix}_modal.png`;
            await page.screenshot({ path: path.join(screenshotDir, modalShotName), animations: "disabled" });
            modalScreenshotPath = `evidence/screenshots/${modalShotName}`;
          }
          await page.locator(".t-dialog__close").click();
          await page.waitForTimeout(120);

          const row = {
            pageId,
            displayResolution: `${screenWidth}x${screenHeight}`,
            zoomPercent,
            deviceScaleFactor,
            browserChromeInsetPx: BROWSER_CHROME_INSET_PX,
            effectiveCssViewport: `${cssWidth}x${cssHeight}`,
            sidebarWidthBefore: sidebarBefore,
            sidebarWidthAfterToggle: sidebarToggled,
            sidebarWidthRestored: sidebarRestored,
            chartAfterCollapse,
            layout,
            modal,
            checks,
            failedChecks,
            screenshot: `evidence/screenshots/${baseScreenshotName}`,
            modalScreenshot: modalScreenshotPath,
            result: failedChecks.length ? "fail" : "pass",
          };
          cases.push(row);
          for (const check of failedChecks) {
            issues.push({
              issueId: `ISS-${String(issues.length + 1).padStart(3, "0")}`,
              pageId,
              displayResolution: row.displayResolution,
              zoomPercent,
              deviceScaleFactor,
              effectiveCssViewport: row.effectiveCssViewport,
              check,
              priority: check === "pageOverflow" || check === "modalWithinViewport" ? "P1" : "P2",
              detail:
                check === "modalWithinViewport"
                  ? `TDesign Dialog 底部超出可视区域 ${modal.overflowBottomPx}px（bottom=${Math.round(modal.bottom)}，viewportHeight=${cssHeight}）；body scrollHeight=${modal.bodyScrollHeight}、clientHeight=${modal.bodyClientHeight}、overflowY=${modal.bodyOverflowY}，内部可滚动=${modal.bodyScrollable === true}`
                  : `检查 ${check} 未通过`,
              screenshot: check === "modalWithinViewport" ? modalScreenshotPath || row.screenshot : row.screenshot,
            });
          }
        } finally {
          await page.close();
        }
      }
    }
  }

  for (const context of contexts.values()) await context.close();

  const report = {
    task: "3222-S4-UAT-009",
    mode: "tdesign_component_visual_uat",
    startedAt,
    completedAt: new Date().toISOString(),
    browser: `Chromium ${browser.version()}`,
    browserZoomMethod: "device_scale_factor_with_browser_chrome_inset",
    browserChromeInsetPx: BROWSER_CHROME_INSET_PX,
    formula:
      "deviceScaleFactor = zoom/100; CSS viewport width = round(screenWidth / zoom); CSS viewport height = round((screenHeight - 88) / zoom)",
    pages,
    resolutions,
    zoomPercent: zooms,
    expectedCases: 120,
    caseCount: cases.length,
    screenshotCount: fs.readdirSync(screenshotDir).filter((name) => name.endsWith(".png")).length,
    passCount: cases.filter((row) => row.result === "pass").length,
    failCount: cases.filter((row) => row.result === "fail").length,
    issueCount: issues.length,
    issues,
    pageErrors,
    cases,
  };
  fs.writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  console.log(
    JSON.stringify(
      {
        outputPath,
        caseCount: report.caseCount,
        passCount: report.passCount,
        failCount: report.failCount,
        issueCount: report.issueCount,
        screenshotCount: report.screenshotCount,
        pageErrors: report.pageErrors.length,
        issueChecks: [...new Set(issues.map((i) => i.check))],
      },
      null,
      2,
    ),
  );
  if (report.caseCount !== report.expectedCases || report.pageErrors.length) process.exitCode = 1;
} finally {
  await browser.close();
}