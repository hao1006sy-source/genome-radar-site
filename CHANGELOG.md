# Changelog

## [2.0.0] - 2026-12-03

### Added
- **个性化科研工作台**（`index.html`、`assets/dashboard.js`）：新增动态科研统计栏、本周重要发现预览与本地科研任务恢复。
- **可解释文献推荐**（`assets/recommendation-engine.js`）：基于科研画像四维度（物种、专题、基因、方法）匹配真实文献并展示推荐依据。
- **布尔检索解析器**（`assets/search-parser.js`）：接入 `search.html` 与 `assets/search.js`，支持 `AND` / `OR` / `NOT`、双引号短语及物种/专题匹配。
- **BibTeX / RIS 书目导出**（`assets/citation-export.js`）：接入 `library.html` 与 `assets/library.js`，严格基于真实书目字段导出。
- **精读证据溯源管理**（`assets/evidence-store.js`）：接入 `deep-read.html`，支持结论、原文引文、PDF 页码、Figure/Table 编号及核验状态增删与持久化。
- **统一数据源与质量门禁**：新增 `scripts/generate_site_stats.py`（生成 `assets/data/site-stats.json`）与 `scripts/check_data_quality.py`，并在 `.github/workflows/static.yml` 增加部署前质量门禁。
- **公共设计系统**：新增 `assets/design-tokens.css`、`assets/components.css`、`assets/layout.css`，并在 `assets/site-nav.css` 统一引入。

### Changed
- **学术数据治理**：修复 2026 年第 48 周《建立悬钩子属木本植物模式系统》（`2026-11-29:43099931`）物种归属为 `蓬蘽 (Rubus hirsutus)`，统一 `README.md` 统计口径（195 条收录 / 193 篇去重）。
- **安全性优化**：`assets/ai-settings.js` 与 `assets/deep-ai.js` 增加 `AbortController` 超时控制；`assets/my-radar.js` 优先使用 `sessionStorage` 存储 GitHub Token 并提供清除接口。
- **性能优化**：删除无用大体积 PNG `assets/weekly-niwa-reference.png`（2.2 MB），将 `search-maize-banner` 与 `niwa-latest-reference` 转为 WebP（体积减少 91.7%），`assets/deep-read.js` 改为动态按需加载 `milkdown.bundle.js`。
