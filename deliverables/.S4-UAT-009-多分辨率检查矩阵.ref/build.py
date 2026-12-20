from __future__ import annotations

import json
from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "evidence" / "uat-results.json"
MODAL_SOURCE = ROOT / "evidence" / "modal-scroll-check.json"
OUTPUT = ROOT / "deliverables" / "S4-UAT-009-多分辨率检查矩阵.xlsx"
TITLE = "S4-UAT-009 工作台多分辨率与缩放检查矩阵"


def xl_color(css_hex: str) -> str:
    value = css_hex.removeprefix("#").upper()
    if len(value) != 6:
        raise ValueError(f"Expected #RRGGBB, got: {css_hex}")
    return "FF" + value


XL_NAVY = xl_color("#17365D")
XL_BLUE = xl_color("#4472C4")
XL_WHITE = xl_color("#FFFFFF")
XL_LIGHT_BLUE = xl_color("#D9E2F3")
XL_PALE_BLUE = xl_color("#EEF3FA")
XL_PALE_GREEN = xl_color("#E2EFDA")
XL_DARK_GREEN = xl_color("#548235")
XL_PALE_AMBER = xl_color("#FFF2CC")
XL_DARK_AMBER = xl_color("#9C6500")
XL_PALE_RED = xl_color("#FCE4D6")
XL_DARK_RED = xl_color("#9C0006")
XL_BORDER = xl_color("#B7C9E2")
XL_TEXT = xl_color("#1F2937")
XL_MUTED = xl_color("#5B6573")
XL_ALT = xl_color("#F7F9FC")

PAGE_NAMES = {
    "overview": "工作台总览",
    "companies": "会员企业",
    "contacts": "联系人名册",
    "leads": "招商线索",
    "opportunities": "商机看板",
    "resources": "资源目录",
    "events": "活动与预约",
    "sop": "SOP 待办",
    "knowledge": "知识库",
    "permissions": "权限管理",
}
PAGE_FOCUS = {
    "overview": "统计卡片、TDesign Table、自适应 SVG 图表、侧栏折叠",
    "companies": "TDesign Table 宽表、fixed 左/右固定列、横向滚动",
    "contacts": "TDesign Table + 筛选输入、固定列、长文本省略",
    "leads": "TDesign Table + Select 筛选、Tag 阶段状态",
    "opportunities": "四列看板（TDesign Card/Tag）、列宽与容器横滚",
    "resources": "TDesign Card 栅格 + Table 明细",
    "events": "TDesign Table + Dialog 长表单（弹窗视口边界）",
    "sop": "TDesign Table 宽表、Tag 优先级/状态",
    "knowledge": "TDesign Tree + Table 组合布局",
    "permissions": "TDesign Table + Dialog 长表单（弹窗视口边界）",
}

report = json.loads(SOURCE.read_text(encoding="utf-8"))
modal_report = json.loads(MODAL_SOURCE.read_text(encoding="utf-8"))
if report.get("caseCount") != 120 or len(report.get("cases", [])) != 120:
    raise ValueError("UAT 输入必须包含完整 120 组矩阵结果")
pass_count = report["passCount"]
fail_count = report["failCount"]
issue_count = report["issueCount"]
modal_issues = report["issues"]
save_initial_hidden_count = sum(1 for row in report["cases"] if not row["modalSave"]["initiallyVisible"])
save_action_pass_count = sum(1 for row in report["cases"] if row["modalSave"]["reachableAfterOuterScroll"] and row["modalSave"]["clickClosesDialog"])
table_scroll_combinations = sum(1 for row in report["cases"] if any(item["needsHorizontalScroll"] for item in row["layout"]["tables"]))

wb = Workbook()
summary = wb.active
summary.title = "汇总"
matrix = wb.create_sheet("检查矩阵")
triage = wb.create_sheet("问题建议")
issue_sheet = wb.create_sheet("问题明细")
method = wb.create_sheet("方法说明")
wb.properties.title = TITLE
wb.properties.subject = "工单 #3222 的 TDesign 组件多分辨率/缩放验收记录"
wb.properties.creator = "WorkBuddy AI"
wb.properties.keywords = "S4-UAT-009, responsive, zoom, TDesign, visual UAT"
wb.calculation.fullCalcOnLoad = True
wb.calculation.forceFullCalc = True
wb.calculation.calcMode = "auto"

