#!/usr/bin/env python3
"""
从真实数据源自动计算并生成 assets/data/site-stats.json
"""

import datetime
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEARCH_INDEX_PATH = os.path.join(ROOT, "assets", "search-index.json")
SUPPLEMENT_INDEX_PATH = os.path.join(ROOT, "assets", "data", "supplement-index.json")
TAXONOMY_PATH = os.path.join(ROOT, "assets", "data", "topics-taxonomy.json")
OUTPUT_PATH = os.path.join(ROOT, "assets", "data", "site-stats.json")


def main():
    with open(SEARCH_INDEX_PATH, "r", encoding="utf-8") as f:
        si = json.load(f)
    with open(SUPPLEMENT_INDEX_PATH, "r", encoding="utf-8") as f:
        sup = json.load(f)
    with open(TAXONOMY_PATH, "r", encoding="utf-8") as f:
        tax = json.load(f)

    articles = si.get("articles", [])
    issues = si.get("issues", [])

    regular_articles = [a for a in articles if not str(a.get("issue", "")).endswith("supplement") and "supp" not in str(a.get("issue", ""))]
    supplement_articles = [a for a in articles if a not in regular_articles]

    unique_dois = set()
    no_doi_count = 0
    journals = set()
    species = set()

    for a in articles:
        doi = (a.get("doi") or "").strip().lower()
        if doi:
            unique_dois.add(doi)
        else:
            no_doi_count += 1
        j = (a.get("journal") or "").strip()
        if j:
            journals.add(j)
        sp = (a.get("primary_species") or "").strip()
        if sp and "计算生物学" not in sp:
            species.add(sp)

    topics = tax.get("topics", [])
    primary_topic_count = len(topics)
    secondary_topic_count = sum(len(t.get("subtopics", [])) for t in topics)

    issue_dates = sorted([i.get("issue", "") for i in issues if i.get("issue")])
    latest_issue_date = issue_dates[-1] if issue_dates else ""

    stats = {
        "regular_issue_count": len(issues) if issues else si.get("issue_count", 0),
        "regular_article_count": len(regular_articles),
        "supplement_issue_count": len(sup.get("supplements", [])),
        "supplement_article_count": len(supplement_articles),
        "total_article_records": len(articles),
        "deduplicated_article_count": len(unique_dois) + no_doi_count,
        "unique_doi_count": len(unique_dois),
        "primary_topic_count": primary_topic_count,
        "secondary_topic_count": secondary_topic_count,
        "journal_count": len(journals),
        "species_count": len(species),
        "latest_issue_date": latest_issue_date,
        "updated_at": datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).date().isoformat(),
    }

    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(stats, f, ensure_ascii=False, indent=2)

    # README 的动态统计区复用同一份真实统计。
    readme_path = os.path.join(ROOT, "README.md")
    with open(readme_path, encoding="utf-8") as f:
        readme = f.read()
    begin = readme.index("<!-- DYNAMIC_STATS_START -->")
    end = readme.index("<!-- DYNAMIC_STATS_END -->")
    block = readme[begin:end]
    block = re.sub(r"最后更新：`[^`]+`", f"最后更新：`{stats['updated_at']}`", block)
    for label, value, unit in [("文献总数", len(articles), "篇"), ("周报期数", stats['regular_issue_count'], "期"), ("历史专刊", stats['supplement_issue_count'], "期")]:
        block = re.sub(label + r"-\d+" + unit, f"{label}-{value}{unit}", block)
    block = re.sub(r"研究专题-\d+大类%20%2F%20\d+细分", f"研究专题-{primary_topic_count}大类%20%2F%20{secondary_topic_count}细分", block)
    rows = {
        "全站收录学术文献": f"**{len(articles)} 条记录** | {len(regular_articles)} 篇常规周报文献 + {len(supplement_articles)} 篇专刊文献；{len(unique_dois)} 个不同 DOI",
        "常规周报期数": f"**{stats['regular_issue_count']} 期** | 最新期次 `{latest_issue_date}`",
        "多级学术分类体系": f"**{primary_topic_count} 大一级 / {secondary_topic_count} 个二级** | 依据 topics-taxonomy.json 自动计算",
        "个人科研专刊记录": f"**{stats['supplement_issue_count']} 期** | 依据 supplement-index.json 的实际归档列表计算",
        "学术文献检索接口": f"**PubMed + Europe PMC** | 最终搜索索引包含 {len(unique_dois)} 个不同 DOI",
    }
    for label, value in rows.items():
        block = re.sub(r"\| \*\*" + label + r"\*\* \|[^\n]+", f"| **{label}** | {value} |", block)
    with open(readme_path, "w", encoding="utf-8") as f:
        f.write(readme[:begin] + block + readme[end:])

    print("[OK] 生成 assets/data/site-stats.json:")
    print(json.dumps(stats, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
