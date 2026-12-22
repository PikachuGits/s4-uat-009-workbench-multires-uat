# S4-UAT-009 工作台多分辨率与缩放检查（React + TypeScript + TDesign）

> 仓库：https://github.com/PikachuGits/s4-uat-009-workbench-multires-uat
> 交付基线：v3（2026-12-20 返修复测，代码提交 4d18c4f；2026-12-22 仅修订文档表述，代码与证据未变）。

本仓库在 S2-WB（工作台前端框架）未接入时，按订单统一技术约定用 **React 18 + TypeScript + TDesign React 1.19.1** 真实组件搭建 10 个代表性工作台页面，数据全部为虚构 mock（`app/src/mock.ts`），不调用业务接口、不连接任何外部 SDK，不包含客户名称或真实个人/企业信息。页面、检查矩阵与文档由 AI 辅助生成。

> 当前仓库的页面实现只有 `app/src/` 下的 React + TypeScript + TDesign 源码（`npm run build` 生成 `app/dist/`）；`app/index.html` 只是 Vite 挂载入口。仓库中不存在自建的原生 HTML/CSS/JS 测试页面，v1 版本的原生 Mock 已在 v2 删除。

## 返修沿革（v1 → v2 → v3）

1. **v2 起被测 10 个页面改为订单约定的 React + TypeScript + TDesign 真实组件**：`app/src/` 下用 TDesign `Table`（含 `fixed` 左/右固定列）、`Layout` + `Menu`（折叠侧栏）、`Card`/`Row`/`Col`（看板与卡片网格）、`Dialog` + `Form`（弹窗表单）、`Tree`、`Tag`、`Statistic`、`Input`、`Select` 等组件搭 10 个页面；`npm run build` 产物在 `app/dist/`。图表因 TDesign 无内置图表组件，用 `ResizeObserver` 监听容器宽度的自适应 SVG 组件实现。
2. **v2 起缩放改为与真实浏览器缩放等价的方式**：`deviceScaleFactor = 缩放百分比 / 100`（90%/100%/125% → 0.9 / 1 / 1.25）；CSS 视口宽 = `round(屏幕物理宽 ÷ 缩放)`，视口高 = `round((屏幕物理高 − 88) ÷ 缩放)`，其中 88px 为桌面 Chrome 标签栏 + 地址栏的约定扣除值。截图物理像素 = CSS 视口 × DPR（宽≈物理屏宽、高≈物理屏高−88）。
3. **v3（2026-12-20）**：`Layout.Aside` 改为 `Layout` 的直接子元素，侧栏回到内容左侧；按原 120 个组合重跑并增加首屏布局及保存操作核验。结果 88/120 通过、32 条 TDesign Dialog 底部越界问题（P2，滚动外层后 32/32 保存成功）；`.t-dialog__body` 仍无内部滚动（详见 `问题明细` 与 `问题建议`）。

## 2026-12-20 返修记录

- `Layout.Aside.width` 改用 TDesign 属性支持的字符串（`64px` / `232px`），侧栏由 `data-testid` 定位，避免不存在的 `id` 属性触发 TypeScript 错误；`Aside` 是 `Layout` 的直接子元素。
- `tests/run_uat.mjs` 增加正文首屏可见、侧栏并排和折叠后内容区宽度变化检查；逐组合检查弹窗保存按钮初始可见、外层滚动后可达/启用，以及点击后弹窗关闭。
- 120 组合复测为 88 通过、32 个弹窗越界问题；32/32 保存动作成功。所有 32 条越界问题按 P2 易用性问题记录，22 条附滚动后截图。
- 标准 `npm run build`（包括 `tsc --noEmit`）与任务内 pytest 均通过。v3 已于 2026-12-20 提交平台（`latest_delivery_version=3`，代码提交 `4d18c4f`）。

## 交付物

- [多分辨率检查矩阵](deliverables/S4-UAT-009-多分辨率检查矩阵.xlsx)：`汇总`、120 行 `检查矩阵`、`问题建议`、32 行 `问题明细`、`方法说明`。
- [问题截图包](deliverables/S4-UAT-009-问题截图包.zip)：182 张 PNG（120 张组合截图、40 张初始弹窗截图、22 张滚动后保存按钮截图）。
- [原始矩阵数据](evidence/uat-results.json)：120 个组合的缩放参数、布局指标、检查项、问题清单、截图路径。
- [1093×544 弹窗检查](evidence/modal-scroll-check.json)：1366×768@125% 的 10 页弹窗视口边界、保存按钮可见性与实际点击复测（10/10 越界；10/10 可滚动到保存并关闭），附 20 张滚动前后截图（`evidence/modal-scroll/`）。
- [标准构建输出](evidence/build-output.txt)：`npm run build` 通过（含 `tsc --noEmit`）。
- [pytest 输出](evidence/pytest-output.txt)：4 passed。
- 页面源码：`app/src/`；构建产物：`app/dist/`（可直接静态服务预览）。