thin = Side(style="thin", color=XL_BORDER)
header_fill = PatternFill("solid", fgColor=XL_NAVY)
subheader_fill = PatternFill("solid", fgColor=XL_BLUE)
light_fill = PatternFill("solid", fgColor=XL_PALE_BLUE)
pass_fill = PatternFill("solid", fgColor=XL_PALE_GREEN)
fail_fill = PatternFill("solid", fgColor=XL_PALE_RED)
warn_fill = PatternFill("solid", fgColor=XL_PALE_AMBER)
base_border = Border(bottom=thin)


def setup_sheet(ws, zoom=90):
    ws.sheet_view.showGridLines = False
    ws.sheet_view.zoomScale = zoom
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.page_setup.orientation = "landscape"
    ws.page_margins.left = 0.25
    ws.page_margins.right = 0.25
    ws.page_margins.top = 0.4
    ws.page_margins.bottom = 0.4


def style_title(ws, cell_range, text):
    ws.merge_cells(cell_range)
    cell = ws[cell_range.split(":")[0]]
    cell.value = text
    cell.fill = PatternFill("solid", fgColor=XL_NAVY)
    cell.font = Font(name="Microsoft YaHei", size=16, bold=True, color=XL_WHITE)
    cell.alignment = Alignment(vertical="center", horizontal="left")
    ws.row_dimensions[cell.row].height = 30


def style_section(ws, row, start_col, end_col, text):
    ws.merge_cells(start_row=row, start_column=start_col, end_row=row, end_column=end_col)
    cell = ws.cell(row, start_col, text)
    cell.fill = subheader_fill
    cell.font = Font(name="Microsoft YaHei", bold=True, color=XL_WHITE)
    cell.alignment = Alignment(vertical="center")
    ws.row_dimensions[row].height = 22


def style_header(ws, row, start_col, end_col):
    for col in range(start_col, end_col + 1):
        cell = ws.cell(row, col)
        cell.fill = header_fill
        cell.font = Font(name="Microsoft YaHei", bold=True, color=XL_WHITE, size=10)
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = Border(bottom=Side(style="medium", color=XL_BLUE))
    ws.row_dimensions[row].height = 32


def style_body(ws, start_row, end_row, start_col, end_col, wrap_cols=()):
    wrap_cols = set(wrap_cols)
    for row in range(start_row, end_row + 1):
        for col in range(start_col, end_col + 1):
            cell = ws.cell(row, col)
            cell.font = Font(name="Microsoft YaHei", size=9, color=XL_TEXT)
            cell.alignment = Alignment(vertical="top", wrap_text=col in wrap_cols)
            cell.border = base_border
            if row % 2 == 0:
                cell.fill = PatternFill("solid", fgColor=XL_ALT)
        ws.row_dimensions[row].height = 30


def add_hyperlink(cell, target):
    cell.hyperlink = target
    cell.style = "Hyperlink"
    cell.font = Font(name="Microsoft YaHei", size=9, color=XL_BLUE, underline="single")
    cell.alignment = Alignment(vertical="top", wrap_text=True)


# ---------------- 汇总 ----------------
setup_sheet(summary, 95)
style_title(summary, "A1:H1", TITLE)
summary.merge_cells("A2:H2")
summary["A2"] = f"ClawHunt #3222 · 执行日期 {report['startedAt'][:10]} · {report.get('mode', 'tdesign_component_visual_uat')}"
summary["A2"].font = Font(name="Microsoft YaHei", size=10, color=XL_MUTED, italic=True)
summary["A2"].alignment = Alignment(vertical="center")
summary.row_dimensions[2].height = 22

kpi_labels = [("A4", "测试组合数"), ("C4", "通过"), ("E4", "失败"), ("G4", "问题数")]
for cell, label in kpi_labels:
    summary[cell] = label
    summary[cell].fill = light_fill
    summary[cell].font = Font(name="Microsoft YaHei", bold=True, color=XL_NAVY)
    summary[cell].alignment = Alignment(horizontal="center", vertical="center")
summary["A5"] = "=COUNTA('检查矩阵'!A4:A123)"
summary["C5"] = '=COUNTIF(\'检查矩阵\'!R4:R123,"通过")'
summary["E5"] = '=COUNTIF(\'检查矩阵\'!R4:R123,"失败")'
summary["G5"] = issue_count
for cell in ("A5", "C5", "G5"):
    summary[cell].font = Font(name="Microsoft YaHei", size=18, bold=True, color=XL_NAVY)
    summary[cell].alignment = Alignment(horizontal="center", vertical="center")
    summary[cell].fill = pass_fill
