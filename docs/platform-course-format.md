# 课程网站平台：课程格式说明（运行库 1.3）

本文件说明一门课程在“课程网站平台”中的存放格式。弹性力学课程网站于 2026-11-13 按此格式整理（规划中的阶段 0），以后新建课程沿用同一格式。

## 1. 课程文件夹

```
course.json          课程信息与运行库版本
outline.json         页面顺序、侧栏章节名称
pages/<页面>.html     页面设置 + 正文
assets/              本课程的图片、示例图、章节脚本、互动卡片
runtime/<版本>/       冻结的运行库（页面骨架、共用样式脚本、MathJax）
tools/build_course.py 发布程序
预览网站.cmd / 发布网站.cmd  双击使用的预览、发布入口
dist/                生成的网站（每次清空重建，勿改）
```

## 2. course.json

| 字段 | 含义 |
|------|------|
| `code` | 课程代码，今后用作网址 `/courses/<code>/` |
| `name` / `nameEn` | 课程中英文名称，显示在页面左上角 |
| `runtime` | 使用的运行库版本，如 `"1.3"` |
| `access` | 访问范围，`"enrolled"` 表示仅校内选课学生（平台上线后生效） |
| `brand` | 校徽、学院标志图片及替代文字 |
| `footer` | 页脚文字 |
| `graphData` | 知识网络数据文件 |
| `publish` | 需要随网站一起发布的目录（运行库自动包含；页面直接引用的其他文件自动复制） |
| `links` | 顶栏的外部入口（运行库 1.2 起），如课程作业、课程讨论：`{"id", "label", "url", "localUrl"}`。`url` 用于正式网站，`localUrl` 只在本机预览时使用；两者都留空则不显示该入口。课程网站与作业系统、论坛之间只通过这里的链接相连。运行库 1.3 起，入口还可以写 `sectionUrl` / `sectionLocalUrl` 地址模板（`{anchor}` 换成“页面#小节编号”，`{title}` 换成小节标题），每节标题下就会出现“讨论本节”；不写则不显示 |

## 3. outline.json

`pages` 数组按显示顺序列出页面：

| 字段 | 含义 |
|------|------|
| `file` | 页面文件名，同时对应 `pages/` 下的正文文件 |
| `nav` | 侧栏中的章节名称 |
| `navIntro` | 可选，侧栏第一项指向导入部分（如第 1 章的“弹性力学”） |
| `navAttrs` | 可选，侧栏章节块的附加属性 |

各节目录不需要手写：发布程序取正文中每个 `<h2>` 所在 `<section>` 的 `id` 和标题文字生成。

## 4. 正文文件 pages/<页面>.html

文件开头是页面设置：

```
<!--page
{
  "title": "第 4 章 本构关系 | 弹性力学课程",
  "bodyClass": "docs-body chapter-page hooke-page university-course",
  "brand": {"href": "#hooke-intro", "ariaLabel": "返回第 4 章开头", "title": "第 4 章 本构关系"},
  "sidebarLabel": "课程目录",
  "math": {"tags": true, "tagPrefix": "4."},
  "styles": ["runtime:css/styles.css", "..."],
  "headScripts": [],
  "scripts": [{"src": "assets/js/course-graph-data.js", "defer": false}, "..."],
  "aiWelcome": "你好！我是弹性力学课程 AI 助教，……"
}
-->
```

- `runtime:` 开头的文件来自运行库；其余是课程自己的文件。课程文件未写 `?v=` 时，发布程序按文件内容自动加版本号，修改后浏览器会自动取新文件。
- `math.tagPrefix` 是本页公式编号前缀（MathJax 用）；`math.numberPrefix` 可单独指定自动编号的前缀（如附录的 `"1."`），未写时用 `tagPrefix`。`aiWelcome` 为 `null` 时该页不显示 AI 助教。
- 课程专属的页面数据（力学家时间线、学科关系、AI 助教角色设定）放在 `assets/js/course-content.js`，在 `scripts` 中排在 `runtime:js/app.js` 之前。

