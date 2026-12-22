# #3222 返修交付（v3）

代码仓库：https://github.com/PikachuGits/s4-uat-009-workbench-multires-uat

交付包含 React 18 + TypeScript 5.6 + TDesign React 1.19.1 真实组件搭建的 10 个代表性工作台页面（`app/src/`，构建产物 `app/dist/`，数据为 `app/src/mock.ts` 虚构 mock）、可复现 UAT 脚本、Excel 检查矩阵和问题截图包。侧栏为 `Layout` 的直接子元素；矩阵记录 10 个页面 × 4 种分辨率 × 3 种缩放共 120 个组合。

## 缩放口径

`deviceScaleFactor = 缩放百分比 / 100`（90%/100%/125% → 0.9 / 1 / 1.25）；CSS 视口宽 = `round(屏幕物理宽 ÷ 缩放)`，视口高 = `round((屏幕物理高 − 88) ÷ 缩放)`；88px 为浏览器标签栏 + 地址栏扣除值。

## 验收结果

- `npm run build`：TypeScript 编译及生产构建通过。
- 任务 pytest：4/4 通过。
- UAT：120 个组合唯一完整；正文首屏可见、侧栏与正文并排、折叠后正文增宽、保存操作均为 120/120 通过。
- 弹窗越界：32 条，均标为 P2 易用性问题；保存按钮可通过外层滚动后操作，32/32 成功。1093×544 专项 10/10 成功。
- 检查矩阵列出 32 条问题与截图链接；截图包完整包含 182 张 PNG。

## 交付文件

- `README.md`
- `deliverables/S4-UAT-009-多分辨率检查矩阵.xlsx`
- `deliverables/S4-UAT-009-问题截图包.zip`
- `evidence/uat-results.json`
- `evidence/modal-scroll-check.json`
- `evidence/build-output.txt`
- `evidence/pytest-output.txt`
