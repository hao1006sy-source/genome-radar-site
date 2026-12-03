# Genome Radar 文件归属与上游生成规则 (`docs/pipeline-file-ownership.md`)

> 本文件明确 `genome-radar-pipeline`（上游）与 `genome-radar-site`（网站仓库）之间的文件写入边界，防止自动周报生成覆盖 V2.0.0 功能与修复。

## 一、文件五分类归属

1. **上游流水线自动生成的数据（允许上游更新，须先过质量门禁）**：
   - `assets/search-index.json`（增量追加，禁止覆盖已人工核验的 `primary_species` 与 `classification_evidence`）
   - `assets/data/articles-classified.json`
   - `assets/data/supplement-index.json`
   - `assets/data/site-stats.json`（由 `scripts/generate_site_stats.py` 自动计算）
   - `README.md` 中的 `<!-- DYNAMIC_STATS_START -->` ... `<!-- DYNAMIC_STATS_END -->` 区块
2. **上游流水线自动生成的页面（允许新增周报/专刊目录）**：
   - `YYYY-MM-DD/`（常规周报归档目录）
   - `personal-supplement/*/`（个性化专刊目录）
3. **网站项目独立维护的页面（禁止上游整体覆盖）**：
   - `index.html`（V2.0 科研工作台）、`search.html`、`my-radar.html`、`topics.html`、`topic.html`、`library.html`、`deep-read.html`、`deep-library.html`、`deep-report.html`、`about.html`
4. **网站项目独立维护的功能模块与样式（禁止上游修改或删除）**：
   - `assets/dashboard.js`、`assets/recommendation-engine.js`、`assets/search-parser.js`、`assets/citation-export.js`、`assets/evidence-store.js`
   - `assets/ai-settings.js`、`assets/deep-ai.js`、`assets/deep-read.js`、`assets/my-radar.js`、`assets/site-nav.js`、`assets/library.js`、`assets/library-store.js`、`assets/search.js`
   - `assets/design-tokens.css`、`assets/components.css`、`assets/layout.css`、`assets/site-nav.css`
   - `scripts/check_data_quality.py`、`scripts/generate_site_stats.py`、`scripts/test_v2_modules.js`
   - `.github/workflows/static.yml`、`AGENTS.md`、`CHANGELOG.md`
5. **用户本地私有数据（严禁进入任何公开仓库）**：
   - 浏览器 `sessionStorage` / `localStorage` 中的 `DeepSeek API Key`、`GitHub Token`、个人文献库记录、精读笔记、结构化证据与 `IndexedDB` 中的本地 PDF。
