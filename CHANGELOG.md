# Changelog

## [2.1.2] - 2026-12-03

### Changed
- **首页首屏恢复与工作台下移**（`index.html`、`assets/dashboard.js`）：恢复原有最新一期学术周报首屏封面与历史归档展示顺序，将 `#gr-workbench` 个人科研工作台紧凑下移至历史归档之后、页脚之前，并将内部英文专题 ID（如 `assembly-annotation`、`single-cell`、`evolution`）映射为中文学术专题名称。

## [2.1.1] - 2026-12-03

### Removed
- **产品精简：移除多文献对比与科研综述工作台**：删除 `compare.html` 及 `compare-*.js` / `compare.css` / `test_compare_modules.js`，清理全站导航栏「文献对比」及搜索、个人文献库、研究专题、周报与首页的「加入对比」入口。
- **用户数据兼容**：保留用户浏览器中已有的对比项目本地数据，不清除 `localStorage`；`library.js` 导入旧版 JSON 备份时自动兼容并安全忽略 `compareProjects` 字段，确保文献、笔记与证据恢复不受影响。

## [2.1.0] - 2026-12-03

### Added
- **多文献对比与科研综述工作台**（`compare.html`、`assets/compare.css`、`assets/compare.js`）：支持多对比项目持久化、2-10 篇论文 DOI 去重添加、左侧固定指标列与顶部固定论文标题的横向对比矩阵、单元格编辑、证据关联、单位标准化（`Gb`/`kb`/`Mb`）、隐藏空白/仅看差异、撤销与自动保存。
- **七种专业科研对比模板**（`assets/compare-templates.js`）：涵盖基因组组装、泛基因组、GWAS 与群体遗传学、表观基因组学、功能基因组学、单细胞与空间组学及通用文献综述，支持自定义指标。
- **AI 辅助结构化提取与科研导出**（`assets/compare-ai.js`、`assets/compare-export.js`）：支持基于精读证据/笔记/摘要的 DeepSeek 结构化提取（需用户确认）；支持防公式注入 CSV、多 Sheet Excel XML、Markdown 综述矩阵、JSON 项目备份及可打印报告。
- **全站导航与首页入口**（`assets/site-nav.js`、`assets/dashboard.js`）：新增「文献对比」导航入口与「加入对比」快捷按钮。
- **自动化测试与 CI 门禁**（`scripts/test_compare_modules.js`、`.github/workflows/static.yml`）：纳入 V2.1 对比模块单测与语法校验。

## [2.0.2] - 2026-12-03

### Fixed
- **首页统计与任务标题对齐**（`assets/dashboard.js`）：对齐 `library-store.js` 真实状态（`to_read` / `unread` / `read` 与 `deepRead.status === 'reading'`），使用 `articleId` 关联 `search-index.json` 或 `metadata` 获取真实论文标题。
- **书目导出支持外部文献与去重**（`assets/library.js`）：复用 `records` 与 `metadata`，支持外部 DOI 导入文献导出并按记录键去重。
- **精读证据备份与报告集成**（`assets/library.js`、`assets/deep-report.js`）：JSON 备份/恢复支持 `evidences`（向后兼容旧版），精读报告自动渲染结构化证据记录。
- **CI 语法检查扩展**（`.github/workflows/static.yml`）：将全部 V2.0 新增及修复 JS 模块纳入 `node -c` 门禁。

## [2.0.1] - 2026-12-03

### Fixed
- **首页科研工作台数据一致性**（`assets/dashboard.js`）：统一读取 `GenomeLibrary.read().records`（兼容 `unread` / `reading` / `done`）与 `gr_research_profile_draft`，统一精读链接为 `deep-read.html?article=`。
- **推荐引擎对象字段与别名匹配**（`assets/recommendation-engine.js`）：支持物种、基因、方法对象字段（`zh` / `en` / `latin` / `symbol` / `aliases`）解析与去重。
- **布尔检索解析器**（`assets/search-parser.js`）：支持括号嵌套、`NOT > AND > OR` 运算优先级、连续 `OR`、引号短语及错误语法提示。
- **书目导出空库保护与字段完善**（`assets/library.js`、`assets/citation-export.js`）：空文献库时提示无可导出文献（不再自动导出前 20 篇），支持真实作者、DOI 规范化、特殊字符转义及引用键去重。
- **精读证据闭环**（`assets/evidence-store.js`、`deep-read.html`）：新增 `updateEvidence` 状态切换编辑与点击页码跳转 PDF 页面。
- **CI 门禁**：在 `.github/workflows/static.yml` 接入 `node scripts/test_v2_modules.js`。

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
