#!/usr/bin/env python3
"""
Genome Radar 学术数据质量自动化检查脚本
检查项：
1. JSON 可解析性与基础结构
2. 必填字段缺失检查
3. DOI 去重检查（区分常规周报与专刊跨期重复）
4. 主要研究物种（primary_species）异常检查
5. 日期格式检查
6. 内部链接（article_url）文件存在性检查
7. search-index.json 与 articles-classified.json 一致性检查
"""

import json
import os
import re
import sys
from collections import Counter
from check_supplement_retention import check_retention

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEARCH_INDEX_PATH = os.path.join(ROOT, "assets", "search-index.json")
CLASSIFIED_PATH = os.path.join(ROOT, "assets", "data", "articles-classified.json")

REQUIRED_FIELDS = ["id", "title_zh", "title_en", "journal", "publication_date", "doi"]
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")

# 常见植物拉丁属名，用于检测“计算生物学/多植物通用”误标
PLANT_GENUS_HINTS = [
    "Rubus", "Oryza", "Zea", "Triticum", "Arabidopsis", "Glycine",
    "Solanum", "Gossypium", "Brassica", "Populus", "Hordeum", "Sorghum",
    "Medicago", "Malus", "Vitis", "Nicotiana", "Setaria", "Brachypodium"
]


