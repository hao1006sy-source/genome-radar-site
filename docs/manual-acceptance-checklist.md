# Genome Radar V2.0 RC 人工浏览器验收清单 (`docs/manual-acceptance-checklist.md`)

## 一、启动本地 HTTP 服务（在普通浏览器中验收）

在项目根目录 `C:\Users\31764\.gemini\antigravity\scratch\genome-radar-site` 打开终端，运行：

```powershell
python -m http.server 8080
```

然后在浏览器访问：`http://127.0.0.1:8080/index.html`（移动端验收可在 Chrome/Edge DevTools 中切换 `390×844` 与 `768×1024` 视口）。

## 二、人工验收检查表

| 用例 | 页面 URL | 操作步骤 | 预期结果 | 实际结果 | 状态 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1. 首页工作台 | `/index.html` | 查看统计栏、推荐列表、本周发现与任务恢复 | 统计显示 193 去重文献；推荐显示具体匹配依据；无控制台报错 | _待填写_ | `PENDING` |
| 2. 布尔搜索 | `/search.html` | 输入 `"Rubus hirsutus" AND T2T`、`maize OR rice`、`maize NOT rice` | 结果准确过滤，与筛选器/URL 参数兼容 | _待填写_ | `PENDING` |
| 3. 书目导出 | `/library.html` | 点击「导出 BibTeX」与「导出 RIS」 | 下载 `.bib` 与 `.ris` 文件，可被 Zotero 正常导入 | _待填写_ | `PENDING` |
| 4. 精读证据 | `/deep-read.html` | 添加一条带页码与 Figure 编号的证据，刷新页面并测试删除 | 刷新后证据保留，点击「删除」后移除 | _待填写_ | `PENDING` |
| 5. 移动端适配 | `/index.html` (390×844) | 检查导航、卡片与搜索框 | 无异常横向溢出，按钮可点击 | _待填写_ | `PENDING` |