## 验收对应

| 验收条款 | 对应证据 |
| --- | --- |
| AC1 矩阵覆盖 4 分辨率 × 3 缩放 × 10 页面 | `检查矩阵` 120 行；`汇总` 公式复核 `10×4×3=120`；无重复、无缺行 |
| AC2 每个问题附截图与所在分辨率 | 32 条问题（`问题明细` 逐条列出页面、物理分辨率、缩放、设备像素比、有效 CSS 视口、初始越界截图和适用的滚动后截图；矩阵对应 32 行标记“失败/UI缺陷/P2”）；120 行组合也各有分辨率与截图；182 张截图见 `evidence/screenshots/` |
| AC3 给出修复优先级建议 | `问题建议`：P2 Dialog 越界（保存需滚动外层但 32/32 可操作）；P1 接入真实 S2-WB 复跑；P1 页面清单确认；P2 真实浏览器菜单缩放人工复验；表格容器内横滚为观察项（54 组合，不计页面缺陷） |

## 被测页面与组件

| 页面 | page id | 主要 TDesign 组件 / 风险点 |
| --- | --- | --- |
| 工作台总览 | overview | Statistic、Card、Table、Row/Col、ResizeObserver SVG 图表 |
| 会员企业 | companies | Table（fixed left/right 固定列、宽表横滚）、Input、Select |
| 联系人名册 | contacts | Table（固定列、省略）、筛选行 |
| 招商线索 | leads | Table、Tag 阶段状态、Select 筛选 |
| 商机看板 | opportunities | Card + Tag 四列看板（列宽 ≥230px，容器横滚） |
| 资源目录 | resources | Card 栅格 + Table 明细 |
| 活动与预约 | events | Table + Dialog 长表单（弹窗边界） |
| SOP 待办 | sop | Table 宽表、Tag 优先级/状态 |
| 知识库 | knowledge | Tree + Table 组合布局 |
| 权限管理 | permissions | Table + Dialog 长表单（弹窗边界） |

## S2-WB 对接点（待接入）

页面为代表性模块样例，不调用业务接口；接入真实 S2-WB 时以实际路由替换 `app/src/pages.tsx` 中对应页面，并保持 `app/src/mock.ts` 的模拟数据仅用于本地验收。

| 页面 | 建议路由/组件（待确认） | 接入时替换内容 |
| --- | --- | --- |
| 工作台总览 | `/workbench` / `WorkbenchOverview` | 统计卡片、趋势图、关注列表数据 |
| 会员企业 | `/members/companies` / `CompanyList` | 会员企业宽表、筛选、操作列 |
| 联系人名册 | `/members/contacts` / `ContactList` | 联系人表、邮箱/掩码号码 |
| 招商线索 | `/leads` / `LeadList` | 线索筛选、阶段/状态表 |
| 商机看板 | `/opportunities/board` / `OpportunityBoard` | 多阶段看板列宽与横滚 |
| 资源目录 | `/resources` / `ResourceDirectory` | 资源卡片、次级表格 |
| 活动与预约 | `/events` / `EventCalendar` | 日程、编辑弹窗 |
| SOP 待办 | `/sop` / `SopTodoList` | 待办表、时限状态 |
| 知识库 | `/knowledge` / `KnowledgeWorkbench` | 分类树、条目表 |
| 权限管理 | `/system/permissions` / `RolePermission` | 角色表、权限弹窗 |

## 本地查看

直接服务已构建产物（仅绑定本机回环地址）：

```bash
python3 -m http.server 4173 --bind 127.0.0.1 --directory app/dist
```

浏览器访问 `http://127.0.0.1:4173/?page=overview`（`page` 可取上表 10 个 `page id`）。顶部“折叠导航”按钮折叠/恢复侧栏，页面右上“新建 / 编辑”按钮打开 TDesign Dialog。

修改源码后重新构建：

```bash
cd app
npm ci
npm run build
```

## 验收口径与结果

