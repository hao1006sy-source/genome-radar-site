/* Genome Radar V2.1 · 多文献对比工作台控制器 */
(function() {
  'use strict';

  var Store = window.GenomeCompareStore;
  var Tpl = window.GenomeCompareTemplates;
  var Exp = window.GenomeCompareExport;
  var AI = window.GenomeCompareAI;

  var allArticles = [];
  var undoStack = [];
  var editing = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function statusMsg(msg) { var el = $('cmp-status'); if (el) el.textContent = msg; }

  function getMetrics(proj) {
    var base = (Tpl.TEMPLATES[proj.templateId] || Tpl.TEMPLATES.genome_assembly).metrics;
    return base.concat(proj.customMetrics || []);
  }

  function pushUndo(proj) {
    undoStack.push(JSON.stringify(proj));
    if (undoStack.length > 20) undoStack.shift();
  }

  function download(name, content, mime) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    a.download = name;
    a.click();
    setTimeout(function() { URL.revokeObjectURL(a.href); }, 1000);
  }

  function renderProjects() {
    var data = Store.readAll();
    var active = Store.getActive();
    var sel = $('cmp-project-select');
    sel.innerHTML = data.projects.map(function(p) {
      return '<option value="' + esc(p.id) + '"' + (p.id === active.id ? ' selected' : '') + '>' + esc(p.name) + ' (' + p.articles.length + '篇)</option>';
    }).join('');
    var tsel = $('cmp-template-select');
    tsel.innerHTML = Object.values(Tpl.TEMPLATES).map(function(t) {
      return '<option value="' + esc(t.id) + '"' + (t.id === active.templateId ? ' selected' : '') + '>' + esc(t.name) + '</option>';
    }).join('');
  }

  function renderTable() {
    var proj = Store.getActive();
    var metrics = getMetrics(proj);
    var arts = proj.articles || [];
    var normUnit = $('cmp-unit-norm').checked;
    var hideEmpty = $('cmp-hide-empty').checked;
    var onlyDiff = $('cmp-only-diff').checked;

    var thead = '<thead><tr><th class="cmp-sticky-col">对比指标</th>' + arts.map(function(a) {
      return '<th><div style="font-weight:700;color:var(--gr-brand-primary);">' + esc(a.title_zh || a.title_en || a.id) + '</div>' +
        '<div style="font-size:0.78rem;color:var(--gr-text-secondary);margin:0.2rem 0;">' + esc([a.journal, a.publication_date, a.doi].filter(Boolean).join(' · ')) + '</div>' +
        '<div style="display:flex;gap:0.4rem;"><a href="deep-read.html?article=' + encodeURIComponent(a.id) + '" style="font-size:0.78rem;">精读</a>' +
        '<button type="button" data-rm-art="' + esc(a.id) + '" style="font-size:0.78rem;color:#b42318;background:none;border:none;cursor:pointer;padding:0;">移除</button></div></th>';
    }).join('') + '</tr></thead>';

    var bodyRows = metrics.filter(function(m) {
      if (!hideEmpty && !onlyDiff) return true;
      var vals = arts.map(function(a) { var c = proj.cells[a.id + '::' + m.id]; return (c && c.value) ? c.value : ''; });
      if (hideEmpty && vals.every(function(v) { return !v; })) return false;
      if (onlyDiff && new Set(vals.filter(Boolean)).size <= 1) return false;
      return true;
    }).map(function(m) {
      var tds = arts.map(function(a) {
        var c = proj.cells[a.id + '::' + m.id] || {};
        var displayVal = c.value || '';
        if (normUnit && m.kind === 'size' && displayVal) {
          var mb = Tpl.toMb(displayVal);
          if (mb !== null) displayVal = mb + ' Mb';
        }
        var missingMap = { unreported: '未报告', unextracted: '未提取', na: '不适用', insufficient: '证据不足', pending: '待核验' };
        var textHtml = displayVal ? '<div class="cmp-cell-val">' + esc(displayVal) + '</div>' : '<div class="cmp-cell-val cmp-cell-missing">' + esc(missingMap[c.missingReason] || '未提取') + '</div>';
        var meta = [];
        if (c.page) meta.push('P.' + c.page);
        if (c.figure) meta.push(c.figure);
        if (c.verificationStatus === 'verified') meta.push('✓已核验');
        return '<td data-edit-cell="' + esc(a.id) + '::' + esc(m.id) + '">' + textHtml + (meta.length ? '<div class="cmp-cell-meta">' + esc(meta.join(' · ')) + '</div>' : '') + '</td>';
      }).join('');
      return '<tr><td class="cmp-sticky-col">' + esc(m.label) + '</td>' + tds + '</tr>';
    }).join('');

    $('cmp-table').innerHTML = thead + '<tbody>' + (bodyRows || '<tr><td colspan="10">请先添加至少 1 篇论文开始对比。</td></tr>') + '</tbody>';
    renderCharts(proj, metrics);
  }

  function renderCharts(proj, metrics) {
    var box = $('cmp-charts');
    var arts = proj.articles || [];
    if (!arts.length) { box.innerHTML = ''; return; }
    var comparable = metrics.filter(function(m) { return m.comparable; });
    var html = [];
    comparable.forEach(function(m) {
      var points = arts.map(function(a) {
        var c = proj.cells[a.id + '::' + m.id];
        if (!c || !c.value) return null;
        var num = m.kind === 'size' ? Tpl.toMb(c.value) : parseFloat(String(c.value).replace(/[^\d.]/g, ''));
        return (num !== null && !isNaN(num)) ? { label: a.title_zh || a.id, num: num, raw: c.value } : null;
      }).filter(Boolean);
      if (points.length < 2) return;
      var max = Math.max.apply(null, points.map(function(p) { return p.num; })) || 1;
      html.push('<div class="gr-card"><h3 style="margin:0 0 0.5rem;font-size:0.98rem;">' + esc(m.label) + (m.unit ? ' (' + esc(m.unit) + ')' : '') + '</h3>' +
        points.map(function(p) {
          var pct = Math.max(4, Math.round((p.num / max) * 100));
          return '<div class="cmp-bar-row"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(p.label) + '</span>' +
            '<div class="cmp-bar-track"><div class="cmp-bar-fill" style="width:' + pct + '%;"></div></div><span>' + esc(p.raw) + '</span></div>';
        }).join('') + '</div>');
    });
    box.innerHTML = html.join('');
  }

  function refresh() { renderProjects(); renderTable(); }

  function bind() {
    $('cmp-project-select').addEventListener('change', function(e) { Store.setActive(e.target.value); refresh(); });
    $('cmp-new-project').addEventListener('click', function() {
      var name = prompt('请输入新对比项目名称：', '植物基因组对比 ' + new Date().toLocaleDateString());
      if (!name) return;
      Store.createProject(name, $('cmp-template-select').value);
      refresh();
    });
    $('cmp-template-select').addEventListener('change', function(e) {
      var p = Store.getActive(); pushUndo(p); p.templateId = e.target.value; Store.saveProject(p); refresh();
    });
    $('cmp-add-metric').addEventListener('click', function() {
      var val = $('cmp-custom-metric').value.trim();
      if (!val) return;
      var p = Store.getActive(); pushUndo(p);
      p.customMetrics.push({ id: 'custom_' + Date.now(), label: val, comparable: false });
      Store.saveProject(p); $('cmp-custom-metric').value = ''; refresh();
    });
    $('cmp-add-article').addEventListener('click', function() {
      var q = $('cmp-article-search').value.trim();
      if (!q) return;
      var hit = allArticles.find(function(a) { return (a.title_zh + ' ' + a.title_en + ' ' + a.doi + ' ' + a.id).toLowerCase().indexOf(q.toLowerCase()) !== -1; });
      if (!hit) hit = { id: 'ext:' + Date.now(), doi: Store.normDoi(q), title_zh: q };
      var p = Store.getActive(); pushUndo(p);
      var res = Store.addArticle(p, hit);
      statusMsg(res.added ? '已加入对比' : res.reason);
      $('cmp-article-search').value = ''; refresh();
    });
    $('cmp-table').addEventListener('click', function(e) {
      var rm = e.target.closest('[data-rm-art]');
      if (rm) { var p = Store.getActive(); pushUndo(p); Store.removeArticle(p, rm.getAttribute('data-rm-art')); refresh(); return; }
      var td = e.target.closest('[data-edit-cell]');
      if (!td) return;
      var parts = td.getAttribute('data-edit-cell').split('::');
      var p2 = Store.getActive(), c = p2.cells[parts[0] + '::' + parts[1]] || {};
      editing = { aid: parts[0], mid: parts[1] };
      $('cmp-dlg-val').value = c.value || '';
      $('cmp-dlg-missing').value = c.missingReason || 'unextracted';
      $('cmp-dlg-quote').value = c.evidenceQuote || '';
      $('cmp-dlg-page').value = c.page || '';
      $('cmp-dlg-fig').value = c.figure || '';
      $('cmp-dlg-verify').value = c.verificationStatus || 'verified';
      $('cmp-cell-dialog').showModal();
    });
    $('cmp-dlg-cancel').addEventListener('click', function() { $('cmp-cell-dialog').close(); });
    $('cmp-cell-form').addEventListener('submit', function(e) {
      e.preventDefault();
      if (!editing) return;
      var p = Store.getActive(); pushUndo(p);
      Store.setCell(p, editing.aid, editing.mid, {
        value: $('cmp-dlg-val').value.trim(),
        missingReason: $('cmp-dlg-missing').value,
        evidenceQuote: $('cmp-dlg-quote').value.trim(),
        page: $('cmp-dlg-page').value ? Number($('cmp-dlg-page').value) : null,
        figure: $('cmp-dlg-fig').value.trim(),
        verificationStatus: $('cmp-dlg-verify').value
      });
      $('cmp-cell-dialog').close(); refresh(); statusMsg('已保存修改');
    });
    ['cmp-unit-norm', 'cmp-hide-empty', 'cmp-only-diff'].forEach(function(id) { $(id).addEventListener('change', renderTable); });
    $('cmp-undo').addEventListener('click', function() {
      if (!undoStack.length) { statusMsg('无可撤销操作'); return; }
      Store.saveProject(JSON.parse(undoStack.pop())); refresh(); statusMsg('已撤销上一步修改');
    });
    $('cmp-exp-csv').addEventListener('click', function() { var p = Store.getActive(); download('compare-matrix.csv', Exp.toCSV(p, getMetrics(p)), 'text/csv;charset=utf-8'); });
    $('cmp-exp-xls').addEventListener('click', function() { var p = Store.getActive(); download('compare-matrix.xls', Exp.toExcelXML(p, getMetrics(p)), 'application/vnd.ms-excel'); });
    $('cmp-exp-md').addEventListener('click', function() { var p = Store.getActive(); download('compare-matrix.md', Exp.toMarkdown(p, getMetrics(p)), 'text/markdown;charset=utf-8'); });
    $('cmp-exp-json').addEventListener('click', function() { download('compare-backup.json', JSON.stringify(Store.readAll(), null, 2), 'application/json'); });
    $('cmp-imp-json').addEventListener('change', async function(e) {
      var f = e.target.files[0]; if (!f) return;
      try {
        var obj = JSON.parse(await f.text());
        if (!obj || !Array.isArray(obj.projects)) throw new Error('备份格式无效');
        Store.writeAll(obj); refresh(); statusMsg('项目备份已恢复');
      } catch (err) { statusMsg('恢复失败：' + err.message); }
      e.target.value = '';
    });
    $('cmp-print').addEventListener('click', function() { window.print(); });
    $('cmp-ai-extract').addEventListener('click', async function() {
      var p = Store.getActive();
      if (!p.articles.length) { statusMsg('请先添加至少 1 篇论文'); return; }
      if (!confirm('将基于所选论文的摘要/笔记/证据调用 DeepSeek API 提取 ' + p.articles.length + ' 篇文献的结构化指标，是否继续？')) return;
      statusMsg('正在提取…');
      try {
        var metrics = getMetrics(p);
        for (var i = 0; i < p.articles.length; i++) {
          var extracted = await AI.extractForArticle(p.articles[i], metrics);
          Object.keys(extracted).forEach(function(mid) {
            if (extracted[mid].value) Store.setCell(p, p.articles[i].id, mid, extracted[mid]);
          });
        }
        refresh(); statusMsg('AI 提取完成（已标注待核验）');
      } catch (err) { statusMsg('AI 提取未完成：' + err.message); }
    });
  }

  fetch('assets/search-index.json').then(function(r) { return r.json(); }).then(function(d) {
    allArticles = d.articles || [];
    var dl = $('cmp-article-options');
    if (dl) dl.innerHTML = allArticles.map(function(a) { return '<option value="' + esc(a.title_zh || a.title_en) + '">'; }).join('');
  }).catch(function() {});

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function() { bind(); refresh(); });
  else { bind(); refresh(); }
})();
