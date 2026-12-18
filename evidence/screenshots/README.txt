S4-UAT-009 screenshot evidence (v2, TDesign React build)

- Pages are built with React 18 + TypeScript + TDesign React (app/src), served from app/dist.
- 120 base screenshots: one for each of 10 pages x 4 display resolutions x 3 browser zoom settings.
- 40 additional modal screenshots: events and permissions always (24), plus every case whose TDesign Dialog
  exceeds the visible viewport (16 more: 8 pages x 2 low-height cases at zoom 125%).
- Filename: <pageId>_<displayWidth>x<displayHeight>_z<zoomPercent>[_modal].png
- Zoom model: deviceScaleFactor = zoom/100 (0.9 / 1 / 1.25); CSS viewport width = round(screenWidth / zoom);
  CSS viewport height = round((screenHeight - 88) / zoom), deducting 88 physical px for browser tabs + address bar.
- Therefore screenshot pixels = CSS viewport x DPR: width ~= display width, height ~= display height - 88.
- The automated sweep reported 88/120 cases passing and 32 failing; all 32 failures are TDesign Dialog
  (default props, no max-height / body scroll) extending below the visible viewport. Every failing case has
  its resolution and screenshot recorded in evidence/uat-results.json and the check matrix workbook.
- A focused check at 1366x768 @ 125% (CSS viewport 1093x544) confirmed all 10 page dialogs overflow the
  viewport and their .t-dialog__body is not scrollable; see evidence/modal-scroll-check.json.
- All pages, data and screenshots use fictional data only; they are not the actual S2-WB frontend or a customer environment.

Pages: overview, companies, contacts, leads, opportunities, resources, events, sop, knowledge, permissions.
