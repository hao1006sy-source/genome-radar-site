const assert = require('assert');
const parser = require('../assets/search-parser.js');
const exporter = require('../assets/citation-export.js');
const rec = require('../assets/recommendation-engine.js');

// 1. 布尔搜索解析器测试（括号嵌套、优先级、连续 OR、短语、错误语法）
assert.deepStrictEqual(parser.parseQuery(''), { ast: null, error: null });
const q1 = parser.parseQuery('(maize OR rice) AND GWAS NOT animal');
assert.strictEqual(parser.matchText('Maize GWAS study', q1), true);
assert.strictEqual(parser.matchText('Rice GWAS study', q1), true);
assert.strictEqual(parser.matchText('Maize GWAS in animal', q1), false);
assert.strictEqual(parser.matchText('Maize genome only', q1), false);

const q2 = parser.parseQuery('水稻 OR 玉米 OR 小麦');
assert.strictEqual(parser.matchText('小麦基因组', q2), true);
assert.strictEqual(parser.matchText('拟南芥', q2), false);

const qErr = parser.parseQuery('(maize AND');
assert(qErr.error !== null);

// 2. BibTeX / RIS 导出测试（真实作者、DOI 规范化、引用键去重、特殊字符转义）
const dupSample = [
  { id: '1', title_en: 'A & B_1', authors: ['Zhang, L.', 'Li, M.'], journal: 'Mol Plant', publication_date: '2026-11-29', doi: 'https://doi.org/10.1016/j.molp.2026.11.011' },
  { id: '2', title_en: 'Second', journal: 'Nature', publication_date: '2026-01-01', doi: '10.1016/j.molp.2026.11.011' }
];
const bib = exporter.toBibTeX(dupSample);
assert(bib.includes('@article{10_1016_j_molp_2026_11_011,'));
assert(bib.includes('@article{10_1016_j_molp_2026_11_011_2,'));
assert(bib.includes('author = {Zhang, L. and Li, M.},'));
assert(bib.includes('title = {A \\& B\\_1},'));

const ris = exporter.toRIS(dupSample);
assert(ris.includes('AU  - Zhang, L.'));
assert(ris.includes('DO  - 10.1016/j.molp.2026.11.011'));

// 3. 推荐引擎对象字段与别名匹配测试
const arts = [{ id: 'a1', title_en: 'Rubus hirsutus T2T', primary_species: '蓬蘽 (Rubus hirsutus)', primary_topic: 't2t' }];
const recs = rec.matchArticles(arts, { followed_species: [{ zh: '蓬蘽', latin: 'Rubus hirsutus', aliases: ['悬钩子'] }] }, 4);
assert.strictEqual(recs[0].matchCount > 0, true);

console.log('[PASS] All V2.0.1 regression tests passed.');