summary["E5"].font = Font(name="Microsoft YaHei", size=18, bold=True, color=XL_DARK_RED)
summary["E5"].alignment = Alignment(horizontal="center", vertical="center")
summary["E5"].fill = fail_fill
summary.row_dimensions[5].height = 34

summary["A7"] = "通过率"
summary["B7"] = '=IF(OR(A5="",A5=0),"",C5/A5)'
summary["C7"] = "截图数"
summary["D7"] = report["screenshotCount"]
summary["E7"] = "浏览器"
summary["F7"] = report["browser"]
summary["G7"] = "测试模式"
summary["H7"] = "React+TS+TDesign 组件"
for cell in ("A7", "C7", "E7", "G7"):
    summary[cell].fill = light_fill
    summary[cell].font = Font(name="Microsoft YaHei", bold=True, color=XL_NAVY)
    summary[cell].alignment = Alignment(horizontal="center", vertical="center")
summary["B7"].number_format = "0.00%"
summary["B7"].font = Font(name="Microsoft YaHei", bold=True, color=XL_DARK_GREEN)
summary["B7"].fill = pass_fill
summary["D7"].font = Font(name="Microsoft YaHei", bold=True, color=XL_NAVY)
summary["F7"].font = Font(name="Microsoft YaHei", size=9, color=XL_TEXT)
summary["H7"].font = Font(name="Microsoft YaHei", bold=True, color=XL_DARK_AMBER)

style_section(summary, 9, 1, 8, "覆盖范围")
coverage = [
    ("A10", "页面数", "B10", len(report["pages"])),
    ("C10", "分辨率数", "D10", len(report["resolutions"])),
    ("E10", "缩放档位", "F10", len(report["zoomPercent"])),
    ("G10", "组合数（复核）", "H10", "=B10*D10*F10"),
    ("A11", "屏幕分辨率", "B11", "1366×768 / 1440×900 / 1920×1080 / 2560×1440"),
    ("A12", "缩放档位", "B12", "90% / 100% / 125%（deviceScaleFactor = 0.9 / 1 / 1.25）"),
    ("A13", "截图构成", "B13", f"120 张组合截图 + {report['screenshotCount'] - 120} 张弹窗状态/问题截图，共 {report['screenshotCount']} 张"),
]
for label_cell, label, value_cell, value in coverage:
    summary[label_cell] = label
    summary[label_cell].fill = light_fill
    summary[label_cell].font = Font(name="Microsoft YaHei", bold=True, color=XL_NAVY, size=9)
    summary[label_cell].alignment = Alignment(vertical="center", wrap_text=True)
    summary[value_cell] = value
    summary[value_cell].font = Font(name="Microsoft YaHei", size=9, color=XL_TEXT)
    summary[value_cell].alignment = Alignment(vertical="center", wrap_text=True)
summary.merge_cells("B11:H11")
summary.merge_cells("B12:H12")
summary.merge_cells("B13:H13")
summary["H10"].font = Font(name="Microsoft YaHei", bold=True, color=XL_NAVY)
for r in (11, 12, 13):
    summary.row_dimensions[r].height = 25

style_section(summary, 15, 1, 8, "执行结论")
summary.merge_cells("A16:H17")
summary["A16"] = (
    f"本版被测页面改用订单约定的 React 18 + TypeScript + TDesign React 1.19.1 真实组件（app/src，Vite 构建），"
    f"并在 120 个组合下按 deviceScaleFactor 与缩放一致、视口高度扣除 88px 浏览器工具栏/地址栏的方式重跑。"
    f"结果 {pass_count}/120 通过、{fail_count} 失败、{issue_count} 条问题：失败全部为 TDesign Dialog 底部越界。"
    f"其中 {save_initial_hidden_count} 组保存按钮初始未完整可见，但 {save_action_pass_count}/120 组均可通过外层滚动后点击保存并关闭；"
    f"弹窗越界按 P2 易用性问题标注。正文首屏、侧栏并排、折叠后内容区宽度、表格、看板、图表及页面横向溢出均纳入自动检查。"
)
summary["A16"].font = Font(name="Microsoft YaHei", size=10, color=XL_TEXT)
summary["A16"].fill = fail_fill
summary["A16"].alignment = Alignment(vertical="center", wrap_text=True)
summary.row_dimensions[16].height = 44
summary.row_dimensions[17].height = 22

