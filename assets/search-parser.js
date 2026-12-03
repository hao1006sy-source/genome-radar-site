/* Genome Radar V2.0 · 布尔检索与短语查询解析器 */
(function(global) {
  'use strict';

  function parseQuery(raw) {
    var str = String(raw || '').trim();
    if (!str) return { must: [], should: [], mustNot: [], phrases: [] };
    var tokens = [];
    var re = /"([^"]+)"|(\S+)/g;
    var m;
    while ((m = re.exec(str)) !== null) {
      if (m[1]) tokens.push({ type: 'PHRASE', val: m[1].toLowerCase() });
      else tokens.push({ type: 'TERM', val: m[2] });
    }
    var must = [], should = [], mustNot = [], phrases = [];
    var mode = 'AND';
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (t.type === 'TERM') {
        var upper = t.val.toUpperCase();
        if (upper === 'AND') { mode = 'AND'; continue; }
        if (upper === 'OR') {
          if (must.length > 0) should.push(must.pop());
          mode = 'OR';
          continue;
        }
        if (upper === 'NOT') { mode = 'NOT'; continue; }
      }
      var val = t.val.toLowerCase();
      if (t.type === 'PHRASE') phrases.push(val);
      if (mode === 'NOT') { mustNot.push(val); mode = 'AND'; }
      else if (mode === 'OR') { should.push(val); mode = 'AND'; }
      else { must.push(val); }
    }
    return { must: must, should: should, mustNot: mustNot, phrases: phrases };
  }

  function matchText(text, parsed) {
    var hay = String(text || '').toLowerCase();
    for (var i = 0; i < parsed.mustNot.length; i++) {
      if (hay.indexOf(parsed.mustNot[i]) !== -1) return false;
    }
    for (var j = 0; j < parsed.must.length; j++) {
      if (hay.indexOf(parsed.must[j]) === -1) return false;
    }
    if (parsed.should.length > 0) {
      var anyOk = parsed.should.some(function(s) { return hay.indexOf(s) !== -1; });
      if (!anyOk) return false;
    }
    return true;
  }

  var api = { parseQuery: parseQuery, matchText: matchText };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.GenomeSearchParser = api;
})(typeof window !== 'undefined' ? window : globalThis);
