/* 在每期个人专刊中展示持续更新的常规周报文献。 */
(function () {
  'use strict';
  var tools = document.querySelector('.topbar .tools');
  if (!tools) return;

  var button = document.createElement('button');
  button.type = 'button';
  button.textContent = '周报文献';
  button.setAttribute('aria-haspopup', 'dialog');
  tools.insertBefore(button, tools.firstChild);

  var dialog = document.createElement('div');
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-label', '周报文献');
  dialog.className = 'gr-weekly-dialog';
  dialog.hidden = true;
  var panel = document.createElement('div');
  panel.className = 'gr-weekly-panel';
  var heading = document.createElement('h2');
  heading.textContent = '周报文献';
  var close = document.createElement('button');
  close.type = 'button';
  close.textContent = '关闭';
  close.setAttribute('aria-label', '关闭周报文献');
  var summary = document.createElement('p');
  var list = document.createElement('div');
  panel.append(heading, close, summary, list);
  dialog.appendChild(panel);
  document.body.appendChild(dialog);

  var style = document.createElement('style');
  style.textContent = '.gr-weekly-dialog[hidden]{display:none}.gr-weekly-dialog{position:fixed;inset:0;z-index:1000;background:rgba(15,32,23,.65);padding:16px;overflow:auto}.gr-weekly-panel{max-width:900px;margin:0 auto;background:#fffdf8;color:#1b1f22;border-radius:10px;padding:22px;min-height:200px}.gr-weekly-panel>button{float:right;background:#173e2d;color:white;border:0;border-radius:5px;padding:7px 15px;cursor:pointer}.gr-weekly-panel h2{margin:0 0 8px}.gr-weekly-panel h3{margin:24px 0 8px;color:#173e2d}.gr-weekly-panel ol{margin:0;padding-left:26px}.gr-weekly-panel li{margin:8px 0;line-height:1.5}.gr-weekly-panel a{color:#173e2d}.gr-weekly-panel small{display:block;color:#606b62}';
  document.head.appendChild(style);

  function shut() {
    dialog.hidden = true;
    button.focus();
  }
  close.addEventListener('click', shut);
  dialog.addEventListener('click', function (event) { if (event.target === dialog) shut(); });
  document.addEventListener('keydown', function (event) {
    if (!dialog.hidden && event.key === 'Escape') shut();
  });

  var loaded = false;
  button.addEventListener('click', async function () {
    dialog.hidden = false;
    close.focus();
    if (loaded) return;
    summary.textContent = '正在读取周报文献…';
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 10000);
    try {
      var response = await fetch('../../assets/search-index.json', { signal: controller.signal });
      if (!response.ok) throw new Error('周报索引读取失败');
      var data = await response.json();
      var articles = (Array.isArray(data.articles) ? data.articles : []).filter(function (article) {
        return /^\d{4}-\d{2}-\d{2}$/.test(article.issue || '') && article.source_type !== 'personal_supplement';
      });
      articles.sort(function (a, b) {
        return b.issue.localeCompare(a.issue) || (a.article_number || 0) - (b.article_number || 0);
      });
      summary.textContent = '已收录 ' + articles.length + ' 篇周报文献，随每期周报自动更新。';
      var groups = new Map();
      articles.forEach(function (article) {
        if (!groups.has(article.issue)) groups.set(article.issue, []);
        groups.get(article.issue).push(article);
      });
      groups.forEach(function (items, issue) {
        var title = document.createElement('h3');
        title.textContent = issue + ' 周报 · ' + items.length + ' 篇';
        var ol = document.createElement('ol');
        items.forEach(function (article) {
          var li = document.createElement('li');
          var link = document.createElement('a');
          var path = article.article_url || (article.issue + '/index.html?article=' + article.article_number);
          link.href = '../../' + path.replace(/^\/+/, '');
          link.textContent = article.title_zh || article.title_en || article.doi || '查看文献';
          var meta = document.createElement('small');
          meta.textContent = [article.journal, article.primary_species, article.review_status === "pending" ? "分类待复核" : article.primary_topic].filter(Boolean).join(' · ');
          li.append(link, meta);
          ol.appendChild(li);
        });
        list.append(title, ol);
      });
      loaded = true;
    } catch (error) {
      summary.textContent = '周报文献加载失败，请稍后重试。';
    } finally {
      clearTimeout(timer);
    }
  });
})();
