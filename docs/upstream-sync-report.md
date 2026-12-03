# Genome Radar 上游流水线同步与兼容报告 (`docs/upstream-sync-report.md`)

> 所有测试结果严格使用 `PASS`、`FAIL`、`SKIPPED`。

## 1. 上游仓库访问状态
- `genome-radar-pipeline` 克隆测试：**SKIPPED**（沙盒无 GitHub 认证凭据，`could not read Username for 'https://github.com'`，未绕过权限限制）。
- 本仓库（`genome-radar-site`）已完成文件归属规范（`docs/pipeline-file-ownership.md`）、70 条警告审计（`docs/data-quality-audit.md`）及离线模拟周报更新验证。

## 2. 离线模拟周报更新测试结果
在独立临时目录复制当前站点并执行 `generate_site_stats.py`、`check_data_quality.py` 与 `test_v2_modules.js`：
- `generate_site_stats.py`：**PASS**
- `check_data_quality.py`：**PASS**（`0 Errors, 70 Warnings`）
- `test_v2_modules.js`：**PASS**
- 受保护 V2.0 核心文件（`index.html`、`dashboard.js`、`recommendation-engine.js`、`search-parser.js`、`citation-export.js`、`evidence-store.js`、`design-tokens.css`）SHA256 哈希校验：**PASS**（全部未受影响）。

## 3. 剩余发布阻断项与推荐双仓库发布顺序
1. **阻断项 1**：人工浏览器验收（`docs/manual-acceptance-checklist.md`）待您在本地普通浏览器执行。
2. **阻断项 2**：上游 `genome-radar-pipeline` 需在有权限的本地环境按 `docs/upstream-pipeline-migration.md` 与 `docs/pipeline-file-ownership.md` 同步允许列表与 `Rubus hirsutus` 规则。
3. **推荐顺序**：先提交并推送 `genome-radar-site` V2.0.0 ➔ 验证 GitHub Pages 部署 ➔ 在本地同步 `genome-radar-pipeline` 写入规则。
