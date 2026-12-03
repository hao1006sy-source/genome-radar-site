/* Genome Radar V2.0.1 · 支持括号与优先级的布尔检索解析器 (NOT > AND > OR) */
(function(global) {
  'use strict';

  function tokenize(str) {
    var tokens = [], i = 0, n = str.length;
    while (i < n) {
      var ch = str[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === '(' || ch === ')') { tokens.push({ type: ch, val: ch }); i++; continue; }
      if (ch === '"') {
        var j = i + 1, buf = '';
        while (j < n && str[j] !== '"') { buf += str[j++]; }
        if (j < n) j++;
        if (buf.trim()) tokens.push({ type: 'TERM', val: buf.trim().toLowerCase() });
        i = j;
        continue;
      }
      var k = i;
      while (k < n && !/[\s()]/.test(str[k])) k++;
      var word = str.slice(i, k);
      var up = word.toUpperCase();
      if (up === 'AND' || up === 'OR' || up === 'NOT') tokens.push({ type: up, val: up });
      else tokens.push({ type: 'TERM', val: word.toLowerCase() });
      i = k;
    }
    return tokens;
  }

  function parseQuery(raw) {
    var str = String(raw || '').trim();
    if (!str) return { ast: null, error: null };
    var tokens = tokenize(str);
    if (!tokens.length) return { ast: null, error: null };
    var pos = 0, error = null;

    function peek() { return tokens[pos]; }
    function consume() { return tokens[pos++]; }

    function parseOr() {
      var left = parseAnd();
      while (peek() && peek().type === 'OR') {
        consume();
        var right = parseAnd();
        if (right) left = left ? { op: 'OR', left: left, right: right } : right;
      }
      return left;
    }

    function parseAnd() {
      var left = parseNot();
      while (peek()) {
        var t = peek();
        if (t.type === 'AND') {
          consume();
          var right = parseNot();
          if (right) left = left ? { op: 'AND', left: left, right: right } : right;
        } else if (t.type === 'TERM' || t.type === '(' || t.type === 'NOT') {
          var right2 = parseNot();
          if (right2) left = left ? { op: 'AND', left: left, right: right2 } : right2;
        } else {
          break;
        }
      }
      return left;
    }

    function parseNot() {
      if (peek() && peek().type === 'NOT') {
        consume();
        var node = parsePrimary();
        return node ? { op: 'NOT', child: node } : null;
      }
      return parsePrimary();
    }

    function parsePrimary() {
      var t = peek();
      if (!t) return null;
      if (t.type === '(') {
        consume();
        var inner = parseOr();
        if (peek() && peek().type === ')') consume();
        else error = '括号未闭合';
        return inner;
      }
      if (t.type === 'TERM') { consume(); return { op: 'TERM', val: t.val }; }
      consume();
      error = '语法错误：意外的运算符 ' + t.val;
      return null;
    }

    var ast = parseOr();
    if (pos < tokens.length && !error) error = '语法错误：多余的符号';
    return { ast: ast, error: error };
  }

  function evalAst(hay, node) {
    if (!node) return true;
    if (node.op === 'TERM') return hay.indexOf(node.val) !== -1;
    if (node.op === 'NOT') return !evalAst(hay, node.child);
    if (node.op === 'AND') return evalAst(hay, node.left) && evalAst(hay, node.right);
    if (node.op === 'OR') return evalAst(hay, node.left) || evalAst(hay, node.right);
    return true;
  }

  function matchText(text, parsed) {
    if (!parsed || !parsed.ast) return true;
    return evalAst(String(text || '').toLowerCase(), parsed.ast);
  }

  var api = { parseQuery: parseQuery, matchText: matchText };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.GenomeSearchParser = api;
})(typeof window !== 'undefined' ? window : globalThis);