style_section(summary, 19, 1, 8, "重要限制与后续门槛")
notes = [
    "页面为 React+TS+TDesign 真实组件 + 虚构 mock 数据；平台未提供 S2-WB 测试环境，10 个页面仍是本单代表性模块样例，接入真实 S2-WB 后需按真实路由复跑。",
    "缩放采用与真实浏览器缩放等价的 deviceScaleFactor（90/100/125% → 0.9/1/1.25），视口宽度 = round(物理宽 ÷ 缩放)，视口高度 = round((物理高 - 88) ÷ 缩放)；88px 为桌面 Chrome 标签栏+地址栏的约定扣除值。",
    "截图物理像素 = CSS 视口 × deviceScaleFactor：宽度≈物理屏宽、高度≈物理屏高-88；矩阵保留所测物理分辨率与缩放档位。",
    "图表组件使用 ResizeObserver 监听容器宽度并重绘 SVG（TDesign 无内置图表组件），其余表格/弹窗/侧栏/树/卡片/表单均为 TDesign React 真实组件。",
    "run_uat.mjs 自动核对正文首屏可见、侧栏与正文并排、折叠后的内容区宽度变化；弹窗逐组合核对保存按钮初始可见性、滚轮后可达/启用与点击关闭。",
    "本结果只证明本仓库 TDesign 页面在目标视口下的布局表现，不证明真实 S2-WB 集成、真实数据或客户环境已验收。",
]
for i, text in enumerate(notes, start=20):
    summary.merge_cells(start_row=i, start_column=1, end_row=i, end_column=8)
    cell = summary.cell(i, 1, f"• {text}")
    cell.font = Font(name="Microsoft YaHei", size=9, color=XL_TEXT)
    cell.alignment = Alignment(vertical="center", wrap_text=True)
    cell.fill = warn_fill
    summary.row_dimensions[i].height = 38

for col, width in {"A":17, "B":26, "C":18, "D":20, "E":16, "F":24, "G":18, "H":26}.items():
    summary.column_dimensions[col].width = width
summary.freeze_panes = "A4"

# ---------------- 检查矩阵 ----------------
setup_sheet(matrix, 75)
style_title(matrix, "A1:Y1", "120 组合检查矩阵")
matrix.merge_cells("A2:Y2")
matrix["A2"] = (
    "每一行对应一个页面 × 分辨率 × 缩放组合；截图路径相对本单仓库根目录。"
    "表格容器内横滚属于预期行为，不计作页面级溢出；弹窗失败行的“截图路径”为显示越界的弹窗截图，组合截图见备注。"
)
matrix["A2"].font = Font(name="Microsoft YaHei", size=9, color=XL_MUTED, italic=True)
matrix["A2"].alignment = Alignment(vertical="center", wrap_text=True)
matrix.row_dimensions[2].height = 28
headers = [
    "用例 ID", "页面", "物理分辨率", "浏览器缩放", "设备像素比", "有效 CSS 视口", "页面横向溢出",
    "表格容器数", "需横向滚动表格数", "表格滚动策略", "侧栏折叠/恢复", "看板列数",
    "看板最小列宽(px)", "图表自适应", "弹窗在视口内", "弹窗底部超出(px)", "弹窗内部滚动",
    "结果", "问题类别", "优先级", "截图路径", "备注", "正文首屏可见", "侧栏与正文并排", "折叠后正文增宽(px)",
]
header_row = 3
data_start = 4
style_header(matrix, header_row, 1, len(headers))
for col, header in enumerate(headers, 1):
    matrix.cell(header_row, col, header)

