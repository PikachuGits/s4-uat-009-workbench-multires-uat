S4-UAT-009 screenshot evidence (local retest, 2026-12-20)

- Pages are built with React 18 + TypeScript + TDesign React (app/src), served from app/dist.
- 120 base screenshots: one for each of 10 pages x 4 display resolutions x 3 browser zoom settings.
- 40 initial modal screenshots: events and permissions always (24), plus every case whose TDesign Dialog
  extends below the viewport (16 more).
- 22 additional after-scroll screenshots: each case whose Save button was initially clipped, after scrolling
  the outer dialog wrapper until the Save button became visible.
- Total: 182 PNG screenshots. The 32 initial dialog overflow screenshots remain the issue evidence.
- Filename: <pageId>_<displayWidth>x<displayHeight>_z<zoomPercent>[_modal[_after_scroll]].png
- Zoom model: deviceScaleFactor = zoom/100 (0.9 / 1 / 1.25); CSS viewport width = round(screenWidth / zoom);
  CSS viewport height = round((screenHeight - 88) / zoom), deducting 88 physical px for browser tabs + address bar.
- Screenshot pixels = CSS viewport x DPR: width ~= display width, height ~= display height - 88.
- The 120-case automated sweep checked first-screen content visibility, side-by-side sidebar/content layout,
  content width response to sidebar collapse, tables, kanban, charts, dialog bounds, and Save operability.
- The sweep found 32 dialog overflows. In 22 cases Save was initially clipped; all 32 Save buttons were visible,
  enabled and successfully clicked after outer-wrapper scrolling. The overflow is prioritized P2 for usability.
- All pages, data and screenshots use fictional data only; they are not the actual S2-WB frontend or a customer environment.

Pages: overview, companies, contacts, leads, opportunities, resources, events, sop, knowledge, permissions.
