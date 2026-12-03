/* Genome Radar V2.1 · 多文献对比项目持久化存储 */
(function(global) {
  'use strict';
  var KEY = 'gr_compare_projects_v1';

  function normDoi(doi) {
    return String(doi || '').trim().replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '').toLowerCase();
  }

  function articleKey(a) {
    var d = normDoi(a && a.doi);
    return d ? 'doi:' + d : 'id:' + String((a && (a.id || a.articleId)) || '');
  }

  function blankProject(name, templateId) {
    var now = new Date().toISOString();
    return {
      id: 'cmp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      name: String(name || '未命名对比项目').trim(),
      templateId: templateId || 'genome_assembly',
      articles: [],
      customMetrics: [],
      cells: {},
      createdAt: now,
      updatedAt: now
    };
  }

  function readAll() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return { version: 1, activeId: null, projects: [] };
      var data = JSON.parse(raw);
      if (!data || !Array.isArray(data.projects)) return { version: 1, activeId: null, projects: [] };
      return data;
    } catch (e) {
      return { version: 1, activeId: null, projects: [] };
    }
  }

  function writeAll(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  function getActive() {
    var data = readAll();
    if (!data.projects.length) {
      var p = blankProject('默认植物基因组对比', 'genome_assembly');
      data.projects.push(p);
      data.activeId = p.id;
      writeAll(data);
      return p;
    }
    return data.projects.find(function(p) { return p.id === data.activeId; }) || data.projects[0];
  }

  function saveProject(proj) {
    var data = readAll();
    proj.updatedAt = new Date().toISOString();
    var idx = data.projects.findIndex(function(p) { return p.id === proj.id; });
    if (idx >= 0) data.projects[idx] = proj;
    else data.projects.push(proj);
    data.activeId = proj.id;
    writeAll(data);
    return proj;
  }

  function addArticle(proj, article) {
    if (!proj || !article) return { added: false, reason: '无效文献' };
    if (proj.articles.length >= 10) return { added: false, reason: '最多支持 10 篇文献对比' };
    var k = articleKey(article);
    if (proj.articles.some(function(x) { return articleKey(x) === k; })) {
      return { added: false, reason: '该文献已在对比列表中（DOI/ID 去重）' };
    }
    proj.articles.push({
      id: article.id || article.articleId || k,
      doi: normDoi(article.doi),
      title_zh: article.title_zh || '',
      title_en: article.title_en || '',
      journal: article.journal || '',
      publication_date: article.publication_date || article.publication_year || '',
      primary_species: article.primary_species || '',
      summary: article.summary || '',
      article_url: article.article_url || ''
    });
    saveProject(proj);
    return { added: true };
  }

  function removeArticle(proj, aid) {
    proj.articles = proj.articles.filter(function(a) { return a.id !== aid && articleKey(a) !== aid; });
    saveProject(proj);
  }

  function setCell(proj, articleId, metricId, patch) {
    var ck = articleId + '::' + metricId;
    var cur = proj.cells[ck] || {
      articleId: articleId,
      metricId: metricId,
      value: '',
      numericValue: null,
      unit: '',
      originalValue: '',
      evidenceQuote: '',
      page: null,
      figure: '',
      table: '',
      sourceType: 'manual',
      verificationStatus: 'pending',
      missingReason: 'unextracted'
    };
    var next = Object.assign({}, cur, patch || {}, { updatedAt: new Date().toISOString() });
    if (next.value !== '' && next.value != null) next.missingReason = '';
    proj.cells[ck] = next;
    saveProject(proj);
    return next;
  }

  function createProject(name, templateId) {
    var data = readAll();
    var p = blankProject(name, templateId);
    data.projects.push(p);
    data.activeId = p.id;
    writeAll(data);
    return p;
  }

  function setActive(id) {
    var data = readAll();
    if (data.projects.some(function(p) { return p.id === id; })) {
      data.activeId = id;
      writeAll(data);
    }
    return getActive();
  }

  function addToQueue(article) {
    var p = getActive();
    return addArticle(p, article);
  }

  var api = {
    KEY: KEY, normDoi: normDoi, articleKey: articleKey,
    readAll: readAll, writeAll: writeAll, getActive: getActive,
    saveProject: saveProject, createProject: createProject, setActive: setActive,
    addArticle: addArticle, removeArticle: removeArticle, setCell: setCell,
    addToQueue: addToQueue
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.GenomeCompareStore = api;
})(typeof window !== 'undefined' ? window : globalThis);
