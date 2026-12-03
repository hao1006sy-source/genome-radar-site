# 上游 `genome-radar-pipeline` 仓库迁移与修改方案

> 说明：本方案仅用于指导上游 `genome-radar-pipeline` 仓库的同步改造，避免其下次自动生成时覆盖本仓库（`genome-radar-site`）的修复成果。本阶段未直接修改任何外部仓库。

## 1. 物种识别与分类规则（防覆盖 `Rubus hirsutus`）

- **禁止默认回退为泛化标签**：当论文英文标题或摘要中明确出现特定植物拉丁学名（如 `Rubus hirsutus`、`Oryza sativa`、`Zea mays` 等）时，禁止将其 `primary_species` 归类为 `计算生物学/多植物通用 (Computational/Multi-species)`。
- **结构化字段输出**：上游生成 `search-index.json` 与 `articles-classified.json` 时，必须同时输出 `primary_species`、`comparison_species`、`validation_species`、`research_objects`、`primary_topic`、`secondary_topics`、`classification_evidence`、`classification_confidence`。

## 2. 分类证据验证与待审核队列

- 所有由大模型生成的分类结果必须附带 `classification_evidence`（引用原文标题或摘要片段）。
- 置信度低于阈值或缺少可核验证据的条目，自动写入 `review_status: "pending"`，不得直接作为高置信度结果发布。

## 3. 统一统计与数据同步

- 上游流水线在更新周报或专刊后，必须同步更新 `assets/data/articles-classified.json`（当前滞后于 `search-index.json`，缺少最新一期 20 篇），并自动运行：
  1. `python scripts/generate_site_stats.py`（生成 `assets/data/site-stats.json`）
  2. `python scripts/check_data_quality.py`（执行质量门禁）
- `README.md` 中的动态统计区块应由 `site-stats.json` 自动渲染或同步，消除手工硬编码。

## 4. 发布前质量门禁

- 建议上游仓库在提交或推送到 `genome-radar-site` 前，强制执行 `check_data_quality.py`，若 `Errors > 0` 则阻断自动 PR/推送。