- 10 个页面 × 1366×768、1440×900、1920×1080、2560×1440 × 90%、100%、125%，完整执行 120 个组合；Chromium 160.0.8195.19（headless shell）。
- 本版结果：**88/120 通过，32 失败，32 条问题**，0 个页面错误，0 个页面级横向溢出。
  - 通过：页面级无横向溢出（120/120）、正文首屏可见（120/120）、侧栏与正文并排且折叠后内容区变宽（120/120）、表格横向滚动限制在 `.t-table__content` 容器内且固定左列滚动后位置稳定（108 个有表格的组合；54 个组合出现容器内横滚）、看板四列最小列宽 ≥230px 且容器可横滚（12/12）、图表 SVG 宽度随容器与侧栏折叠同步且不溢出（12/12）、保存按钮在初始或滚动后可见并点击关闭（120/120）。
  - 失败：**全部为 `modalWithinViewport`**。TDesign Dialog 默认未限制高度，在低高度视口下弹窗底部超出可视区域且 `.t-dialog__body` 不产生内部滚动；22/32 个问题组合的保存按钮初始未完整可见，滚动弹窗外层后 32/32 可见、启用并成功点击保存关闭。由于操作仍可完成，越界问题记为 P2 易用性问题：
    - events / permissions（长表单，弹窗高 798px）：16 个组合失败（1366×768 的 90/100/125%、1440×900 的 90/100/125%、1920×1080 的 100/125%）。
    - 其余 8 页（弹窗高 528px）：各 2 个组合失败（1366×768@125%，CSS 视口 1093×544，底部超出 93px；1440×900@125%，CSS 视口 1152×650，底部超出 8px）。
  - 1366×768@125% 专项（CSS 视口 1093×544，DPR 1.25）：10/10 页弹窗超出视口且 body 不可滚；10/10 保存按钮可经外层滚动后点击（`evidence/modal-scroll-check.json`、20 张滚动前后截图）。
  - 修复建议见矩阵 `问题建议`：给 Dialog 受控 `max-height: calc(100vh - 48px)` + body `overflow-y:auto`（或 Drawer/分步表单），修复后按 120 组合复跑。
- 缩放口径：`deviceScaleFactor = 缩放百分比/100`，CSS 视口宽 = `round(物理宽 ÷ 缩放)`，高 = `round((物理高 − 88) ÷ 缩放)`；88px 为桌面 Chrome 标签栏 + 地址栏的约定扣除物理像素。未通过系统浏览器菜单逐档人工操作，属于与真实缩放等价的 DPR/视口设置。
- 工单未提供真实 10 个页面/路由与 S2-WB 测试环境，页面清单为本单代表性 TDesign 样例；当前结果只代表本仓库页面在目标视口下的表现，接入 S2-WB 并确认真实页面后需按同一 120 组合复跑。
- 截图物理像素：宽≈屏幕物理宽，高≈屏幕物理高−88；文件名保留所测物理分辨率与缩放档位。
- 页面数据全部虚构，不含客户名称或真实个人信息；未调用任何外部数据工具或向境外发送数据的 SDK。

## 测试与复现

本仓库包含 pytest 合约测试（校验 React+TS+TDesign 组件、10 页、无外链/远程请求、缩放脚本口径）和 Playwright 矩阵脚本。首次运行：

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python -m pytest -q
```

浏览器矩阵需要 Node.js 22 与 `app/node_modules` 中的 `playwright-core`（`cd app && npm ci`）及本机 Playwright Chromium 缓存（脚本自动查找 `~/Library/Caches/ms-playwright/chromium_headless_shell-*/.../chrome-headless-shell`，也可用 `PLAYWRIGHT_CHROMIUM_PATH` 指定）。在任务仓库目录启动本地服务：

构建当前源码并运行静态合约测试：

```bash
cd app && npm run build
cd .. && .venv/bin/python -m pytest -q
```

```bash
python3 -m http.server 4173 --bind 127.0.0.1 --directory app/dist
```

另一个终端运行：

```bash
UAT_BASE_URL="http://127.0.0.1:4173/" node tests/run_uat.mjs
UAT_BASE_URL="http://127.0.0.1:4173/" node tests/check_modal_scroll.mjs
```

脚本写入 `evidence/uat-results.json`、`evidence/modal-scroll-check.json`、`evidence/screenshots/` 与 `evidence/modal-scroll/`。检查矩阵由 `deliverables/.S4-UAT-009-多分辨率检查矩阵.ref/build.py` 基于 `evidence/uat-results.json` 生成（`openpyxl` 已列在 `requirements.txt`）。