for index, row in enumerate(report["cases"], start=1):
    excel_row = data_start + index - 1
    layout = row["layout"]
    tables = layout["tables"]
    board = layout["board"]
    chart_metrics = layout["chart"]
    issue_matches = [
        issue for issue in report.get("issues", [])
        if issue["pageId"] == row["pageId"]
        and issue["displayResolution"] == row["displayResolution"]
        and issue["zoomPercent"] == row["zoomPercent"]
    ]
    failed_check_names = "; ".join(row.get("failedChecks", []))
    table_overflow = sum(1 for item in tables if item["needsHorizontalScroll"])
    board_width = min(board["columnWidths"]) if board and board["columnWidths"] else None
    shown_screenshot = row.get("modalScreenshot") if row["result"] == "fail" and row.get("modalScreenshot") else row["screenshot"]
    note = failed_check_names or "无失败检查；TDesign 真实组件 + 虚构 mock 数据。"
    if row.get("modalScreenshot") and row["result"] == "fail":
        note += f" 组合截图：{row['screenshot']}"
    values = [
        f"UAT-{index:03d}",
        PAGE_NAMES.get(row["pageId"], row["pageId"]),
        row["displayResolution"],
        row["zoomPercent"],
        row.get("deviceScaleFactor"),
        row["effectiveCssViewport"],
        "是" if layout["pageHorizontalOverflow"] else "否",
        len(tables),
        table_overflow,
        "overflow-x:auto（.t-table__content 容器内）" if tables else "不适用",
        "通过" if row["checks"]["sidebarToggle"] else "失败",
        len(board["columnWidths"]) if board else "不适用",
        round(board_width, 1) if board_width is not None else "不适用",
        "通过" if chart_metrics and row["checks"]["chartResponsive"] else ("不适用" if not chart_metrics else "失败"),
        "通过" if row["modal"]["withinViewport"] else "失败",
        row["modal"].get("overflowBottomPx", 0),
        "是" if row["modal"]["internalScroll"] else "否",
        "通过" if row["result"] == "pass" else "失败",
        "UI缺陷" if issue_matches else "无",
        "; ".join(sorted({issue["priority"] for issue in issue_matches})) if issue_matches else "—",
        shown_screenshot,
        note,
        "通过" if row["checks"]["firstScreenContentVisible"] else "失败",
        "通过" if row["checks"]["sidebarAndContentSideBySide"] else "失败",
        round(row["collapsedLayout"]["contentWidth"] - row["initialLayout"]["contentWidth"], 1),
    ]
    for col, value in enumerate(values, 1):
        matrix.cell(excel_row, col, value)
    screenshot_cell = matrix.cell(excel_row, 21)
    screenshot_cell.value = shown_screenshot
    add_hyperlink(screenshot_cell, f"../{shown_screenshot}")
    for col in (4, 5, 8, 9, 12, 16):
        matrix.cell(excel_row, col).number_format = "0.##"
    if isinstance(board_width, (float, int)):
        matrix.cell(excel_row, 13).number_format = "0.0"
    if row["result"] == "pass":
        matrix.cell(excel_row, 18).fill = pass_fill
        matrix.cell(excel_row, 18).font = Font(name="Microsoft YaHei", size=9, bold=True, color=XL_DARK_GREEN)
    else:
        matrix.cell(excel_row, 18).fill = fail_fill
        matrix.cell(excel_row, 18).font = Font(name="Microsoft YaHei", size=9, bold=True, color=XL_DARK_RED)
    if issue_matches:
        matrix.cell(excel_row, 19).fill = fail_fill
        matrix.cell(excel_row, 20).fill = warn_fill

matrix_end = data_start + len(report["cases"]) - 1
style_body(matrix, data_start, matrix_end, 1, len(headers), wrap_cols=(10, 19, 20, 21, 22))
for row in range(data_start, matrix_end + 1):
    matrix.cell(row, 21).font = Font(name="Microsoft YaHei", size=9, color=XL_BLUE, underline="single")
matrix.freeze_panes = "C4"
matrix.auto_filter.ref = f"A{header_row}:Y{matrix_end}"
matrix.conditional_formatting.add(f"R{data_start}:R{matrix_end}", FormulaRule(formula=[f'R{data_start}="通过"'], fill=pass_fill))
matrix.conditional_formatting.add(f"R{data_start}:R{matrix_end}", FormulaRule(formula=[f'R{data_start}="失败"'], fill=fail_fill))
matrix.conditional_formatting.add(f"S{data_start}:S{matrix_end}", FormulaRule(formula=[f'S{data_start}="UI缺陷"'], fill=fail_fill))
widths = [13, 18, 16, 12, 12, 18, 15, 13, 18, 28, 17, 12, 18, 15, 16, 16, 16, 10, 14, 12, 58, 52, 17, 17, 24]
for col, width in enumerate(widths, 1):
    matrix.column_dimensions[get_column_letter(col)].width = width

# ---------------- 问题建议 ----------------
setup_sheet(triage, 90)
style_title(triage, "A1:G1", "问题结论与修复/复测优先级")
triage.merge_cells("A2:G2")
triage["A2"] = "缺陷优先级只适用于已观察到的问题；后续集成门槛单独列为行动项，不把范围限制伪报为缺陷。"
triage["A2"].font = Font(name="Microsoft YaHei", size=9, color=XL_MUTED, italic=True)
triage["A2"].alignment = Alignment(wrap_text=True, vertical="center")
triage.row_dimensions[2].height = 28
triage_headers = ["类别", "优先级", "发现/事项", "建议动作", "验收/关闭条件", "截图/证据", "状态"]
triage_header_row = 4
style_header(triage, triage_header_row, 1, len(triage_headers))
for col, heading in enumerate(triage_headers, 1):
    triage.cell(triage_header_row, col, heading)
