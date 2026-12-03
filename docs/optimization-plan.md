# Genome Radar 第一阶段优化计划 (`docs/optimization-plan.md`)

## 一、项目全面审查发现

1. **学术数据质量与统计不一致**：
   - `assets/search-index.json` 收录 **195** 篇文献，而 `assets/data/articles-classified.json` 仅包含 **160** 篇，存在 35 篇差异（需核查专刊文献与最新周报是否同步）。
   - `README.md` 同时出现“195 篇”与“160+15 篇”的矛盾描述，且缺乏全站统一的单一可信数据源（`assets/data/site-stats.json`）。
   - 部分文献缺少结构化物种与分类证据字段（`primary_species`、`comparison_species`、`validation_species`、`research_objects`、`primary_topic`、`secondary_topics`、`classification_evidence`、`classification_confidence`），存在主要研究物种被误归类为“计算生物学/多植物通用”的风险。
2. **安全性与隐私风险**：
   - `ai-settings.js`、`my-radar.js`、`deep-ai.js`、`library-store.js` 中需要核查 API Key / GitHub Token 的存储生命周期（默认应为会话级 `sessionStorage`，持久化需明确授权与一键清除）。
   - 动态 `innerHTML` 渲染、URL 参数解析、JSON 导入与 AI 返回结果需加强 XSS 防护与校验。
   - 网络请求需统一增加超时控制（`AbortController`）与异常降级。
3. **性能瓶颈**：
   - `assets/milkdown.bundle.js`（2730.2 KB）与 `assets/milkdown.bundle.css`（1477.8 KB）体积过大，需确认是否按需加载。
   - `assets/search-maize-banner.png`（2709.2 KB）、`assets/weekly-niwa-reference.png`（2197.8 KB）为大体积 PNG，需核验引用关系，转换为 WebP 或清理未引用资源。
   - `assets/search-index.json`（823.5 KB）需优化缓存与防抖搜索。
4. **导航、搜索与设计系统**：
   - 需统一首页周报筛选与全站论文级搜索的交互边界，完善 URL 参数持久化、关键词高亮与无结果状态。
   - 需沉淀 `assets/design-tokens.css`、`assets/components.css`、`assets/layout.css` 统一设计规范。
5. **CI/CD 质量门禁**：
   - `.github/workflows/static.yml` 目前直接打包部署，缺少数据校验、链接检查、语法检查与凭证泄露检查。

---

## 二、修改计划与优先级

| 优先级 | 模块 | 核心任务 | 验收标准 |
| :--- | :--- | :--- | :--- |
| **P0** | 学术数据质量治理 | 核验 2026 年第 48 周《建立悬钩子属木本植物模式系统》等文献物种；补充结构化分类字段；编写 `scripts/check_data_quality.py` | 零重复 DOI、零字段缺失、证据不足条目进入待审核清单 |
| **P0** | 安全性与隐私优化 | `ai-settings.js` 默认 `sessionStorage`；增加清除机制；加固 `innerHTML` 与 `fetch` 超时；确保备份不含凭证 | 无凭证泄露、无 XSS 风险、请求可超时取消 |
| **P1** | 统一全站数据统计 | 自动生成 `assets/data/site-stats.json` 并同步 `README.md` 与页面统计逻辑 | 全站与 README 统计数字完全一致 |
| **P1** | 性能优化与资源精简 | 核验并转换/清理大体积 PNG；Milkdown 按需加载；搜索防抖与缓存 | 页面体积与请求数显著下降 |
| **P1** | 搜索导航与设计系统 | 统一搜索参数、高亮、排序；建立 `design-tokens.css` / `components.css` / `layout.css` | 4 种视口无溢出、无报错 |
| **P1** | CI 门禁与浏览器验收 | 更新 `.github/workflows/static.yml` 增加质量检查；4 视口浏览器实测与截图 | 质量门禁通过、浏览器零控制台错误 |
