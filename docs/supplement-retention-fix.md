# 12 月 6 日专刊归档恢复

基线：`d487a5a`（2026-12-13 发布）。本次未找到匹配的随附补丁，采用用户指定的历史提交 `5627c75` 恢复。

## 数据修复

- `2026-12-06-supp-01` 的阅读页、打印页与历史提交内容一致（工作区CRLF与Git LF换行归一后比较），无需重写页面。
- 恢复专刊归档记录和对应5条搜索记录，保留稳定文章ID、DOI、原文信息与原有链接。
- 原有240条搜索记录逐字段保持原样，12月13日周报与专刊继续保留。
- 从最终索引重算：220条常规周报文献、25条专刊文献、245条总记录、243个不同DOI、11期周报、5期专刊。
- `generate_site_stats.py` 同步生成统计与README动态统计区，数量来自实际数据，显示日期采用北京时间。

## 发布保护

`check_data_quality.py` 调用新增的专刊保留校验。历史清单位于 `assets/data/supplement-retention.json`，记录现有专刊稳定ID、URL、文章ID和DOI；同时扫描实际专刊页面，检查归档、文章数量、搜索条目和链接匹配。

历史清单应随新增正式专刊追加，已有记录继续保留。即使同时遗漏归档和搜索条目，保留清单仍会阻止发布。

现有Pages发布校验已接入该门禁及故障注入测试。新增只读PR校验工作流，PR测试不会部署网站。

## 测试结果

- `python scripts/check_data_quality.py`：退出码0，0错误、77警告。
- 原基线质量脚本和原索引实测同为0错误、77警告；本次没有新增这些警告，未填造缺失日期或改写已有分类。
- `node scripts/test_v2_modules.js`：通过。
- `python -m unittest discover -s scripts -p test_supplement_retention.py -v`：7项通过。覆盖完整数据、缺归档、缺1条搜索记录、缺全部5条、归档与搜索同时丢失；另直接调用发布校验入口，确认缺归档和缺搜索记录时均返回退出码1。
- 恢复记录与历史提交一致，现有记录保留验证通过。

## 上游仍需处理的位置（本次只读检查，未修改私有流水线）

私有仓库 `hao1006sy-source/genome-radar-pipeline` 当前main：

- `data/supplement-index.json` 仅含 `2026-11-26-supp-02`、`2026-11-26-supp-01`、`2026-11-25-supplement`，缺少12月6日及12月13日专刊。
- `radar/search.py:105` 的 `render_search_files` 从该源文件读取专刊再生成整个搜索索引。源归档缺失会使生成索引继续缺少历史专刊。
- `radar/site_publish.py:103` 的 `DYNAMIC_OVERWRITE` 明确允许覆盖 `assets/search-index.json` 和 `assets/data/supplement-index.json`。

建议上游以稳定专刊ID合并已发布归档，再以文章ID合并搜索条目，并在同步前执行等价保留门禁。公开仓库此次门禁会阻止缺失专刊版本通过Pages发布；修复上游前仍需关注自动同步提交失败。

## 审核与发布

本PR只修改公开仓库，在独立分支提交；保持OPEN，等待GitHub审核。自动测试通过与人工审核通过分别记录，测试绿灯不表示已获审核批准。未向main直接推送，未手动触发生产部署。