triage_rows = [
    [
        "UI 缺陷（弹窗越界）", "P2",
        f"TDesign Dialog 默认未限制高度，{fail_count} 个组合中弹窗底部超出可视区域；其中 {save_initial_hidden_count} 组保存按钮初始不完整可见。鼠标滚轮滚动弹窗外层后，{save_action_pass_count}/120 组保存按钮可见、启用并成功点击关闭；保存仍可达，暂按 P2 易用性问题处理。",
        "为 TDesign Dialog 增加受控高度：dialogStyle/dialogClassName 设置 max-height: calc(100vh - 48px) 与 top 定位，body 设置 overflow-y: auto 并让 Form 在 body 内滚动；或改用 Drawer/分步表单，避免长表单撑高弹窗。",
        "修复后按原 120 组合重跑，弹窗 120/120 在视口内且需要时 body 可滚动（scrollTop 可增大）；保留当前外层滚动保存可达检查。",
        "问题明细页逐条附初始越界截图与物理分辨率、缩放、CSS 视口；另附滚动后保存按钮截图（适用组合）。",
        "待修复",
    ],
    [
        "观察项（预期行为）", "—",
        f"表格横向滚动：{table_scroll_combinations} 个组合出现 .t-table__content 容器内横滚（宽表列宽总和超过容器），固定左列滚动时位置稳定；页面级无横向溢出。",
        "无需修复；接入真实 S2-WB 时确认其 Table 固定列与列宽配置与本验证一致。",
        "保持 0 个页面级横向溢出；固定列不随横滚错位。",
        "检查矩阵“需横向滚动表格数”“表格滚动策略”列 + 对应组合截图。",
        "已核对",
    ],
    [
        "通过项", "—",
        "侧栏折叠/恢复（120/120）、看板四列最小列宽≥230px 且容器可横滚（12/12 组合）、图表随容器宽度重绘且折叠侧栏后同步变宽、页面级无横向溢出。",
        "无需修复。",
        "120 组合复跑保持通过。",
        "evidence/uat-results.json 的 checks 字段 + 检查矩阵。",
        "已核对",
    ],
    [
        "真实依赖集成", "P1",
        "10 个页面仍为本单代表性 TDesign 样例，未连接 S2-WB 实际工作台；数据为虚构 mock。",
        "接入授权的真实 S2-WB 测试环境后，以真实路由替换样例页面并完整复跑 120 组合。",
        "真实环境 10 个页面均有矩阵记录与截图，问题逐条关闭或经客户接受。",
        "待真实环境",
        "待执行",
    ],
    [
        "页面清单确认", "P1",
        "工单未列出真实 10 个页面/路由；本次使用 10 个代表性模块样例。",
        "由客户/核心团队确认实际页面名和路由，按清单更新检查矩阵的页面维度。",
        "真实页面清单与 10 条路由经需求方确认。",
        "待页面清单",
        "待确认",
    ],
    [
        "真实浏览器缩放确认", "P2",
        "缩放采用与真实缩放等价的 deviceScaleFactor，并扣除 88px 浏览器工具栏/地址栏；未通过系统浏览器菜单逐档操作。",
        "在项目支持的浏览器中用真实缩放 UI 抽查关键页面，核对缩放、DPR 与截图像素口径。",
        "记录浏览器/OS、实际 zoom 设置、有效 CSS 视口和截图。",
        "tests/run_uat.mjs（deviceScaleFactor）+ 方法说明页",
        "待人工复验",
    ],
]
for r, row in enumerate(triage_rows, start=triage_header_row + 1):
    for c, value in enumerate(row, start=1):
        triage.cell(r, c, value)
style_body(triage, triage_header_row + 1, triage_header_row + len(triage_rows), 1, len(triage_headers), wrap_cols=(3, 4, 5, 6, 7))
for r in range(triage_header_row + 1, triage_header_row + len(triage_rows) + 1):
    triage.row_dimensions[r].height = 68
    if triage.cell(r, 2).value == "P1":
        triage.cell(r, 2).fill = warn_fill
        triage.cell(r, 2).font = Font(name="Microsoft YaHei", size=9, bold=True, color=XL_DARK_AMBER)
    elif triage.cell(r, 2).value == "P2":
        triage.cell(r, 2).fill = light_fill
        triage.cell(r, 2).font = Font(name="Microsoft YaHei", size=9, bold=True, color=XL_NAVY)
