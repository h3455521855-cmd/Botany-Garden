# Botany Garden · 植物学互动复习室

## [▶ 在线体验植物学闯关](https://botany-garden-demo-7c589a4.deed.page/)

**手机和电脑都能玩，无需下载。** 点击上方链接或下方图片，进入后点图上的字母作答。若应用内打不开，请用 Safari 或 Chrome 打开链接。

[![点击进入植物学闯关，温室旁的向日葵与植物园小径](garden.webp)](https://botany-garden-demo-7c589a4.deed.page/)

从一幅没有标注的植物图开始。答题后可以对照原图查看结构名称，再到错题本里重练。

| 根尖分区 | 叶的外形 | 花的结构 | 桃的剖面 |
|:---:|:---:|:---:|:---:|
| ![根尖](docs/figure-1.svg) | ![叶](docs/figure-2.svg) | ![花](docs/figure-3.svg) | ![桃](docs/figure-4.svg) |

## 一分钟体验

1. 在「看图识别」中，点图上的字母或下方选项。提交后可以查看图注和标注位置。
2. 切换到「术语配对」「顺序拼图」或「图注填空」。答错的题进入「错题本」，答对后自动移出。
3. 在「章节总览」里点开图版，放大细看，收藏难点。按 **/** 搜索术语，用方向键翻页。
4. 打开「记忆卡片」，先回忆再翻卡，把不熟悉的内容标为「待巩固」。每答对 5 道不同的闯关题，可点亮一幅植物插画。

开源版包含 2 个单元、4 张原创示意图、16 张记忆卡和 52 道练习。图版用于识别结构，绘制比例经过简化。课程版使用的教学课件、原文题库与个人学习记录均未收录。

## 运行与验证

**[下载开源版源码 ZIP](https://github.com/h3455521855-cmd/Botany-Garden/archive/refs/heads/main.zip)** · 适合电脑离线使用。手机请优先点击页面顶部的「在线体验植物学闯关」。

直接打开解压后的文件即可使用。需要在本机测试离线缓存时，在仓库根目录运行以下命令，然后访问 [本地页面](http://localhost:8000/)。

~~~sh
python -m http.server 8000 --bind 127.0.0.1
~~~

网站可由任意静态服务器托管。使用 HTTPS 或 localhost 时，可从手机分享菜单选择「保存到本机」。学习进度保存在当前浏览器的本地存储中，清除站点数据会删除记录。不同设备之间不会自动同步。

开发测试只需 Node.js 18 或更新版本。

~~~sh
node test/smoke.cjs
~~~

## 添加图版

在 data.js 的 lessons 里复制一个页面对象，更新标题、搜索词、排序题和 SVG 图形。画布大小为 720 × 540。每张图在 points 里按排序题的正确顺序写入 4 行，每行包含目标横纵坐标、术语、标记横纵坐标和观察线索。示例可参考第一张根尖图。

脚本用同一组标注生成图版、卡片与四种练习。修改图版后运行以下命令，刷新本页预览图并验证题目。内容直接参与网页渲染，仅使用可信且有权发布的材料。

~~~sh
node test/export.cjs
node test/smoke.cjs
~~~

| 文件 | 用途 |
|---|---|
| index.html 和样式表 | 页面布局及手机适配 |
| data.js | 图版、标注、检索数据与卡片 |
| app.js | 阅读器、搜索、收藏与复习进度 |
| game.js | 出题、判分、错题回顾与图鉴 |
| touch.js、offline.js | 分享与按需离线缓存 |

## English

[Play in your browser](https://botany-garden-demo-7c589a4.deed.page/) · No download required.

Botany Garden is a Chinese-language, browser-based plant anatomy study tool. Explore four original diagrams, review 16 flashcards and practise with 52 identification, matching, sequencing and fill-in questions. Missed items go into a retry list.

Download the ZIP, extract it and open **index.html** in a modern browser. No package installation or account is required. Progress stays in the current browser. The public demo includes its own diagrams and exercises and excludes the classroom slide collection.

Run **node test/smoke.cjs** to check the main interactions. To add material, edit the lessons in **data.js** and rebuild the diagram previews with **node test/export.cjs**.

## License

[MIT](LICENSE) · Botany Garden contributors
