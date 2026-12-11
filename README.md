# S4-UAT-009 工作台多分辨率与缩放检查（Mock）

> 仓库：https://github.com/PikachuGits/s4-uat-009-workbench-multires-uat
> 交付版本：v1.0.0；截图包见 Release。

本仓库是隔离的视觉验收 Mock，用于在 S2-WB（工作台前端框架）未接入时先检查常见布局约束。页面、数据与截图均为虚构，不调用业务接口，不连接任何外部 SDK，不包含客户名称或真实个人/企业信息。Mock 页面、检查矩阵与文档由 AI 辅助生成。

## 交付物

- [多分辨率检查矩阵](deliverables/S4-UAT-009-多分辨率检查矩阵.xlsx)：汇总、120 行检查矩阵、问题建议、方法说明。
- [问题截图包](https://github.com/PikachuGits/s4-uat-009-workbench-multires-uat/releases/tag/v1.0.0)：144 张 PNG（120 张组合 + 24 张弹窗），Release 资产。
- [原始矩阵数据](evidence/uat-results.json)：120 个组合的布局指标、检查项、截图路径。
- [1093×614 弹窗滚动实测](evidence/modal-scroll-check.json)：10 页 × 滚动前后 scrollTop，附 20 张前后对比图。
- [pytest 输出](evidence/pytest-output.txt)：4 passed。
- `index.html`：10 页 Mock 工作台，可直接在浏览器打开；本地起静态服务即可预览。

## 验收对应

| 验收条款 | 对应证据 |
| --- | --- |
| AC1 矩阵覆盖 4 分辨率 × 3 缩放 × 10 页面 | `检查矩阵` 120 行；`汇总` 公式复核 `10×4×3=120`；无重复、无缺行 |
| AC2 每个问题附截图与所在分辨率 | 本 Mock 0 个 UI 缺陷；120 行均记录物理分辨率、有效 CSS 视口和截图路径；24 张弹窗图；10 组 1093×614 滚动实测 10/10 可滚 |
| AC3 给出修复优先级建议 | `问题建议`：0 缺陷结论 + P1 真实依赖集成 + P1 页面清单确认 + P2 浏览器缩放确认；27 组表格横滚/10 组弹窗滚动在矩阵中作为预期观察项记录，建议按 P3 跟踪，不按缺陷处理 |

## Mock 页面清单

1. 工作台总览（统计卡片、图表、关注列表）
2. 会员企业（宽表格）
3. 联系人名册（表格与邮箱/掩码号码）
4. 招商线索（筛选与状态表格）
5. 商机看板（多阶段横向列）
6. 资源目录（响应式卡片与表格）
7. 活动与预约（日程与编辑弹窗）
8. SOP 待办（时限状态表格）
9. 知识库（分类树、条目表格）
10. 权限管理（角色摘要、长表单弹窗）

## S2-WB 对接点（待接入）

Mock 不调用业务接口；下表是接入真实 S2-WB 时需要替换的页面/组件建议，路由与组件名需由 S2-WB 实际代码确认。

| Mock 页面 | Mock page id | 建议路由/组件（待确认） | 接入时替换内容 |
| --- | --- | --- | --- |
| 工作台总览 | overview | `/workbench` / `WorkbenchOverview` | 统计卡片、趋势图、关注列表数据 |
| 会员企业 | companies | `/members/companies` / `CompanyList` | 会员企业宽表、筛选、操作列 |
| 联系人名册 | contacts | `/members/contacts` / `ContactList` | 联系人表、邮箱/掩码号码 |
| 招商线索 | leads | `/leads` / `LeadList` | 线索筛选、阶段/状态表 |
| 商机看板 | opportunities | `/opportunities/board` / `OpportunityBoard` | 多阶段看板列宽与横滚 |
| 资源目录 | resources | `/resources` / `ResourceDirectory` | 资源卡片、次级表格 |
| 活动与预约 | events | `/events` / `EventCalendar` | 日程、编辑弹窗 |
| SOP 待办 | sop | `/sop` / `SopTodoList` | 待办表、时限状态 |
| 知识库 | knowledge | `/knowledge` / `KnowledgeWorkbench` | 分类树、条目表 |
| 权限管理 | permissions | `/system/permissions` / `RolePermission` | 角色表、权限弹窗 |

## 本地查看

在仓库目录启动只绑定本机回环地址的静态服务：

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

浏览器访问 `http://127.0.0.1:4173/index.html`。可通过左侧导航切换页面，顶部“导航折叠”按钮折叠/恢复导航，页面中的“新建/查看”入口打开只在浏览器内工作的弹窗。

## 验收口径与限制

- 10 个代表性 Mock 页面 × 1366×768、1440×900、1920×1080、2560×1440 × 90%、100%、125%，完整执行 120 个组合。
- 运行结果：120/120 通过，0 失败，0 个 Mock UI 缺陷，0 个页面级横向溢出，0 个浏览器页面错误；Chromium 160.0.8195.19。
- 表格容器内横向滚动覆盖 27 个组合；侧栏折叠/恢复、看板四列宽度、图表容器适配和弹窗视口边界检查全部通过。小视口弹窗内部滚动在 10 个组合出现；`evidence/modal-scroll-check.json` 记录 10/10 可滚动、10/10 在视口内，`evidence/modal-scroll/` 有 20 张前后对比图。
- 自动化布局模拟将有效 CSS 视口设置为 `round(显示器像素宽 × 100 / 缩放百分比) × round(显示器像素高 × 100 / 缩放百分比)`；这是浏览器缩放对 CSS 布局视口的等效模拟，并非使用系统浏览器菜单逐档改变缩放。截图尺寸因此按有效 CSS 像素输出；未扣浏览器工具栏/地址栏高度。
- 工单未提供真实 10 个页面/路由，因此页面清单为本单代表性布局样例；当前结果只说明本仓库 Mock 在等效视口下的表现，不代表 S2-WB 实际组件、客户环境、浏览器系统缩放、真实数据或接口联调结果。接入 S2-WB 并确认真实页面后，须在真实验收环境复跑。
- 截图包包含 120 张组合截图和 24 张弹窗状态图；滚动实测另有 20 张前后对比图，见 `evidence/modal-scroll/`；工作簿提供逐行截图路径。

## 测试与复现

本仓库包含 pytest 合约测试和 Playwright 矩阵脚本。首次运行：

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python -m pytest -q
```

重跑浏览器矩阵需 Node.js/npm、全局 `@playwright/cli` 及 Chromium。若环境尚无对应依赖，可先运行 `npm install -g @playwright/cli@latest` 和 `playwright-cli install-browser chromium`。在任务仓库目录启动本地服务：

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

另一个终端运行：

```bash
UAT_BASE_URL="http://127.0.0.1:4173/index.html" node tests/run_uat.mjs
```

只跑 1093×614 弹窗滚动实测：

```bash
UAT_BASE_URL="http://127.0.0.1:4173/index.html" node tests/check_modal_scroll.mjs
```

脚本写入 `evidence/uat-results.json`、`evidence/modal-scroll-check.json` 和对应截图目录。验收矩阵与截图包位于 `deliverables/`；详细截图位于 `evidence/screenshots/`，滚动实测图位于 `evidence/modal-scroll/`。
