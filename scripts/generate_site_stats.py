#!/usr/bin/env python3
"""
从真实数据源自动计算并生成 assets/data/site-stats.json
"""

import datetime
import json
import os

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
        "supplement_issue_count": sup.get("total_supplements", len(sup.get("supplements", []))),
        "supplement_article_count": len(supplement_articles),
        "total_article_records": len(articles),
        "deduplicated_article_count": len(unique_dois) + no_doi_count,
        "primary_topic_count": primary_topic_count,
        "secondary_topic_count": secondary_topic_count,
        "journal_count": len(journals),
        "species_count": len(species),
        "latest_issue_date": latest_issue_date,
        "updated_at": datetime.date.today().isoformat(),
    }

    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(stats, f, ensure_ascii=False, indent=2)

    print("[OK] 生成 assets/data/site-stats.json:")
    print(json.dumps(stats, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
