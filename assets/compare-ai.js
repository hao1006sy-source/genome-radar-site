/* Genome Radar V2.1 · AI 辅助结构化对比提取 */
(function(global) {
  'use strict';
  var API = 'https://api.deepseek.com/chat/completions';

  function gatherContext(article) {
    var parts = [];
    var aid = article.id || article.articleId || '';
    try {
      var evAll = JSON.parse(localStorage.getItem('gr_evidence_records_v1') || '{}');
      var evs = Array.isArray(evAll[aid]) ? evAll[aid] : [];
      var verified = evs.filter(function(e) { return e.status === 'verified'; });
      if (verified.length) parts.push('【已核验精读证据】' + JSON.stringify(verified));
    } catch (e) {}
    try {
      if (global.GenomeLibrary) {
        var lib = global.GenomeLibrary.read();
        var rec = Object.values(lib.records || {}).find(function(r) { return r.articleId === aid; });
        if (rec && rec.deepRead && rec.deepRead.sections) {
          parts.push('【精读笔记】' + JSON.stringify(rec.deepRead.sections));
        }
      }
    } catch (e) {}
    if (article.summary) parts.push('【摘要】' + article.summary);
    parts.push('【索引字段】物种=' + (article.primary_species || '') + ' 期刊=' + (article.journal || '') + ' DOI=' + (article.doi || ''));
    return parts.join('\n');
  }

  function validateAIOutput(rawJson, metrics) {
    var data = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
    if (!data || typeof data !== 'object' || !data.metrics || typeof data.metrics !== 'object') {
      throw new Error('AI 返回格式缺少 metrics 对象');
    }
    var validIds = new Set((metrics || []).map(function(m) { return m.id; }));
    var clean = {};
    Object.keys(data.metrics).forEach(function(mid) {
      if (!validIds.has(mid)) return;
      var item = data.metrics[mid];
      if (!item || typeof item !== 'object') return;
      clean[mid] = {
        value: String(item.value || '').trim(),
        evidenceQuote: String(item.evidenceQuote || '').trim(),
        page: item.page ? Number(item.page) : null,
        figure: String(item.figure || '').trim(),
        sourceType: 'ai_extracted',
        verificationStatus: item.evidenceQuote ? 'pending' : 'insufficient'
      };
    });
    return clean;
  }

  async function extractForArticle(article, metrics, signal) {
    var key = global.GenomeAISettings && global.GenomeAISettings.getKey();
    if (!key) throw new Error('请先在「AI 设置」中配置 DeepSeek API Key');
    var ctx = gatherContext(article);
    var mDesc = metrics.map(function(m) { return m.id + ' (' + m.label + ')'; }).join(', ');
    var prompt = '基于以下真实文献信息提取指定指标，仅返回 JSON 对象 {"metrics": {"<metricId>": {"value": "...", "evidenceQuote": "...", "page": null, "figure": ""}}}。缺失指标 value 留空，严禁编造数值或引文。\n指标：' + mDesc + '\n\n' + ctx;

    var ctrl = new AbortController();
    var timer = setTimeout(function() { ctrl.abort(); }, 60000);
    if (signal) signal.addEventListener('abort', function() { ctrl.abort(); });
    try {
      var res = await fetch(API, {
        method: 'POST',
        signal: ctrl.signal,
        headers: { 'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'deepseek-flash',
          messages: [{ role: 'system', content: '仅基于提供的文献证据提取结构化 JSON。' }, { role: 'user', content: prompt }],
          response_format: { type: 'json_object' },
          stream: false
        })
      });
      if (!res.ok) throw new Error('DeepSeek 请求失败 HTTP ' + res.status);
      var json = await res.json();
      var content = json.choices && json.choices[0] && json.choices[0].message && json.choices[0].message.content;
      return validateAIOutput(content, metrics);
    } finally {
      clearTimeout(timer);
    }
  }

  var api = { gatherContext: gatherContext, validateAIOutput: validateAIOutput, extractForArticle: extractForArticle };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.GenomeCompareAI = api;
})(typeof window !== 'undefined' ? window : globalThis);
