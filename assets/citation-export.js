/* Genome Radar V2.0.1 · 真实书目字段 BibTeX / RIS 导出模块 */
(function(global) {
  'use strict';

  function normDoi(doi) {
    return String(doi || '').trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
  }

  function escBib(str) {
    return String(str || '').replace(/([&%#_])/g, '\\$1');
  }

  function formatAuthors(authors) {
    if (Array.isArray(authors)) return authors.filter(Boolean).join(' and ');
    return String(authors || '').trim();
  }

  function toBibTeX(articles) {
    var used = {};
    return (articles || []).map(function(a, idx) {
      var doi = normDoi(a.doi);
      var baseKey = (doi || a.id || ('gr_' + (idx + 1))).replace(/[^a-zA-Z0-9_-]/g, '_');
      var key = baseKey;
      var n = 2;
      while (used[key]) { key = baseKey + '_' + (n++); }
      used[key] = true;

      var lines = ['@article{' + key + ','];
      var title = a.title_en || a.title_zh;
      if (title) lines.push('  title = {' + escBib(title) + '},');
      var auth = formatAuthors(a.authors);
      if (auth) lines.push('  author = {' + escBib(auth) + '},');
      if (a.journal) lines.push('  journal = {' + escBib(a.journal) + '},');
      if (a.publication_date || a.publication_year) {
        lines.push('  year = {' + String(a.publication_date || a.publication_year).slice(0, 4) + '},');
      }
      if (doi) lines.push('  doi = {' + doi + '},');
      lines.push('}');
      return lines.join('\n');
    }).join('\n\n');
  }

  function toRIS(articles) {
    return (articles || []).map(function(a) {
      var doi = normDoi(a.doi);
      var lines = ['TY  - JOUR'];
      var title = a.title_en || a.title_zh;
      if (title) lines.push('TI  - ' + title);
      if (Array.isArray(a.authors)) {
        a.authors.forEach(function(au) { if (au) lines.push('AU  - ' + au); });
      } else if (a.authors) {
        String(a.authors).split(',').forEach(function(au) { if (au.trim()) lines.push('AU  - ' + au.trim()); });
      }
      if (a.journal) lines.push('JO  - ' + a.journal);
      if (a.publication_date || a.publication_year) {
        lines.push('PY  - ' + String(a.publication_date || a.publication_year).slice(0, 4));
      }
      if (doi) lines.push('DO  - ' + doi);
      lines.push('ER  - ');
      return lines.join('\n');
    }).join('\n\n');
  }

  var api = { toBibTeX: toBibTeX, toRIS: toRIS, normDoi: normDoi };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.GenomeCitationExport = api;
})(typeof window !== 'undefined' ? window : globalThis);
