import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const outDir = path.join(root, "evidence", "modal-scroll");
const outJson = path.join(root, "evidence", "modal-scroll-check.json");
const baseUrl = process.env.UAT_BASE_URL || "http://127.0.0.1:4173/";
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(root, "app", "node_modules", "playwright-core"));

const pages = ["overview", "companies", "contacts", "leads", "opportunities", "resources", "events", "sop", "knowledge", "permissions"];
const displayResolution = "1366x768";
const zoomPercent = 125;
const browserChromeInsetPx = 88;
// 与 run_uat.mjs 同一缩放模型：DPR=1.25，CSS 视口 = 物理像素 / 1.25，高度先扣除浏览器工具栏/地址栏。
const viewport = {
  width: Math.round(1366 / (zoomPercent / 100)),
  height: Math.round((768 - browserChromeInsetPx) / (zoomPercent / 100)),
};
const deviceScaleFactor = zoomPercent / 100;
const cases = [];
const pageErrors = [];
fs.mkdirSync(outDir, { recursive: true });
for (const name of fs.readdirSync(outDir)) {
  if (name.endsWith(".png")) fs.unlinkSync(path.join(outDir, name));
}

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

const browser = await chromium.launch({ headless: true, executablePath: findChromiumExecutable() });
try {
  const context = await browser.newContext({ viewport, deviceScaleFactor });
  const page = await context.newPage();
  page.on("pageerror", (error) => pageErrors.push(String(error)));

  for (const pageId of pages) {
    const url = new URL(baseUrl);
    url.searchParams.set("page", pageId);
    await page.goto(url.toString(), { waitUntil: "networkidle" });
    await page.waitForSelector("#pageContent");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(120);

    await page.locator("#createButton").click();
    await page.locator(".t-dialog").waitFor({ state: "visible" });
    await page.waitForTimeout(220);

    const beforeShot = path.join(outDir, `${pageId}_${viewport.width}x${viewport.height}_modal_before.png`);
    await page.screenshot({ path: beforeShot, animations: "disabled" });

    const metrics = await page.locator(".t-dialog").evaluate((el) => {
      const rect = el.getBoundingClientRect();
      const body = el.querySelector(".t-dialog__body");
      const before = body.scrollTop;
      const maxScroll = Math.max(0, body.scrollHeight - body.clientHeight);
      body.scrollTop = body.scrollHeight;
      const after = body.scrollTop;
      body.scrollTop = before;
      return {
        dialog: {
          x: rect.x,
          y: rect.y,
          right: rect.right,
          bottom: rect.bottom,
          width: rect.width,
          height: rect.height,
          withinViewport: rect.x >= -1 && rect.y >= -1 && rect.right <= innerWidth + 1 && rect.bottom <= innerHeight + 1,
          overflowBottomPx: Math.max(0, Math.round(rect.bottom - innerHeight)),
        },
        body: {
          scrollHeight: body.scrollHeight,
          clientHeight: body.clientHeight,
          maxScroll,
          scrollTopBefore: before,
          scrollTopAfter: after,
          scrollable: maxScroll > 0 && after > before,
          overflowY: getComputedStyle(body).overflowY,
        },
      };
    });

    const saveButton = page.getByRole("button", { name: "保存" });
    const saveBefore = await saveButton.boundingBox();
    const saveInitiallyVisible =
      !!saveBefore && saveBefore.x >= 0 && saveBefore.y >= 0 && saveBefore.x + saveBefore.width <= viewport.width && saveBefore.y + saveBefore.height <= viewport.height;
    if (!saveInitiallyVisible) {
      await page.mouse.move(Math.round(viewport.width / 2), Math.round(viewport.height / 2));
      await page.mouse.wheel(0, 850);
      await page.waitForTimeout(180);
    }
    const saveAfter = await saveButton.boundingBox();
    const saveReachableAfterOuterScroll =
      !!saveAfter && saveAfter.x >= 0 && saveAfter.y >= 0 && saveAfter.x + saveAfter.width <= viewport.width && saveAfter.y + saveAfter.height <= viewport.height && (await saveButton.isEnabled());

    const afterShot = path.join(outDir, `${pageId}_${viewport.width}x${viewport.height}_modal_scrolled.png`);
    await page.screenshot({ path: afterShot, animations: "disabled" });
    let saveClickClosesDialog = false;
    if (saveReachableAfterOuterScroll) {
      await page.mouse.click(saveAfter.x + saveAfter.width / 2, saveAfter.y + saveAfter.height / 2);
      await page.locator(".t-dialog").waitFor({ state: "hidden", timeout: 1500 }).catch(() => {});
      saveClickClosesDialog = !(await page.locator(".t-dialog").isVisible());
    } else {
      await page.locator(".t-dialog__close").click();
    }
    await page.waitForTimeout(100);

    const issue = !metrics.dialog.withinViewport
      ? `TDesign Dialog 底部超出可视区域 ${metrics.dialog.overflowBottomPx}px；body overflow-y=${metrics.body.overflowY}，maxScroll=${metrics.body.maxScroll}；保存按钮初始完整可见=${saveInitiallyVisible}，滚动后可达=${saveReachableAfterOuterScroll}，点击可关闭=${saveClickClosesDialog}`
      : null;
    cases.push({
      pageId,
      displayResolution,
      zoomPercent,
      deviceScaleFactor,
      effectiveCssViewport: `${viewport.width}x${viewport.height}`,
      ...metrics,
      modalSave: { initiallyVisible: saveInitiallyVisible, reachableAfterOuterScroll: saveReachableAfterOuterScroll, clickClosesDialog: saveClickClosesDialog },
      issue,
      screenshots: {
        before: path.relative(root, beforeShot).split(path.sep).join("/"),
        after: path.relative(root, afterShot).split(path.sep).join("/"),
      },
    });
  }

  const report = {
    task: "3222-S4-UAT-009",
    purpose: "1366x768 @ 125% (CSS viewport 1093x544) TDesign Dialog viewport bound and body scroll check",
    checkedAt: new Date().toISOString(),
    browser: `Chromium ${browser.version()}`,
    viewport: `${viewport.width}x${viewport.height}`,
    deviceScaleFactor,
    displayResolution,
    zoomPercent,
    browserChromeInsetPx,
    method:
      "Measure Dialog and body bounds, capture initial screenshot, wheel the outer dialog wrapper when Save is clipped, capture the scrolled state, click Save, and confirm the dialog closes.",
    caseCount: cases.length,
    allWithinViewport: cases.every((item) => item.dialog.withinViewport),
    allScrollable: cases.every((item) => item.body.scrollable),
    allSaveActionsOperable: cases.every((item) => item.modalSave.reachableAfterOuterScroll && item.modalSave.clickClosesDialog),
    initialSaveHiddenCount: cases.filter((item) => !item.modalSave.initiallyVisible).length,
    saveActionsPassed: cases.filter((item) => item.modalSave.reachableAfterOuterScroll && item.modalSave.clickClosesDialog).length,
    issueCount: cases.filter((item) => item.issue).length,
    issues: cases.filter((item) => item.issue).map((item) => ({ pageId: item.pageId, issue: item.issue })),
    pageErrors,
    cases,
  };
  fs.writeFileSync(outJson, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  console.log(
    JSON.stringify(
      {
        outJson,
        caseCount: report.caseCount,
        allWithinViewport: report.allWithinViewport,
        allScrollable: report.allScrollable,
        allSaveActionsOperable: report.allSaveActionsOperable,
        initialSaveHiddenCount: report.initialSaveHiddenCount,
        saveActionsPassed: report.saveActionsPassed,
        issueCount: report.issueCount,
        pageErrors: pageErrors.length,
      },
      null,
      2,
    ),
  );
  if (report.caseCount !== pages.length || pageErrors.length) process.exitCode = 1;
} finally {
  await browser.close();
}