triage.freeze_panes = "A5"
triage.auto_filter.ref = f"A{triage_header_row}:G{triage_header_row + len(triage_rows)}"
for col, width in enumerate([20, 12, 52, 60, 48, 44, 18], 1):
    triage.column_dimensions[get_column_letter(col)].width = width

# ---------------- 问题明细 ----------------
setup_sheet(issue_sheet, 85)
style_title(issue_sheet, "A1:K1", "问题明细（每条附截图、物理分辨率与缩放）")
issue_sheet.merge_cells("A2:K2")
issue_sheet["A2"] = f"共 {len(modal_issues)} 条 TDesign Dialog 视口越界；另记录保存按钮初始可见性及滚动后可操作性。截图路径相对本单仓库根目录，可点击打开。"
issue_sheet["A2"].font = Font(name="Microsoft YaHei", size=9, color=XL_MUTED, italic=True)
issue_sheet["A2"].alignment = Alignment(wrap_text=True, vertical="center")
issue_sheet.row_dimensions[2].height = 24
issue_headers = ["问题编号", "页面", "检查项", "物理分辨率", "浏览器缩放", "设备像素比", "有效 CSS 视口", "优先级", "问题详情", "初始越界截图", "滚动后可操作截图"]
issue_header_row = 4
style_header(issue_sheet, issue_header_row, 1, len(issue_headers))
for col, heading in enumerate(issue_headers, 1):
    issue_sheet.cell(issue_header_row, col, heading)
for r, issue in enumerate(modal_issues, start=issue_header_row + 1):
    vals = [
        issue["issueId"], PAGE_NAMES.get(issue["pageId"], issue["pageId"]), issue["check"],
        issue["displayResolution"], issue["zoomPercent"], issue.get("deviceScaleFactor"),
        issue["effectiveCssViewport"], issue["priority"], issue["detail"], issue["screenshot"], issue.get("followUpScreenshot") or "—",
    ]
    for c, v in enumerate(vals, 1):
        issue_sheet.cell(r, c, v)
    add_hyperlink(issue_sheet.cell(r, 10), f"../{issue['screenshot']}")
    if issue.get("followUpScreenshot"):
        add_hyperlink(issue_sheet.cell(r, 11), f"../{issue['followUpScreenshot']}")
style_body(issue_sheet, issue_header_row + 1, issue_header_row + len(modal_issues), 1, len(issue_headers), wrap_cols=(9, 10, 11))
for r in range(issue_header_row + 1, issue_header_row + len(modal_issues) + 1):
    issue_sheet.row_dimensions[r].height = 34
    issue_sheet.cell(r, 10).font = Font(name="Microsoft YaHei", size=9, color=XL_BLUE, underline="single")
    if issue_sheet.cell(r, 8).value == "P1":
        issue_sheet.cell(r, 8).fill = warn_fill
        issue_sheet.cell(r, 8).font = Font(name="Microsoft YaHei", size=9, bold=True, color=XL_DARK_AMBER)
issue_sheet.freeze_panes = "A5"
issue_sheet.auto_filter.ref = f"A{issue_header_row}:K{issue_header_row + len(modal_issues)}"
for col, width in enumerate([12, 16, 20, 14, 12, 12, 18, 10, 64, 56, 56], 1):
    issue_sheet.column_dimensions[get_column_letter(col)].width = width

# ---------------- 方法说明 ----------------
setup_sheet(method, 95)
style_title(method, "A1:E1", "检查方法与页面清单")
method.merge_cells("A2:E2")
method["A2"] = "页面按工单描述的核心风险组件用 React + TypeScript + TDesign 真实组件构造；工单未提供真实页面名/路由，需接入 S2-WB 后确认和替换。"
method["A2"].font = Font(name="Microsoft YaHei", size=9, color=XL_MUTED, italic=True)
method["A2"].alignment = Alignment(vertical="center", wrap_text=True)
method.row_dimensions[2].height = 28
method_headers = ["序号", "代表性页面", "覆盖组件/风险", "页面 ID", "TDesign / 布局组件"]
method_header_row = 4
style_header(method, method_header_row, 1, len(method_headers))
for c, value in enumerate(method_headers, 1):
    method.cell(method_header_row, c, value)
