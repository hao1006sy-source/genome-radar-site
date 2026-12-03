const assert = require('assert');
const parser = require('../assets/search-parser.js');
const exporter = require('../assets/citation-export.js');

// 1. 搜索解析器测试
assert.deepStrictEqual(parser.parseQuery(''), { must: [], should: [], mustNot: [], phrases: [] });
const q1 = parser.parseQuery('"Rubus hirsutus" AND T2T NOT animal');
assert.strictEqual(parser.matchText('Development of Rubus hirsutus T2T genome', q1), true);
assert.strictEqual(parser.matchText('Development of Rubus hirsutus T2T animal', q1), false);
const q2 = parser.parseQuery('水稻 OR 玉米');
assert.strictEqual(parser.matchText('水稻基因组研究', q2), true);
assert.strictEqual(parser.matchText('拟南芥研究', q2), false);
// 特殊字符不崩溃
const q3 = parser.parseQuery('DOI:10.1016/j.molp.2026.11.011 [test] (a+b)');
assert.strictEqual(parser.matchText('doi:10.1016/j.molp.2026.11.011 [test] (a+b)', q3), true);

// 2. BibTeX / RIS 导出测试（缺失字段不编造）
const sample = [{ id: '1', title_en: 'Test Paper', journal: 'Molecular Plant', publication_date: '2026-11-29', doi: '10.1016/j.molp.2026.11.011' }];
const bib = exporter.toBibTeX(sample);
assert(bib.includes('@article{10_1016_j_molp_2026_11_011,'));
assert(bib.includes('title = {Test Paper},'));
assert(!bib.includes('author =')); // 缺失作者时不编造

const ris = exporter.toRIS(sample);
assert(ris.includes('TY  - JOUR'));
assert(ris.includes('DO  - 10.1016/j.molp.2026.11.011'));
assert(ris.includes('ER  - '));

console.log('[PASS] All V2.0 module unit tests passed.');
