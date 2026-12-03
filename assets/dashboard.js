/* Genome Radar V2.0.1 · 首页科研工作台控制器 */
(function() {
  'use strict';

  var TOPIC_ZH = {
    'assembly-annotation': '基因组组装与注释',
    'pangenome': '泛基因组',
    'variation-gwas': '遗传变异与性状关联',
    'evolution': '进化与比较基因组学',
    'epigenetics': '表观遗传与基因调控',
    'single-cell': '单细胞与空间组学',
    'methods-tools': '生物信息学方法与工具',
    'functional-genomics': '植物功能基因组学',
    'genome-editing-breeding': '基因组编辑与分子育种'
  };
  function topicLabel(id) {
    if (!id) return '前沿进展';
    var k = String(id).trim();
    return TOPIC_ZH[k] || k;
  }
  function formatReason(reason) {
    return String(reason || '').replace(/专题:\s*([a-z0-9-]+)/gi, function(_, id) {
      return '专题: ' + topicLabel(id.toLowerCase());
    });
  }

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, function(c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }

  async function initDashboard() {
    var root = document.getElementById('gr-workbench');
    if (!root) return;

    // 1. 个人本地统计：严格对齐 library-store.js 的 records 结构及 unread / to_read / read / deepRead.status
    var lib = (window.GenomeLibrary && typeof window.GenomeLibrary.read === 'function')
      ? window.GenomeLibrary.read()
      : readJSON('gr_library_v1', { records: {} });
    var recordsMap = (lib && lib.records) ? lib.records : {};
    var records = Object.values(recordsMap);
    var todoCount = records.filter(function(i) { return i.status === 'to_read' || (i.starred && i.status === 'unread'); }).length;
    var readingCount = records.filter(function(i) { return i.deepRead && i.deepRead.status === 'reading'; }).length;
    var elTodo = document.getElementById('wb-stat-todo');
    var elReading = document.getElementById('wb-stat-reading');
    if (elTodo) elTodo.textContent = todoCount;
    if (elReading) elReading.textContent = readingCount;

    var articleMap = {};

    // 2. 加载文献索引与科研画像（统一兼容 my-radar.js 的 gr_research_profile_draft）
    try {
      var [siRes, profRes] = await Promise.all([
        fetch('assets/search-index.json'),
        fetch('assets/data/research-profile.json').catch(function() { return null; })
      ]);
      var si = await siRes.json();
      var articles = si.articles || [];
      articles.forEach(function(a) { if (a && a.id) articleMap[a.id] = a; });
      var latestIssue = (si.issues && si.issues[0] && si.issues[0].issue) || '';
      var latestArticles = articles.filter(function(a) { return a.issue === latestIssue; });

      var elWeekly = document.getElementById('wb-stat-weekly');
      if (elWeekly) elWeekly.textContent = latestArticles.length || 20;

      var localProf = readJSON('gr_research_profile_draft', null) || readJSON('gr_research_profile_v1', null);
      var remoteProf = profRes && profRes.ok ? await profRes.json() : null;
      var profile = localProf || remoteProf || {};
      var elTopics = document.getElementById('wb-stat-topics');
      if (elTopics) elTopics.textContent = (profile.followed_topics || []).length;

      // 3. 渲染「与你的研究相关」（统一使用 deep-read.html?article=）
      var recBox = document.getElementById('wb-recommendations');
      if (recBox && window.GenomeRecommendationEngine) {
        var recs = window.GenomeRecommendationEngine.matchArticles(articles, profile, 4);
        recBox.innerHTML = recs.map(function(r) {
          var a = r.article;
          return '<article class="gr-card wb-rec-card">' +
            '<div class="wb-rec-meta"><span class="gr-badge">' + esc(a.primary_species || '植物基因组学') + '</span>' +
            '<span>' + esc(a.journal || '') + ' · ' + esc(a.publication_date || a.issue || '') + '</span></div>' +
            '<h3><a href="' + esc(a.article_url || ('search.html?q=' + encodeURIComponent(a.doi || a.title_en || ''))) + '">' + esc(a.title_zh || a.title_en) + '</a></h3>' +
            '<p class="wb-rec-en">' + esc(a.title_en || '') + '</p>' +
            '<p class="wb-rec-summary" style="margin:0.35rem 0;font-size:0.86rem;line-height:1.45;">' + esc(a.summary || '') + '</p>' +
            '<p class="wb-rec-reason" style="margin:0.25rem 0 0.45rem;font-size:0.82rem;"><strong>推荐依据：</strong>' + esc(r.reasons.map(formatReason).join('；')) + '</p>' +
            '<div class="wb-rec-actions">' +
              '<a class="gr-btn" href="deep-read.html?article=' + encodeURIComponent(a.id || '') + '">精读</a>' +
              (a.doi ? '<a class="gr-btn" href="https://doi.org/' + esc(a.doi) + '" target="_blank" rel="noopener noreferrer">原文 DOI</a>' : '') +
            '</div></article>';
        }).join('');
      }

      // 4. 渲染「本周学术精选」预览
      var weeklyBox = document.getElementById('wb-weekly-preview');
      if (weeklyBox) {
        weeklyBox.innerHTML = latestArticles.slice(0, 4).map(function(a) {
          return '<div class="wb-weekly-item">' +
            '<span class="gr-badge">' + esc(topicLabel(a.primary_topic || a.category)) + '</span>' +
            ' <a href="' + esc(a.article_url || '#') + '" style="font-weight:600;font-size:0.9rem;">' + esc(a.title_zh || a.title_en) + '</a>' +
            '<p style="margin:0.25rem 0 0;font-size:0.83rem;color:var(--gr-text-secondary);line-height:1.45;">' + esc(a.summary || '') + '</p></div>';
        }).join('');
      }
    } catch (e) {
      console.warn('Dashboard data load warning:', e);
    }

    // 5. 渲染「继续我的科研任务」（使用 articleId 关联真实标题与 deep-read.html?article=）
    var taskBox = document.getElementById('wb-recent-tasks');
    if (taskBox) {
      var activeTasks = records.filter(function(r) { return r.starred || r.status !== 'unread' || r.note || r.deepRead; });
      if (!activeTasks.length) {
        taskBox.innerHTML = '<p class="wb-empty">暂无本地阅读或收藏记录。您可以前往 <a href="search.html">全站文献搜索</a> 或 <a href="library.html">个人文献库</a> 开始积累。</p>';
      } else {
        taskBox.innerHTML = activeTasks.slice(0, 3).map(function(r) {
          var meta = r.metadata || articleMap[r.articleId] || {};
          var title = meta.title_zh || meta.title_en || r.articleId;
          var stLabel = (r.deepRead && r.deepRead.status === 'reading') ? '精读中' : (r.status === 'read' ? '已读' : (r.status === 'to_read' ? '待读' : '已收藏'));
          return '<div class="wb-task-item"><strong>' + esc(title) + '</strong>' +
            '<span>状态：' + esc(stLabel) + '</span>' +
            '<a class="gr-btn" href="deep-read.html?article=' + encodeURIComponent(r.articleId || '') + '">继续精读</a></div>';
        }).join('');
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDashboard, { once: true });
  else initDashboard();
})();
