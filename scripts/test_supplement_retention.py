"""用独立内存副本模拟发布覆盖，不修改正式数据。"""
import contextlib
import io
import json
import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path
from check_supplement_retention import check_retention
import check_data_quality as quality

ROOT = Path(__file__).resolve().parents[1]


class RetentionTests(unittest.TestCase):
    def setUp(self):
        self.search = json.loads((ROOT / 'assets/search-index.json').read_text(encoding='utf-8'))
        self.archive = json.loads((ROOT / 'assets/data/supplement-index.json').read_text(encoding='utf-8'))
        self.sid = '2026-12-06-supp-01'

    def test_complete_archive(self):
        self.assertEqual(check_retention(ROOT, self.search, self.archive), [])

    def test_missing_old_supplement_fails(self):
        self.archive['supplements'] = [s for s in self.archive['supplements'] if s['supplement_id'] != self.sid]
        self.archive['total_supplements'] = len(self.archive['supplements'])
        self.assertTrue(any(self.sid in e for e in check_retention(ROOT, self.search, self.archive)))

    def test_missing_one_search_entry_fails(self):
        entry = next(a for a in self.search['articles'] if a.get('issue') == self.sid)
        self.search['articles'].remove(entry)
        self.assertTrue(any(self.sid in e for e in check_retention(ROOT, self.search, self.archive)))

    def test_missing_all_old_search_entries_fails(self):
        self.search['articles'] = [a for a in self.search['articles'] if a.get('issue') != self.sid]
        self.assertTrue(any(self.sid in e for e in check_retention(ROOT, self.search, self.archive)))

    def test_joint_loss_still_fails(self):
        self.search['articles'] = [a for a in self.search['articles'] if a.get('issue') != self.sid]
        self.archive['supplements'] = [s for s in self.archive['supplements'] if s['supplement_id'] != self.sid]
        self.assertTrue(check_retention(ROOT, self.search, self.archive))

    def test_release_gate_fails_for_missing_search_record(self):
        entry = next(a for a in self.search['articles'] if a.get('issue') == self.sid)
        self.search['articles'].remove(entry)
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / 'search.json'
            path.write_text(json.dumps(self.search), encoding='utf-8')
            with patch.object(quality, 'SEARCH_INDEX_PATH', str(path)), contextlib.redirect_stdout(io.StringIO()):
                self.assertEqual(quality.main(), 1)

    def test_release_gate_fails_for_missing_archive(self):
        self.archive['supplements'] = [s for s in self.archive['supplements'] if s['supplement_id'] != self.sid]
        self.archive['total_supplements'] = len(self.archive['supplements'])
        original_open = open

        def simulated_open(path, *args, **kwargs):
            if Path(path) == ROOT / 'assets/data/supplement-index.json':
                return io.StringIO(json.dumps(self.archive))
            return original_open(path, *args, **kwargs)

        with patch('builtins.open', side_effect=simulated_open), contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual(quality.main(), 1)


if __name__ == '__main__':
    unittest.main()