component_map = {
    "overview": "Statistic, Card, Table, Row/Col, ResizeObserver SVG 图表",
    "companies": "Table(fixed left/right), Input, Select, Button",
    "contacts": "Table(fixed left/right), Input, Select",
    "leads": "Table(fixed left/right), Tag, Select",
    "opportunities": "Card, Tag, Row/Col 四列看板",
    "resources": "Card 栅格, Table(fixed left)",
    "events": "Table, Dialog + Form 长表单",
    "sop": "Table(fixed left/right), Tag, Input, Select",
    "knowledge": "Tree, Table(fixed left/right), Row/Col",
    "permissions": "Table, Dialog + Form 长表单, Statistic",
}
for idx, page_id in enumerate(report["pages"], start=1):
    r = method_header_row + idx
    for c, value in enumerate([idx, PAGE_NAMES.get(page_id, page_id), PAGE_FOCUS.get(page_id, "布局与导航"), page_id, component_map.get(page_id, "")], 1):
        method.cell(r, c, value)
style_body(method, method_header_row + 1, method_header_row + len(report["pages"]), 1, len(method_headers), wrap_cols=(3, 5))
for r in range(method_header_row + 1, method_header_row + len(report["pages"]) + 1):
    method.row_dimensions[r].height = 28

method_notes_row = method_header_row + len(report["pages"]) + 3
style_section(method, method_notes_row, 1, 5, "测试执行与范围")
method_notes = [
    ("被测页面栈", "React 18.3 + TypeScript 5.6 + TDesign React 1.19.1 + Vite 5.4（源码 app/src，构建产物 app/dist）；数据为 app/src/mock.ts 虚构 mock。"),
    ("执行器", f"Playwright · {report['browser']} · Headless Chromium（本地 playwright-core 1.66.1，可执行文件为本机缓存 chromium_headless_shell-1259）。"),
    ("运行环境", "本机静态测试服务器 http.server，仅绑定 127.0.0.1:4173，目录 app/dist；所有内容均为本地虚构样例数据。"),
    ("缩放方式", "deviceScaleFactor = 缩放百分比/100（0.9 / 1 / 1.25）；CSS 视口宽 = round(屏幕物理宽 ÷ 缩放)，高 = round((屏幕物理高 - 88) ÷ 缩放)。88px 为桌面 Chrome 标签栏+地址栏的约定物理像素扣除值。"),
    ("图像口径", "截图像素 = CSS 视口 × deviceScaleFactor：宽度 ≈ 物理屏宽、高度 ≈ 物理屏高 - 88；文件名保留所测物理分辨率与缩放档位。"),
    ("自动检查", "页面级 scrollWidth；.t-table__content 的 overflow-x 与横向可滚动性、固定左列滚动后位置；侧栏折叠/恢复宽度；看板四列最小宽度与容器横滚；图表 SVG 宽度与容器一致并在侧栏折叠后同步；.t-dialog 包围盒是否在视口内及 .t-dialog__body 滚动。"),
    ("结论边界", "未读取真实客户数据、未调用外部数据工具、未连接客户环境或真实 S2-WB 组件；验收结论只针对本仓库 TDesign 页面。"),
]
for r, (label, value) in enumerate(method_notes, start=method_notes_row + 1):
    method.cell(r, 1, label)
    method.merge_cells(start_row=r, start_column=2, end_row=r, end_column=5)
    method.cell(r, 2, value)
    method.cell(r, 1).fill = light_fill
    method.cell(r, 1).font = Font(name="Microsoft YaHei", bold=True, color=XL_NAVY, size=9)
    method.cell(r, 2).font = Font(name="Microsoft YaHei", color=XL_TEXT, size=9)
    method.cell(r, 1).alignment = Alignment(vertical="top")
    method.cell(r, 2).alignment = Alignment(vertical="top", wrap_text=True)
    method.row_dimensions[r].height = 42
method.freeze_panes = "A5"
for col, width in {"A":16, "B":24, "C":52, "D":16, "E":56}.items():
    method.column_dimensions[col].width = width

for ws in wb.worksheets:
    ws.sheet_properties.tabColor = XL_BLUE
    ws.sheet_format.defaultRowHeight = 20
    ws.print_options.horizontalCentered = False
matrix.print_title_rows = "1:3"
triage.print_title_rows = "1:4"
issue_sheet.print_title_rows = "1:4"
method.print_title_rows = "1:4"

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
temporary_output = OUTPUT.with_name(f".{OUTPUT.stem}.tmp.xlsx")
wb.save(str(temporary_output))
temporary_output.replace(OUTPUT)
print(json.dumps({"output": str(OUTPUT), "sheets": wb.sheetnames, "cases": len(report["cases"]), "issues": issue_count, "modalCases": modal_report["caseCount"], "browser": report["browser"]}, ensure_ascii=False))