def main():
    errors = []
    warnings = []

    if not os.path.exists(SEARCH_INDEX_PATH):
        print(f"[FATAL] 找不到 {SEARCH_INDEX_PATH}")
        return 1

    with open(SEARCH_INDEX_PATH, "r", encoding="utf-8") as f:
        si = json.load(f)

    articles = si.get("articles", [])
    with open(os.path.join(ROOT, 'assets/data/supplement-index.json'), encoding='utf-8') as f:
        archive = json.load(f)
        errors.extend(check_retention(ROOT, si, archive))
    print(f"[INFO] search-index.json 共收录 {len(articles)} 篇文献")

    taxonomy = json.loads(open(os.path.join(ROOT, "assets/data/topics-taxonomy.json"), encoding="utf8").read())
    topics = {t["id"]: {s["id"] for s in t["subtopics"]} for t in taxonomy["topics"]}
    by_id = {x["id"]: x for x in articles}
    for item in articles:
        topic = item.get("primary_topic")
        if item.get("review_status") not in ("auto", "verified", "pending"):
            errors.append(f"缺少复核状态：{item['id']}")
        if item.get("review_status") == "pending":
            if (topic or item.get("primary_species") or item.get("subtopics") or item.get("secondary_topics")
                    or item.get("research_direction") or not item.get("review_reasons")):
                errors.append(f"待复核记录含正式分类或缺少原因：{item['id']}")
            continue
        if topic not in topics or not item.get("primary_species") or not item.get("classification_evidence"):
            errors.append(f"分类信息缺失：{item['id']}")
        elif set(item.get("subtopics", [])) - topics[topic] or set(item.get("secondary_topics", [])) - topics.keys():
            errors.append(f"专题层级不匹配：{item['id']}")
    for supplement in archive["supplements"]:
        for item in supplement["articles"]:
            row = by_id.get(item["id"], {})
            if any(item.get(k) != row.get(k) for k in ("primary_topic", "primary_species", "secondary_topics", "subtopics", "review_status", "review_reasons")):
                errors.append(f"专刊分类不一致：{item['id']}")
    # 1. 必填字段与日期检查
    for idx, art in enumerate(articles):
        aid = art.get("id", f"index-{idx}")
        for field in REQUIRED_FIELDS:
            val = art.get(field)
            if not val or (isinstance(val, str) and not val.strip()):
                warnings.append(f"文献 {aid} 缺少字段: {field}")

        pub_date = art.get("publication_date", "")
        if pub_date and not DATE_RE.match(str(pub_date).strip()):
            # 允许 YYYY-MM 或 YYYY 格式作为警告
            if not re.match(r"^\d{4}(-\d{2})?$", str(pub_date).strip()):
                errors.append(f"文献 {aid} 日期格式异常: {pub_date}")

        # 2. 物种误标检查
        ps = art.get("primary_species") or ""
        title_en = art.get("title_en") or ""
        if "计算生物学/多植物通用" in ps:
            for genus in PLANT_GENUS_HINTS:
                if re.search(rf"\b{genus}\b", title_en):
                    errors.append(
                        f"物种疑似误标: {aid} 英文标题含 '{genus}' 但 primary_species='{ps}'"
                    )
                    break

        # 3. 内部链接检查
        url = art.get("article_url") or ""
        if url and not url.startswith("http"):
            clean_path = url.split("#")[0].split("?")[0].lstrip("/")
            target = os.path.join(ROOT, clean_path)
            if not os.path.exists(target):
                errors.append(f"内部链接失效: {aid} -> {url}")

    # 4. DOI 去重检查
    doi_map = {}
    for art in articles:
        doi = (art.get("doi") or "").strip().lower()
        if not doi:
            continue
        doi_map.setdefault(doi, []).append(art.get("id"))

    # 两组已通过 PubMed 核实的跨期归档，核对完整记录集合和 PMID。
    verified_archives = {
        "10.1038/s41586-019-1711-4": "31634902",
        "10.1038/s41586-020-2961-x": "33239791",
    }
    for doi, ids in doi_map.items():
        if len(ids) > 1:
            pmid = verified_archives.get(doi)
            if pmid and set(ids) == {f"2026-11-25-supp:{pmid}", f"2026-11-26-supp-01:{pmid}"}:
                entries = [a for a in articles if a["id"] in ids]
                if len(entries) == 2 and all(str(a.get("pmid")) == pmid for a in entries):
                    print(f"[INFO] 已核实跨期专刊归档：{doi}，PMID {pmid}")
                    continue
            warnings.append(f"重复 DOI {doi} 出现在: {', '.join(ids)}")

    # 5. 与 articles-classified.json 对比
    if os.path.exists(CLASSIFIED_PATH):
        with open(CLASSIFIED_PATH, "r", encoding="utf-8") as f:
            ac = json.load(f)
        print(f"[INFO] articles-classified.json 共收录 {len(ac)} 篇文献")
        if ac != articles:
            errors.append("分类文件与搜索索引不一致")
    with open(os.path.join(ROOT, "assets/data/site-stats.json"), encoding="utf-8") as f:
        stats = json.load(f)
    regular = [a for a in articles if DATE_RE.fullmatch(a.get("issue", ""))]
    issues = {a["issue"] for a in regular}
    expected = {
        "regular_issue_count": len(issues),
        "regular_article_count": len(regular),
        "supplement_issue_count": len(archive["supplements"]),
        "supplement_article_count": len(articles) - len(regular),
        "total_article_records": len(articles),
        "latest_issue_date": max(issues, default=""),
        "unique_doi_count": len({a["doi"].strip().lower() for a in articles if a.get("doi")}),
    }
    for key, value in expected.items():
        if stats.get(key) != value:
            errors.append(f"全站统计失配：{key} 应为 {value}")
    for article in regular:
        if article["issue"] == expected["latest_issue_date"] and not article.get("publication_date"):
            errors.append(f"本期缺少发表日期：{article['id']}")
        if "计算生物学" in str(article.get("primary_species")) and re.search(
                r"甘蔗|香蕉|地钱|灰藻|水玉簪|狗尾草", article.get("title_zh", "")):
            errors.append(f"主要物种误标：{article['id']}")
    print(f"\n[SUMMARY] 错误(Errors): {len(errors)} | 警告(Warnings): {len(warnings)}")
    for e in errors[:20]:
        print(f"  [ERROR] {e}")
    for w in warnings[:20]:
        print(f"  [WARN]  {w}")

    if errors:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
