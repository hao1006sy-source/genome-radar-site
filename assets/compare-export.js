/* Genome Radar V2.1 · 对比矩阵科研导出模块 (CSV / Excel XML / Markdown / JSON) */
(function(global) {
  'use strict';

  function escCsv(val) {
    var s = String(val == null ? '' : val);
    // 防止 CSV 公式注入 (=, +, -, @)
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    if (/[",\r\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function escXml(val) {
    return String(val == null ? '' : val).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function toCSV(proj, metrics) {
    var header = ['指标'].concat((proj.articles || []).map(function(a) { return a.title_zh || a.title_en || a.id; }));
    var rows = [header.map(escCsv).join(',')];
    (metrics || []).forEach(function(m) {
      var row = [m.label];
      (proj.articles || []).forEach(function(a) {
        var c = proj.cells && proj.cells[a.id + '::' + m.id];
        row.push(c && c.value ? c.value : (c && c.missingReason ? c.missingReason : '未提取'));
      });
      rows.push(row.map(escCsv).join(','));
    });
    return '\uFEFF' + rows.join('\r\n');
  }

  function toMarkdown(proj, metrics) {
    var arts = proj.articles || [];
    var lines = ['# ' + (proj.name || '多文献对比矩阵'), '', '| 指标 | ' + arts.map(function(a) { return a.title_zh || a.title_en || a.id; }).join(' | ') + ' |'];
    lines.push('| :--- | ' + arts.map(function() { return ':---'; }).join(' | ') + ' |');
    (metrics || []).forEach(function(m) {
      var cols = arts.map(function(a) {
        var c = proj.cells && proj.cells[a.id + '::' + m.id];
        var val = (c && c.value) ? c.value : '未提取';
        return String(val).replace(/\|/g, '\\|').replace(/\n/g, ' ');
      });
      lines.push('| ' + m.label + ' | ' + cols.join(' | ') + ' |');
    });
    lines.push('', '## 参考文献', '');
    arts.forEach(function(a, i) {
      lines.push((i + 1) + '. ' + (a.title_zh || a.title_en) + (a.journal ? ' *' + a.journal + '*' : '') + (a.doi ? ' DOI: ' + a.doi : ''));
    });
    return lines.join('\n');
  }

  function sheetXml(name, tableRows) {
    var trs = tableRows.map(function(r) {
      return '<Row>' + r.map(function(cell) { return '<Cell><Data ss:Type="String">' + escXml(cell) + '</Data></Cell>'; }).join('') + '</Row>';
    }).join('');
    return '<Worksheet ss:Name="' + escXml(name) + '"><Table>' + trs + '</Table></Worksheet>';
  }

  function toExcelXML(proj, metrics) {
    var arts = proj.articles || [];
    var infoRows = [['ID', '中文标题', '英文标题', '期刊', '日期', 'DOI', '物种']];
    arts.forEach(function(a) {
      infoRows.push([a.id, a.title_zh, a.title_en, a.journal, a.publication_date, a.doi, a.primary_species]);
    });

    var matRows = [['指标'].concat(arts.map(function(a) { return a.title_zh || a.title_en || a.id; }))];
    var evRows = [['文献', '指标', '值', '原文证据', '页码', '图表', '核验状态']];
    var defRows = [['指标ID', '指标名称', '可数值比较', '单位']];

    (metrics || []).forEach(function(m) {
      defRows.push([m.id, m.label, m.comparable ? '是' : '否', m.unit || '']);
      var r = [m.label];
      arts.forEach(function(a) {
        var c = proj.cells && proj.cells[a.id + '::' + m.id];
        r.push(c && c.value ? c.value : '未提取');
        if (c && (c.value || c.evidenceQuote)) {
          evRows.push([a.title_zh || a.id, m.label, c.value || '', c.evidenceQuote || '', c.page || '', c.figure || '', c.verificationStatus || 'pending']);
        }
      });
      matRows.push(r);
    });

    return '<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?>' +
      '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' +
      sheetXml('文献信息', infoRows) + sheetXml('对比矩阵', matRows) + sheetXml('原始证据', evRows) + sheetXml('指标定义', defRows) +
      '</Workbook>';
  }

  var api = { toCSV: toCSV, toMarkdown: toMarkdown, toExcelXML: toExcelXML, escCsv: escCsv };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.GenomeCompareExport = api;
})(typeof window !== 'undefined' ? window : globalThis);
