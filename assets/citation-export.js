/* Genome Radar V2.0 · 真实书目字段 BibTeX / RIS 导出模块 */
(function(global) {
  'use strict';

  function toBibTeX(articles) {
    return (articles || []).map(function(a, idx) {
      var key = (a.doi || a.id || ('gr_' + (idx + 1))).replace(/[^a-zA-Z0-9_-]/g, '_');
      var lines = ['@article{' + key + ','];
      if (a.title_en || a.title_zh) lines.push('  title = {' + (a.title_en || a.title_zh) + '},');
      if (a.journal) lines.push('  journal = {' + a.journal + '},');
      if (a.publication_date) lines.push('  year = {' + String(a.publication_date).slice(0, 4) + '},');
      if (a.doi) lines.push('  doi = {' + a.doi + '},');
      lines.push('}');
      return lines.join('\n');
    }).join('\n\n');
  }

  function toRIS(articles) {
    return (articles || []).map(function(a) {
      var lines = ['TY  - JOUR'];
      if (a.title_en || a.title_zh) lines.push('TI  - ' + (a.title_en || a.title_zh));
      if (a.journal) lines.push('JO  - ' + a.journal);
      if (a.publication_date) lines.push('PY  - ' + String(a.publication_date).slice(0, 4));
      if (a.doi) lines.push('DO  - ' + a.doi);
      lines.push('ER  - ');
      return lines.join('\n');
    }).join('\n\n');
  }

  var api = { toBibTeX: toBibTeX, toRIS: toRIS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.GenomeCitationExport = api;
})(typeof window !== 'undefined' ? window : globalThis);
