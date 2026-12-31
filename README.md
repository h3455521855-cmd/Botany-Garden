# Botany Garden · 植物学互动复习室

## [▶ 在线体验植物学闯关](https://botany-garden-demo-7c589a4.deed.page/)

[查看作品展示 PDF](docs/Botany-Garden.pdf) · [下载单文件离线版](https://github.com/h3455521855-cmd/Botany-Garden/raw/refs/heads/main/docs/Botany-Garden.html) · [打开我的收藏](https://botany-garden-demo-7c589a4.deed.page/#stars)

**手机上直接点「在线体验」，无需登录或下载 ZIP。** 进入后点图上的字母作答。如果聊天软件内打不开，请复制链接到 Safari 或 Chrome。

电脑上想离线练习，下载上方的 HTML 文件，用 Edge 或 Chrome 打开即可。收藏、错题和进度保存在当前浏览器内，在线版与离线版各自保存。

[![点击进入植物学闯关，温室旁的向日葵与植物园小径](garden.webp)](https://botany-garden-demo-7c589a4.deed.page/)

从一幅没有标注的植物图开始。答题后可以对照原图查看结构名称，再到错题本里重练。

| 根尖分区 | 叶的外形 | 花的结构 | 桃的剖面 |
|:---:|:---:|:---:|:---:|
| ![根尖](docs/figure-1.svg) | ![叶](docs/figure-2.svg) | ![花](docs/figure-3.svg) | ![桃](docs/figure-4.svg) |

## 一分钟体验

1. 在「看图识别」中，点图上的字母或下方选项。提交后可以查看图注和标注位置。
2. 切换到「术语配对」「顺序拼图」或「图注填空」。答错的题进入「错题本」，答对后自动移出。
3. 打开[花的结构图](https://botany-garden-demo-7c589a4.deed.page/#read/unit1/1)，点「收藏」，再从「我的收藏」中找回这张图。电脑上按 **/** 搜索术语，用方向键翻页。
4. 打开「记忆卡片」，先回忆再翻卡，把不熟悉的内容标为「待巩固」。每答对 5 道不同的闯关题，可点亮一幅植物插画。

开源版包含 2 个单元、4 张原创示意图、16 张记忆卡和 52 道练习。图版用于识别结构，绘制比例经过简化。课程版使用的教学课件、原文题库与个人学习记录均未收录。

## 运行与验证

[下载开源版源码 ZIP](https://github.com/h3455521855-cmd/Botany-Garden/archive/refs/heads/main.zip)，解压后打开 **index.html**。需要在本机测试离线缓存时，在仓库根目录运行以下命令，然后访问 [本地页面](http://localhost:8000/)。

~~~sh
python -m http.server 8000 --bind 127.0.0.1
~~~

网站可由任意静态服务器托管。使用 HTTPS 或 localhost 时，可从手机分享菜单选择「保存到本机」。学习进度保存在当前浏览器的本地存储中，清除站点数据会删除记录。不同设备之间不会自动同步。

使用 Node.js 18 或更新版本，依次测试源码、生成单文件版并验证打包后的练习与收藏功能。

~~~sh
node test/smoke.cjs
node test/standalone.cjs
node test/smoke.cjs --portable
~~~

## 添加图版

在 data.js 的 lessons 里复制一个页面对象，更新标题、搜索词、排序题和 SVG 图形。画布大小为 720 × 540。每张图在 points 里按排序题的正确顺序写入 4 行，每行包含目标横纵坐标、术语、标记横纵坐标和观察线索。示例可参考第一张根尖图。

脚本用同一组标注生成图版、卡片与四种练习。修改图版后运行以下命令，刷新本页预览图并验证题目。内容直接参与网页渲染，仅使用可信且有权发布的材料。

~~~sh
node test/export.cjs
node test/smoke.cjs
node test/standalone.cjs
node test/smoke.cjs --portable
~~~

| 文件 | 用途 |
|---|---|
| index.html 和样式表 | 页面布局及手机适配 |
| data.js | 图版、标注、检索数据与卡片 |
| app.js | 阅读器、搜索、收藏与复习进度 |
| game.js | 出题、判分、错题回顾与图鉴 |
| touch.js、offline.js | 分享与按需离线缓存 |

## English

[Play in your browser](https://botany-garden-demo-7c589a4.deed.page/) · [Project PDF](docs/Botany-Garden.pdf) · [Offline HTML](https://github.com/h3455521855-cmd/Botany-Garden/raw/refs/heads/main/docs/Botany-Garden.html)

Botany Garden is a Chinese-language, browser-based plant anatomy study tool. Explore four original diagrams, review 16 flashcards and practise with 52 identification, matching, sequencing and fill-in questions. Missed items go into a retry list.

On mobile, tap the play link. On desktop, you can also download the standalone HTML file and open it offline. No installation or account is required. Online and offline progress are stored separately in your browser. The public demo includes its own diagrams and exercises and excludes the classroom slide collection.

Run **node test/smoke.cjs** to check the main interactions. To add material, edit the lessons in **data.js** and rebuild the diagram previews with **node test/export.cjs**.

## License

[MIT](LICENSE) · Botany Garden contributors
