/* Genome Radar V2.0.1 · 可解释个性化推荐引擎 */
(function(global) {
  'use strict';

  function extractTerms(arr) {
    if (!Array.isArray(arr)) return [];
    var out = [];
    arr.forEach(function(x) {
      if (typeof x === 'string') {
        if (x.trim()) out.push(x.trim().toLowerCase());
      } else if (x && typeof x === 'object') {
        ['name', 'zh', 'en', 'latin', 'symbol', 'id', 'label'].forEach(function(k) {
          if (typeof x[k] === 'string' && x[k].trim()) out.push(x[k].trim().toLowerCase());
        });
        if (Array.isArray(x.aliases)) {
          x.aliases.forEach(function(a) { if (typeof a === 'string' && a.trim()) out.push(a.trim().toLowerCase()); });
        }
      }
    });
    return Array.from(new Set(out));
  }

  function matchArticles(articles, profile, limit) {
    limit = limit || 6;
    if (!Array.isArray(articles) || !articles.length) return [];
    articles = articles.filter(function (a) { return a.review_status !== "pending"; });
    var sp = extractTerms(profile && profile.followed_species);
    var tp = extractTerms(profile && profile.followed_topics);
    var gn = extractTerms(profile && profile.followed_genes);
    var mt = extractTerms(profile && profile.followed_methods);
    var hasProfile = sp.length || tp.length || gn.length || mt.length;

    if (!hasProfile) {
      return articles.slice(0, limit).map(function(a) {
        return { article: a, reasons: ['本周精选最新研究（尚未配置个人科研画像）'], matchCount: 0 };
      });
    }

    var scored = articles.map(function(a) {
      var reasons = [];
      var text = [a.title_zh, a.title_en, a.summary, a.primary_species, a.primary_topic, (a.keywords || []).join(' ')].join(' ').toLowerCase();
      sp.forEach(function(s) { if (text.indexOf(s) !== -1) reasons.push('物种: ' + s); });
      tp.forEach(function(t) { if (text.indexOf(t) !== -1 || (a.primary_topic || '').toLowerCase() === t) reasons.push('专题: ' + t); });
      gn.forEach(function(g) { if (text.indexOf(g) !== -1) reasons.push('基因: ' + g); });
      mt.forEach(function(m) { if (text.indexOf(m) !== -1) reasons.push('方法: ' + m); });
      reasons = Array.from(new Set(reasons));
      return { article: a, reasons: reasons, matchCount: reasons.length };
    }).filter(function(item) { return item.matchCount > 0; });

    scored.sort(function(a, b) { return b.matchCount - a.matchCount; });
    if (!scored.length) {
      return articles.slice(0, limit).map(function(a) {
        return { article: a, reasons: ['本周精选研究（当前画像暂无直接匹配项）'], matchCount: 0 };
      });
    }
    return scored.slice(0, limit);
  }

  var api = { matchArticles: matchArticles, extractTerms: extractTerms };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.GenomeRecommendationEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
