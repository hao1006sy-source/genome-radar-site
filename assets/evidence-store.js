/* Genome Radar V2.0 · AI 精读结构化证据溯源存储 */
(function(global) {
  'use strict';
  var STORAGE_KEY = 'gr_evidence_records_v1';

  function loadAll() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); }
    catch (e) { return {}; }
  }

  function saveAll(map) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  }

  function addEvidence(articleId, record) {
    var all = loadAll();
    var list = Array.isArray(all[articleId]) ? all[articleId] : [];
    var item = {
      id: 'ev_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      conclusion: String(record.conclusion || '').trim(),
      quote: String(record.quote || '').trim(),
      page: record.page ? Number(record.page) : null,
      figure: String(record.figure || '').trim(),
      type: String(record.type || 'text'),
      source: String(record.source || 'manual'),
      status: record.status || 'ai_pending',
      updatedAt: new Date().toISOString()
    };
    list.push(item);
    all[articleId] = list;
    saveAll(all);
    return item;
  }

  function getByArticle(articleId) {
    var all = loadAll();
    return Array.isArray(all[articleId]) ? all[articleId] : [];
  }

  function updateEvidence(articleId, evidenceId, patch) {
    var all = loadAll();
    if (!Array.isArray(all[articleId])) return null;
    var updated = null;
    all[articleId] = all[articleId].map(function(item) {
      if (item.id !== evidenceId) return item;
      updated = Object.assign({}, item, patch || {}, { updatedAt: new Date().toISOString() });
      return updated;
    });
    saveAll(all);
    return updated;
  }

  function removeEvidence(articleId, evidenceId) {
    var all = loadAll();
    if (!Array.isArray(all[articleId])) return;
    all[articleId] = all[articleId].filter(function(item) { return item.id !== evidenceId; });
    saveAll(all);
  }

  global.GenomeEvidenceStore = { addEvidence: addEvidence, updateEvidence: updateEvidence, getByArticle: getByArticle, removeEvidence: removeEvidence };
})(window);
