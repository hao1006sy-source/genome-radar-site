/* Genome Radar V2.0 · 可解释个性化推荐引擎 */
(function(global) {
  'use strict';

  function normList(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.map(function(x) {
      return typeof x === 'string' ? x.trim().toLowerCase() : (x && (x.name || x.id || x.label) || '').toString().trim().toLowerCase();
    }).filter(Boolean);
  }

  function matchArticles(articles, profile, limit) {
    limit = limit || 6;
    if (!Array.isArray(articles) || !articles.length) return [];
    var sp = normList(profile && profile.followed_species);
    var tp = normList(profile && profile.followed_topics);
    var gn = normList(profile && profile.followed_genes);
    var mt = normList(profile && profile.followed_methods);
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

  global.GenomeRecommendationEngine = { matchArticles: matchArticles };
})(window);
