"""校验历史专刊的归档、页面与搜索记录完整性。"""
import json
from pathlib import Path
from urllib.parse import urlsplit


def check_retention(root, search, archive):
    root = Path(root)
    errors = []
    supplements = archive.get('supplements', [])
    by_id = {s['supplement_id']: s for s in supplements}
    articles = search.get('articles', [])
    by_article = {a['id']: a for a in articles}
    registry = json.loads((root / 'assets/data/supplement-retention.json').read_text(encoding='utf-8'))
    if len(by_id) != len(supplements):
        errors.append('专刊编号重复')
    if archive.get('total_supplements') != len(supplements):
        errors.append('专刊总数与归档列表不符')
    indexed_pages = set()
    for expected in registry:
        sid = expected['supplement_id']
        actual = by_id.get(sid)
        if actual is None:
            errors.append(f'历史专刊被遗漏: {sid}')
            continue
        if actual.get('url') != expected['url']:
            errors.append(f'历史专刊地址发生变化: {sid}')
        current = {a['id']: a for a in actual.get('articles', [])}
        for entry in expected['articles']:
            if entry['id'] not in current or current[entry['id']].get('doi') != entry['doi']:
                errors.append(f'历史专刊文献被遗漏或替换: {entry["id"]}')
    for sid, supplement in by_id.items():
        path = urlsplit(supplement.get('url', '')).path
        indexed_pages.add(path)
        if not path or not (root / path).is_file():
            errors.append(f'专刊页面不存在: {sid}')
        entries = supplement.get('articles', [])
        if supplement.get('article_count') != len(entries):
            errors.append(f'专刊文章数量不符: {sid}')
        found = [a for a in articles if a.get('issue') == sid]
        if {a['id'] for a in found} != {a['id'] for a in entries} or len(found) != len(entries):
            errors.append(f'专刊搜索条目缺失或多出: {sid}')
        for entry in entries:
            item = by_article.get(entry['id'])
            if item is None or item.get('doi') != entry.get('doi') or item.get('issue') != sid:
                errors.append(f'专刊搜索记录不匹配: {entry["id"]}')
            elif urlsplit(item.get('article_url', '')).path != path:
                errors.append(f'专刊搜索地址不匹配: {entry["id"]}')
    for page in (root / 'personal-supplement').glob('*/index.html'):
        if page.relative_to(root).as_posix() not in indexed_pages:
            errors.append(f'专刊页面未纳入归档: {page.parent.name}')
    return errors
