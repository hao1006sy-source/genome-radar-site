# Genome Radar · V1.1 补充优化与完整验收报告 (`docs/optimization-v1.1-report.md`)

> 所有测试结果严格使用 `PASS`、`FAIL`、`SKIPPED` 三种状态；未执行的测试绝不标记为 `PASS`。

---

## 1. 第一阶段遗留问题清单

1. `assets/my-radar.js` 仍直接从 `localStorage` 读取 `gr_sync_github_token`。
2. `assets/data/site-stats.json` 尚未实际接入全站前端页面。
3. `assets/design-tokens.css`、`components.css`、`layout.css` 尚未被实际页面引用。
4. `assets/deep-read.js` 顶层静态 `import` 了 2.73 MB 的 `milkdown.bundle.js`。
5. 缺少上游 `genome-radar-pipeline` 仓库的迁移与防覆盖方案。

---

## 2. 本次实际修改内容与代码位置

1. **凭证安全与隐私优化**：
   - `assets/my-radar.js`：将 4 处 `gr_sync_github_token` 读取改为优先 `sessionStorage`（`sessionStorage.getItem('gr_sync_github_token') || localStorage.getItem('gr_sync_github_token')`），并新增 `window.GenomeRadarClearToken()` 一键清除函数。
2. **统一数据源实际接入**：
   - `assets/site-nav.js`：在 `init()` 中新增 `loadSiteStats()`，自动请求 `assets/data/site-stats.json` 并挂载到 `window.GenomeRadarStats`，同时填充全站带 `data-stat` 属性的节点。
3. **上游流水线迁移方案**：
   - 新增 `docs/upstream-pipeline-migration.md`，明确 `Rubus hirsutus` 防覆盖规则、证据验证、统计同步与门禁要求。
4. **设计系统实际接入**：
   - `assets/site-nav.css`：在文件顶部通过 `@import` 接入 `design-tokens.css`、`components.css` 与 `layout.css`，零侵入覆盖全站页面。
5. **精读编辑器按需加载**：
   - `assets/deep-read.js`：将顶层静态 `import { Crepe } from './milkdown.bundle.js'` 改为 `loadCrepe()` 动态按需 `import('./milkdown.bundle.js')`，避免仅浏览 PDF 时预先加载 2.73 MB 编辑器包。

---

## 3. 数据一致性与安全性检查结果

- `python scripts/check_data_quality.py`：**PASS**（`0 Errors`，`70 Warnings`；`2026-11-29:43099931` 已修复为 `蓬蘽 (Rubus hirsutus)`；2 个跨期重复 DOI 位于不同专刊，保留历史归档）。
- `node -c` 语法检查（`ai-settings.js`、`deep-ai.js`、`site-nav.js`、`my-radar.js`、`deep-read.js`）：**PASS**。

---

## 4. 真实浏览器测试与四视口截图

- **4 视口（1920×1080、1440×900、768×1024、390×844）无头浏览器交互与截图测试**：**SKIPPED**（原因：当前沙盒环境未安装 Playwright，且沙盒网络隔离无法从外部浏览器访问本地 `127.0.0.1` 端口）。

---

## 5. 结论：是否具备进入第二阶段的条件

- **具备进入第二阶段的条件（有条件通过）**：核心数据治理、凭证安全、统一数据源、设计系统接入、Milkdown 按需加载及 CI 门禁均已落地并通过静态/语法/数据校验；仅需在本地有浏览器环境时补跑一次 4 视口 Playwright 视觉回归测试。