页面设置之后是正文，即页面 `<main>` 内的全部内容，沿用现有写法：

| 内容 | 写法 |
|------|------|
| 章节开头 | `<section id="…" class="doc-section doc-hero">` |
| 小节 | `<section id="…" class="doc-section">` + `<h2>编号 标题</h2>` |
| 行内 / 独立公式 | `\( \)`、`\[ \]` |
| 编号公式 | `\tag{#名称}`，同组写 `\tag{#名称.a}`、`\tag{#名称.b}`（得到 4.6a、4.6b） |
| 引用公式编号 | `式（{{eq:名称}}）`，可引用其他页面的公式 |
| 重点公式框 | `<div data-block="formula">`（大号：`formula-large`；公式与编号分列：`formula-textbook`） |
| 提示框 | `<div data-block="note">` |
| 示例图 | `<figure data-block="figure">` + `<img src="assets/chapterN/….svg">` + `<figcaption>` |
| 互动卡片 | `<iframe data-block="card" src="assets/interactive/<名称>/index.html" title="…">` |
| 例题 / 证明 / 拓展（可折叠） | `<details data-block="example">` + `<summary>标题</summary>` |
| 表格 | `<div data-block="table"><table class="lesson-table">` |

发布时：

- `\tag{#名称}` 按在本页出现的顺序编为“前缀 + 序号”，`{{eq:名称}}` 换成对应编号。插入、删除公式后编号和引用自动更新。仍可手写 `\tag{4.12}`，后面的自动编号接着它继续。
- `data-block="…"` 按运行库 `runtime.json` 中的 `blocks` 表换成对应的样式类（如 `formula` → `class="formula-panel"`），元素自己的 `class` 接在后面；未知的块名会在检查中报告。
- 其他元素仍可直接写 `class`，如章节专用的样式。

（平台编辑器上线后，这些写法对应编辑器“插入”菜单中的各类教学块。）

## 5. 互动卡片

每个卡片一个目录 `assets/interactive/<名称>/`，包含 `index.html`、`script.js`、`styles.css`（及专用图片）和说明文件 `card.json`：

```json
{"name": "polar-element", "title": "极坐标微元体的平衡", "version": 1,
 "entry": "index.html", "needsMathJax": true, "files": ["index.html", "script.js", "styles.css"]}
```

## 6. 运行库

`runtime/<版本>/` 发布后不再修改；`runtime.json` 列出其中的文件和来源。需要修改共用样式或脚本时，复制为新版本，在 `course.json` 中切换，生成后逐页核对。

| 版本 | 说明 |
|------|------|
| 1.0 | 由弹性力学网站提取（2026-11-13），内含部分弹性力学专属内容 |
| 1.1 | 去掉课程专属内容（时间线、AI 角色设定、封面背景图）；AI 头像移入运行库；新增 `blocks` 教学块对照表 |
| 1.2 | 顶栏入口（课程作业、课程讨论）改由 course.json 的 `links` 提供，运行库不再写死作业系统地址 |
| 1.3 | 每节标题下的“讨论本节”入口，由 `links` 中的 `sectionUrl` / `sectionLocalUrl` 地址模板提供 |

## 7. 发布程序

```bash
python tools/build_course.py          # 生成 dist/ 并检查
python tools/build_course.py --check  # 只检查，不生成
```

不熟悉命令行时，双击课程文件夹中的 `预览网站.cmd` 或 `发布网站.cmd`（生成、检查并打开 dist/）。

预览由 `tools/preview_server.py` 在后台提供：双击后窗口自动关闭；打开网页时如果正文、样式或运行库有改动，会先自动重新生成，所以改完正文刷新浏览器即可；正文写错导致生成失败时，浏览器中显示原因；一小时无人访问自动停止。再次双击时如果预览已在运行，只打开浏览器。

检查项：重复的 id、引用的文件是否存在、跨页和页内锚点是否存在、互动卡片是否有 `card.json`、公式名称是否重复、引用的公式名称是否存在、教学块名称是否有效。
