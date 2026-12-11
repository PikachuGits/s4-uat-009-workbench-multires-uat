S4-UAT-009 screenshot evidence

- 120 base screenshots: one for each of 10 pages × 4 display resolutions × 3 zoom settings.
- 24 additional modal screenshots: events and permissions pages × 4 resolutions × 3 zoom settings.
- Filename: <pageId>_<displayWidth>x<displayHeight>_z<zoomPercent>[_modal].png
- Image dimensions are effective CSS viewport pixels. At 90% and 125%, the viewport is emulated from display pixels divided by the zoom ratio; the filename retains the requested physical display resolution and zoom value.
- The screenshots represent a fictional-data local Mock, not the actual S2-WB frontend or a customer environment.
- The automated sweep reported 120/120 cases passing, 0 UI issues, and 0 page errors. A separate focused check confirmed the constrained modal body can scroll at the smallest effective viewport (1093×614).

Pages: overview, companies, contacts, leads, opportunities, resources, events, sop, knowledge, permissions.
