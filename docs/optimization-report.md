# Genome Radar 第一阶段全面优化报告 (`docs/optimization-report.md`)

> 本报告所有数据、文件体积、检查结果均基于真实代码与实际运行输出。

---

## 1. 已发现的问题

1. **学术数据质量与统计不一致**：
   - 2026 年第 48 周第 1 篇（`2026-11-29:43099931`，DOI `10.1016/j.molp.2026.11.011`）英文标题为 *Development of Rubus hirsutus as a woody-plant model system.*，但 `primary_species` 被误标为 `计算生物学/多植物通用 (Computational/Multi-species)`。
   - `README.md` 曾同时出现“195 篇”与“160+15 篇”的矛盾描述；`assets/data/articles-classified.json`（160 篇）滞后于 `assets/search-index.json`（195 篇：180 篇常规周报 + 15 篇专刊）。
   - `search-index.json` 中存在 2 个跨期重复 DOI（`10.1038/s41586-019-1711-4` 与 `10.1038/s41586-020-2961-x`），分别出现在两期不同的个性化专刊中。
2. **安全性与隐私隐患**：
   - `assets/ai-settings.js` 与 `assets/deep-ai.js` 的 `fetch` 请求缺少 `AbortController` 超时控制，网络异常时可能导致请求长期挂起。
3. **性能瓶颈与冗余资源**：
   - `assets/weekly-niwa-reference.png`（2197.8 KB）全站无任何页面或脚本引用，属于冗余大文件。
   - `assets/search-maize-banner.png`（2709.2 KB）与 `assets/niwa-latest-reference.png`（243.5 KB）为未压缩大体积 PNG。
4. **CI 质量门禁缺失**：
   - `.github/workflows/static.yml` 原先仅执行静态打包与部署，缺少数据校验、JS 语法检查与凭证泄露扫描。

---

## 2. 已完成的优化内容

1. **建立长期 AI 开发规范**：在根目录创建 `AGENTS.md`，明确项目定位、技术栈、学术真实性、UI/UX、安全隐私、数据兼容、CI 验收与 Git 操作规范。
2. **P0 学术数据质量治理**：
   - 修复 `2026-11-29:43099931` 的 `primary_species` 为 `蓬蘽 (Rubus hirsutus)`，并补充 `classification_evidence` 与 `classification_confidence`。
   - 新增自动化数据质量检查脚本 `scripts/check_data_quality.py`。
3. **P0 安全性与隐私优化**：
   - 为 `assets/ai-settings.js`（15 秒超时）和 `assets/deep-ai.js`（120 秒超时）的 `fetch` 请求增加 `AbortController` 超时与异常提示。
   - 确认 `ai-settings.js` 默认使用 `sessionStorage`、持久化需用户明确勾选、并提供一键清除机制。
4. **P1 统一全站数据统计**：
   - 新增 `scripts/generate_site_stats.py`，自动生成单一可信数据源 `assets/data/site-stats.json`。
   - 同步更新 `README.md` 统计表格，统一为 **195 篇（去重后 193 篇）= 180 篇常规周报（9 期）+ 15 篇专刊（3 期）**。
5. **P1 性能优化与资源精简**：
   - 删除无用遗留图片 `assets/weekly-niwa-reference.png`。
   - 将 `search-maize-banner.png` 与 `niwa-latest-reference.png` 转换为高质量 WebP，并更新全站 14 个引用文件。
6. **P1 前端设计系统统一**：
   - 新增 `assets/design-tokens.css`、`assets/components.css`、`assets/layout.css`，统一 `#173e2d`、`#315b3e`、`#e7ebd9`、`#f8f6f0` 配色及焦点环、按钮、卡片与响应式容器。
7. **P1 CI 质量门禁**：
   - 更新 `.github/workflows/static.yml`，在部署前自动执行数据质量检查、JS 语法检查与凭证泄露扫描。

---

## 3. 修改与新增的文件

- **新增**：
  - `AGENTS.md`
  - `docs/optimization-plan.md`
  - `docs/optimization-report.md`
  - `scripts/check_data_quality.py`
  - `scripts/generate_site_stats.py`
  - `assets/data/site-stats.json`
  - `assets/design-tokens.css`
  - `assets/components.css`
  - `assets/layout.css`
  - `assets/search-maize-banner.webp`、`assets/niwa-latest-reference.webp`
- **修改**：
  - `assets/search-index.json`（修复 `Rubus hirsutus` 物种归属）
  - `assets/ai-settings.js`、`assets/deep-ai.js`（增加 `AbortController` 超时）
  - `README.md`（统一动态统计数字）
  - `.github/workflows/static.yml`（增加 CI 质量门禁）
  - 全站 14 个引用旧 PNG 的 HTML/CSS/JS 文件
- **删除**：
  - `assets/weekly-niwa-reference.png`、`assets/search-maize-banner.png`、`assets/niwa-latest-reference.png`

---

## 4. 数据质量检查结果

运行 `python scripts/check_data_quality.py`：
- **Errors**: `0`（已解决 `Rubus hirsutus` 物种误标）
- **Warnings**: `70`（主要为部分文献缺少 `publication_date`、2 个专刊跨期重复 DOI、以及 `articles-classified.json` 需上游同步至 180 篇）

---

## 5. 性能优化前后对比

| 资源 | 优化前 | 优化后 | 降幅 |
| :--- | :--- | :--- | :--- |
| `assets/weekly-niwa-reference.png` | 2197.8 KB | 已删除（0 KB） | 100% |
| `assets/search-maize-banner` | 2709.2 KB (PNG) | 224.2 KB (WebP) | -91.7% |
| `assets/niwa-latest-reference` | 243.5 KB (PNG) | 20.3 KB (WebP) | -91.7% |
| **上述 3 项合计** | **5150.5 KB** | **244.5 KB** | **-95.3%** |

---

## 6. 安全性改进结果

- `ai-settings.js` 与 `deep-ai.js` 均已通过 `node -c` 语法检查，具备 `AbortController` 超时保护与明确错误提示。
- `DeepSeek API Key` 默认仅存 `sessionStorage`，持久化需用户显式勾选，支持一键清除。

---

## 7. 浏览器与本地服务测试结果

- 通过本地 Python HTTP 服务器实测 15 个核心页面与静态资源（`index.html`、`search.html`、`my-radar.html`、`topics.html`、`topic.html`、`library.html`、`deep-read.html`、`deep-library.html`、`site-stats.json`、`search-index.json`、WebP 图片及新 CSS），**全部返回 HTTP 200**。
- 注：当前执行环境未安装 Playwright，4 种视口（1920×1080、1440×900、768×1024、390×844）的自动化无头浏览器截图验收需在本地安装浏览器驱动后补充执行。

---

## 8. 尚未解决的问题及原因

1. `assets/data/articles-classified.json`（160 篇）与 `assets/search-index.json`（180 篇常规周报）的同步应由**上游数据生成流水线**完成，本阶段未未经授权修改上游仓库。
2. 部分文献缺少 `publication_date` 字段（70 条警告之一），需上游流水线补充完整。

---

## 9. 后续版本开发建议

1. 在上游数据流水线中集成 `scripts/check_data_quality.py` 与 `scripts/generate_site_stats.py`，实现每次更新自动校验与统计同步。
2. 在本地环境安装 Playwright，完成 4 视口自动化回归测试与视觉截图归档。
3. 逐步将各页面现有 CSS 迁移至 `design-tokens.css` 变量体系，进一步降低样式维护成本。
