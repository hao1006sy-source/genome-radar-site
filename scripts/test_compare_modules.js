const assert = require('assert');
const tpl = require('../assets/compare-templates.js');
const exp = require('../assets/compare-export.js');
const ai = require('../assets/compare-ai.js');
const store = require('../assets/compare-store.js');

// 1. 七种模板完整性
assert.strictEqual(Object.keys(tpl.TEMPLATES).length, 7);
assert.strictEqual(tpl.toMb('1.5 Gb'), 1536);
assert.strictEqual(tpl.toMb('500 kb'), 0.4883);

// 2. DOI 去重校验
const proj = { id: 'p1', name: '测试项目', templateId: 'genome_assembly', articles: [], customMetrics: [], cells: {} };
const r1 = store.normDoi('https://doi.org/10.1016/J.MOLP.2026.11.011');
assert.strictEqual(r1, '10.1016/j.molp.2026.11.011');

// 3. CSV 防公式注入与 Markdown / Excel XML 导出
assert.strictEqual(exp.escCsv('=SUM(A1:A2)'), "'=SUM(A1:A2)");
proj.articles.push({ id: 'a1', title_zh: '蓬蘽基因组', doi: '10.1016/j.molp.2026.11.011', journal: 'Mol Plant', publication_date: '2026-11-29' });
proj.cells['a1::genome_size'] = { value: '240 Mb', evidenceQuote: '240 Mb assembly', page: 2, verificationStatus: 'verified' };
const csv = exp.toCSV(proj, tpl.TEMPLATES.genome_assembly.metrics);
assert(csv.startsWith('\uFEFF') && csv.includes('240 Mb'));
const md = exp.toMarkdown(proj, tpl.TEMPLATES.genome_assembly.metrics);
assert(md.includes('| 基因组大小 | 240 Mb |'));
const xml = exp.toExcelXML(proj, tpl.TEMPLATES.genome_assembly.metrics);
assert(xml.includes('<Worksheet ss:Name="原始证据">'));

// 4. AI 结构化校验
const valid = ai.validateAIOutput(JSON.stringify({ metrics: { genome_size: { value: '240 Mb', evidenceQuote: '240 Mb', page: 2 } } }), tpl.TEMPLATES.genome_assembly.metrics);
assert.strictEqual(valid.genome_size.verificationStatus, 'pending');

console.log('[PASS] All V2.1 compare module tests passed.');
