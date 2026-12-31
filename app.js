"use strict";
const { db, names, nums, decks, units, qa, fix } = DATA,
  ids = Object.keys(db),
  $ = (s) => document.querySelector(s),
  main = $("main"),
  finder = $("#finder"),
  zoom = $("#zoom");
const paths = {
  book: "M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21",
  cards: "M5 9H19Q21 9 21 11V20Q21 22 19 22H5Q3 22 3 20V11Q3 9 5 9ZM5 5.5H19M8 2H16",
  fix: "M13 3H5Q3 3 3 5V19Q3 21 5 21H19Q21 21 21 19V12M8 16L12 15 22 5 19 2 9 12Z",
  star: "M6 3H18Q19 3 19 5V21L12 16.5 5 21V5Q5 3 6 3Z",
  find: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16L21 21",
  grid: "M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z",
  list: "M3 5H4M8 5H21M3 12H4M8 12H21M3 19H4M8 19H21",
  file: "M5 3H14L20 9V21H5ZM14 3V9H20M9 13H16M9 17H14",
  stack: "M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17",
  close: "M5 5L19 19M5 19L19 5",
  zoom: "M3 9V3H9M15 3H21V9M3 15V21H9M15 21H21V15",
  check: "M3 12L9 18L21 5",
  alert: "M22 12A10 10 0 1 1 2 12 10 10 0 1 1 22 12M12 7V13M12 17V17.1",
  shuffle: "M3 6H6C10 6 14 18 18 18H21M3 18H6C10 18 14 6 18 6H21M18 3L21 6 18 9M18 15L21 18 18 21",
};
const ic = (n, filled = false) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`;
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const nav = [
  ["garden", "互动闯关", "sprout"],
  ["home", "章节总览", "book"],
  ["cards", "记忆卡片", "cards"],
  ...(fix.length ? [["fix", "图版勘误", "fix"]] : []),
  ["stars", "我的收藏", "star"],
];
let state = { read: {}, last: "", marks: [], rating: {}, layout: "grid", resume: {} },
  memoryOnly = false;
try {
  Object.assign(
    state,
    JSON.parse(localStorage.getItem("botany-garden-v1:" + location.pathname) || "{}"),
  );
} catch {
  memoryOnly = true;
}
function save() {
  try {
    localStorage.setItem("botany-garden-v1:" + location.pathname, JSON.stringify(state));
  } catch {
    memoryOnly = true;
  }
}
let timer;
function tell(t) {
  let n = $("#toast");
  n.textContent = t;
  n.className = "show";
  clearTimeout(timer);
  timer = setTimeout(() => (n.className = ""), 1800);
}
const chap = names.map((name, i) => ({
    pages: ids.filter((k) => db[k].c === i),
    cards: qa.map((q, j) => j).filter((j) => db[qa[j][0]].c === i),
    name,
  })),
  short = names;
const count = (a) => a.filter((k) => state.read[k]).length,
  percent = (a, b) =>
    a === b ? "100%" : a > 0 && a / b < 0.01 ? "<1%" : Math.floor((a * 100) / b) + "%",
  track = (a, b) => `<div class="track"><div style="width:${(100 * a) / b}%"></div></div>`;
const btn = (a, t, icon = "", cl = "") =>
  `<button type="button" data-do="${a}" class="btn ${cl}">${icon ? ic(icon) : ""}${t}</button>`;
const go = (k, t, cls = "jump") => `<a href="#read/${k}" class="${cls}">${t}</a>`,
  plate = (i) =>
    `<div class="plate" aria-hidden="true" style="background-position:${(i % 3) * 50}% ${Math.floor(i / 3) * 50}%"></div>`,
  num = (k) => k.split("/")[1],
  dk = (k) => k.split("/")[0],
  label = (k) => decks[dk(k)] + " · 第 " + num(k) + " 页",
  topic = (k) => units[db[k].u][2];
const head = (title, p) => `<div class="head"><h1>${title}</h1><p>${p}</p></div>`;
const headline = (i) => nums[i] + " · " + short[i];
function home() {
  let total = count(ids),
    layout = state.layout;
  return `<div class="hero"><div><h1>植物学<i>Botany</i></h1>
<div class="meta"><span>${ic("stack")}${Object.keys(decks).length} 个单元</span><b></b><span>${ic("file")}${ids.length} 张图版</span><b></b><span>${ic("cards")}${qa.length} 张记忆卡</span></div>
<div class="row">${go(state.last || ids[0], ic("book") + (state.last ? "继续复习" : "开始复习"), "btn solid")}
<div class="progress"><div class="spaced"><span>总复习进度</span><strong>${esc(percent(total, ids.length))}</strong></div>${track(total, ids.length)}</div></div></div></div>
<div class="spaced section"><div class="row"><h2>章节目录</h2><span class="small">共 ${names.length} 个章节</span></div><div class="tog">${["grid", "list"].map((l, i) => `<button aria-label="${i ? "列表" : "网格"}视图" data-do="view:${l}" class="${l === layout ? "on" : ""}">${ic(l)}</button>`).join("")}</div></div>
<div class="grid ${layout === "list" ? "list" : ""}">${chap
    .map(({ pages, cards, name }, i) => {
      let n = count(pages),
        m = pages.length;
      return go(
        state.resume[i] || pages[0],
        `${plate(i)}<span class="tag">${nums[i]}</span><h3 class="cap">${name}</h3><div class="small">${m} 张图版<b>·</b>${cards.length} 张记忆卡</div><div class="pct" title="已读 ${n} / ${m} 页">${track(n, m)}${esc(percent(n, m))}</div>`,
        "tile",
      );
    })
    .join("")}</div><p class="note">本版使用原创示意图。点击图版可放大，下方有本页自测。</p>`;
}
function correction(j, linked = true) {
  let [ks, title, quote, s, src] = fix[j];
  return `<article class="panel fix" id="e${j}"><div class="minor brown">${ic("fix")}　${headline(db[ks[0]].c)} · ${label(ks[0])}</div><h3>${title}</h3><div class="quote"><span class="small">图注　</span>${esc(quote)}</div><p><b class="brown">核对说明　</b>${s}</p><div class="refs small">依据　${src.map(([t, u]) => `<a target="_blank" rel="noopener noreferrer" href="${esc(u)}">${t}</a>`).join("")}</div>${linked ? `<div class="row">${ks.map((k, i) => go(k, i ? label(k) : "查看原页")).join("")}</div>` : ""}</article>`;
}
function filters(where, c) {
  return `<div class="chips">${["全部", ...short].map((n, i) => `<a href="#${where}/${i - 1}" class="chip ${c === i - 1 ? "on" : ""}">${n}</a>`).join("")}</div>`;
}
function errata(c) {
  return (
    head(
      "图版勘误",
      "共 " + fix.length + " 条。保留图版原句，另列更正和适用范围，点击依据可查看资料。",
    ) +
    filters("fix", c) +
    `<div class="stack">${fix.map((f, j) => (c < 0 || f[0].some((k) => db[k].c === c) ? correction(j) : "")).join("")}</div>`
  );
}
function markBtn(k) {
  let ok = state.marks.includes(k);
  return `<button class="btn ${ok ? "saved" : ""}" data-do="star:${k}">${ic("star", ok)}${ok ? "已收藏" : "收藏"}</button>`;
}
function favorites(c) {
  let ms = state.marks.filter((k) => c === -1 || db[k].c === c);
  return (
    head("我的收藏", "已收藏 " + state.marks.length + " 张图版，按收藏时间倒序排列。") +
    filters("stars", c) +
    (ms.length
      ? `<div class="stack">${ms.map((k) => `<div class="spaced panel"><div>${go(k, `<h3>${topic(k)}</h3><div class="small">${label(k)}</div>`, "")}</div>${markBtn(k)}</div>`).join("")}</div>`
      : `<div class="empty panel">${ic("star")}<h3>还没有收藏的图版</h3><p class="small">阅读时点击「收藏」，即可在这里重温原页。</p><a class="btn" href="#home">浏览章节</a></div>`)
  );
}
let current = "",
  dirOpen = false;
function read(k) {
  let { c, u, fix: notes, qa: questions } = db[k],
    pages = chap[c].pages,
    idx = ids.indexOf(k),
    deck = dk(k),
    max = ids.filter((x) => dk(x) === deck).length;
  state.read[k] = true;
  state.last = k;
  state.resume[c] = k;
  save();
  current = k;
  return `<div class="spaced crumb"><div class="row"><a href="#home">章节目录</a><span> / </span><strong>${headline(c)}</strong></div><div class="row">${btn("toc", "目录", "list", "mobileOnly compact")}${btn("quiz:" + c, "本章自测", "cards", "compact")}</div></div>
<div class="reader"><aside class="panel toc ${dirOpen ? "show" : ""}">${names.map((n, i) => `<details ${c === i ? "open" : ""}><summary>${headline(i)}</summary>${units.map(([m, id, t], j) => (m !== i ? "" : go(id, `${t}<small>${state.read[id] ? "✓ " : ""}P${num(id)}</small>`, u === j ? "on" : ""))).join("")}</details>`).join("")}</aside>
<div class="study"><section class="panel sheet"><div class="spaced"><div><div class="minor">${label(k)}</div><h2>${topic(k)}</h2></div><div class="row">${markBtn(k)}${btn("zoom", "放大", "zoom")}</div></div>
${notes.length ? `<button class="flag" data-do="notes">${ic("alert")} 本页涉及 ${notes.length} 条勘误 · 查看核对说明</button>` : ""}
<button class="slide" data-do="zoom"><img src="${plateURL(k)}" alt="${label(k)}，点击放大"></button>
<div class="spaced pager">${idx ? go(ids[idx - 1], "上一页", "btn") : '<button class="btn" disabled>上一页</button>'}<form id="jump" class="row"><input type="number" min="1" max="${max}" required aria-label="输入图版页码" value="${num(k)}"><span>/ ${max}</span><button class="btn">跳转</button></form>${idx < ids.length - 1 ? go(ids[idx + 1], "下一页", "btn solid") : '<a href="#home" class="btn solid">完成</a>'}</div></section>
${db[k].text ? `<details class="panel printtext"><summary>本页文字</summary><p class="small">文字与图中标注对应。</p><p>${esc(db[k].text)}</p></details>` : ""}
${notes.map((j) => correction(j, false)).join("")}
${questions.length ? `<section class="panel"><h3>本页自测</h3>${questions.map((j) => `<details><summary>${qa[j][1]}</summary><p class="answer">${esc(qa[j][2])}</p></details>`).join("")}</section>` : ""}
<div class="spaced small"><span>本章已读 ${count(pages)} / ${pages.length} 页</span>${btn("unread", "标为未读", "", "compact")}</div></div></div>`;
}

const allQ = qa.map((_, j) => j),
  again = () => allQ.filter((j) => state.rating[j] === "again"),
  mastered = (a) => a.filter((j) => state.rating[j] === "ok").length;
let run = null;
function cards() {
  let a = again();
  return (
    head("记忆卡片", "先回忆，再翻看图注。自评结果会保存在当前浏览器。") +
    `<div class="spaced panel"><div><h3>已掌握 ${mastered(allQ)} / ${qa.length}</h3><div class="minor">待巩固 ${a.length} 张</div>${track(mastered(allQ), qa.length)}</div><div class="row">${a.length ? btn("quiz:again", "再练一次") : ""}${btn("quiz:all", "随机 10 张", "shuffle", "solid")}</div></div><div class="deck">${chap.map((ch, c) => `<button class="panel link" data-do="quiz:${c}">${plate(c)}<div class="minor">${nums[c]}</div><h3>${ch.name}</h3><div class="small">已掌握 ${mastered(ch.cards)} / ${ch.cards.length} 张</div></button>`).join("")}</div>`
  );
}
function quiz(t) {
  let a = t === "again" ? again() : t === "all" ? allQ.slice() : chap[t].cards.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const r = Math.floor(Math.random() * (i + 1));
    [a[r], a[i]] = [a[i], a[r]];
  }
  run = { t, a: t === "all" ? a.slice(0, 10) : a, pos: 0, reveal: false };
  if (location.hash === "#test") render();
  else location.hash = "test";
}
function test() {
  if (!run) return cards();
  let { t, a, pos, reveal } = run;
  let h = `<div class="narrow"><div class="spaced head"><a class="textlink" href="#cards">结束本轮</a><span>${Math.min(pos + 1, a.length)} / ${a.length} 张</span></div>${track(pos, a.length)}`;
  if (pos === a.length) {
    let m = mastered(a);
    return (
      h +
      `<div class="panel flash">${plate(8)}<h2>本轮已完成</h2><p>已掌握 ${m} 张　待巩固 ${a.length - m} 张</p><br><div class="controls">${m < a.length ? btn("retry", "重练本轮待巩固项", "", "solid") : ""}${btn("quiz:" + (t === "again" ? "all" : t), "再来一轮")}<a class="btn" href="#cards">选择章节</a></div></div></div>`
    );
  }
  let j = a[pos],
    [k, q, ans] = qa[j];
  return (
    h +
    `<section class="panel flash"><div class="minor">${headline(db[k].c)}　·　${reveal ? "图注" : "回忆自测"}</div><h2>${q}</h2>${reveal ? `<p class="answer">${esc(ans)}</p>${go(k, ic("book") + label(k) + (db[k].fix.length ? " · 含勘误" : ""))}<p class="small">按自己的回忆结果选择</p>` : btn("flip", "查看图注", "book", "solid")}</section><div class="controls">${reveal ? btn("rate:again", "待巩固") + btn("rate:ok", "已掌握", "check", "solid") : btn("skip", "跳过本题")}</div></div>`
  );
}
function find() {
  finder.innerHTML = `<div class="spaced searchbar">${ic("find")}<input type="search" placeholder="搜索图注、记忆卡或勘误" aria-label="输入关键词"><button data-do="dismiss" class="close" aria-label="关闭">${ic("close")}</button></div><div id="results"></div>`;
  finder.showModal();
  let inp = $("#finder input");
  inp.focus();
  inp.oninput = () => results(inp.value);
  results("");
}
const norm = (s) => s.toLowerCase().replaceAll(/\s/g, "");
let found = [];
function results(q) {
  let r = $("#results"),
    s = norm(q);
  if (!s) {
    r.innerHTML =
      '<div class="minor">常用关键词</div><div class="chips">' +
      Object.values(db)
        .map((p) => p.keyword)
        .map((t) => `<button data-do="word:${t}" class="chip">${t}</button>`)
        .join("") +
      '</div><p class="small">试试搜索「根冠」「花药」或「种子」。</p>';
    return;
  }
  found = [];
  for (let k of ids) {
    let d = db[k],
      match = d.fix.find((j) => norm(fix[j].slice(1, 4).join(" ")).includes(s)),
      card = d.qa.find((j) => norm(qa[j][1]).includes(s)),
      pos = norm(d.text).indexOf(s);
    if (pos < 0 && match === undefined && card === undefined && !norm(topic(k)).includes(s)) continue;
    let txt =
      pos >= 0
        ? d.text
        : match !== undefined
          ? fix[match][3]
          : card !== undefined
            ? qa[card][1]
            : topic(k);
    found.push({
      k,
      txt,
      priority: match !== undefined ? 0 : pos >= 0 ? 1 : card !== undefined ? 2 : 3,
    });
  }
  found.sort((a, b) => a.priority - b.priority);
  r.innerHTML =
    `<div class="minor">找到 ${found.length} 页${found.length ? " · 摘录仅用于定位，以原页排版为准" : "，试试更短的关键词"}</div>` +
    found
      .map(({ k, txt, priority }) => {
        let a = txt.replaceAll(/\s/g, ""),
          i = a.toLowerCase().indexOf(s),
          chunk =
            i < 0
              ? esc(a.slice(0, 74))
              : (i > 26 ? "…" : "") +
                esc(a.slice(Math.max(0, i - 26), i)) +
                "<mark>" +
                esc(a.slice(i, i + s.length)) +
                "</mark>" +
                esc(a.slice(i + s.length, i + s.length + 50)) +
                (i + s.length + 50 < a.length ? "…" : "");
        return go(
          k,
          `<div class="small">${label(k)} ${db[k].fix.length ? '<b class="brown"> · 含勘误</b>' : ""}</div><b>${topic(k)}</b><p>${priority === 0 && !norm(db[k].text).includes(s) ? "核对说明 · " : priority === 2 ? "自测题 · " : ""}${chunk}</p>`,
          "result",
        );
      })
      .join("");
}
function enlarge() {
  zoom.innerHTML = `<div class="spaced"><span>${label(current)}</span><div class="row">${btn("scale", "放大")}<button class="close" aria-label="关闭" data-do="dismiss">${ic("close")}</button></div></div><div id="canvas"><img src="${plateURL(current)}" alt="图版" data-do="scale"></div>`;
  zoom.showModal();
}
function render() {
  let [tab, a, b] = location.hash.slice(1).split("/"),
    k = a + "/" + b,
    c = /^\d+$/.test(a) && Number(a) < chap.length ? Number(a) : -1;
  if (!tab) tab = "garden";
  current = "";
  let page =
    tab === "garden"
      ? garden()
      : tab === "read" && Object.hasOwn(db, k)
        ? read(k)
        : tab === "cards"
          ? cards()
          : tab === "test"
            ? test()
            : tab === "fix"
              ? errata(c)
              : tab === "stars"
                ? favorites(c)
                : home();
  let active = tab === "test" ? "cards" : nav.some(([key]) => key === tab) ? tab : "home";
  $("nav").innerHTML = nav
    .map(([t, s, i]) => `<a class="${t === active ? "on" : ""}" href="#${t}">${ic(i)}${s}</a>`)
    .join("");
  main.innerHTML = page;
  document.title = (current ? label(current) : nav.find((v) => v[0] === active)[1]) + " · 植物学复习室";
  if (current) {
    $("#jump").onsubmit = (e) => {
      e.preventDefault();
      location.hash = "read/" + dk(k) + "/" + Number($("#jump input").value);
    };
    $(".toc").scrollTop = Math.max(0, $(".toc .on").offsetTop - 185);
  }
  $("footer span").textContent = memoryOnly
    ? "浏览器未开启存储，记录仅本次有效"
    : "复习记录保存在当前浏览器";
}
function closeAll() {
  finder.close();
  zoom.close();
}
document.addEventListener("click", (e) => {
  if (e.target === finder || e.target === zoom) {
    closeAll();
    return;
  }
  if (e.target.closest('a[href^="#"]')) {
    closeAll();
    dirOpen = false;
    $(".toc")?.classList.remove("show");
    return;
  }
  let el = e.target.closest("[data-do]");
  if (!el) return;
  let [action, val] = el.dataset.do.split(":");
  switch (action) {
    case "view":
      state.layout = val;
      save();
      render();
      break;
    case "toc":
      dirOpen = !dirOpen;
      $(".toc").classList.toggle("show", dirOpen);
      if (dirOpen) $(".toc").scrollTop = $(".toc .on").offsetTop - $(".toc").offsetTop - 100;
      break;
    case "star":
      let active = state.marks.includes(val);
      state.marks = active ? state.marks.filter((x) => x !== val) : [val, ...state.marks];
      save();
      if (current) el.outerHTML = markBtn(val);
      else render();
      tell(active ? "已取消收藏" : "已加入我的收藏");
      break;
    case "unread":
      delete state.read[current];
      save();
      location.hash = "home";
      tell("已标为未读");
      break;
    case "notes":
      $(".fix").scrollIntoView({ behavior: "smooth", block: "center" });
      break;
    case "zoom":
      enlarge();
      break;
    case "scale":
      let big = $("#canvas").classList.toggle("big");
      $("#zoom .btn").textContent = big ? "适应屏幕" : "放大";
      break;
    case "dismiss":
      closeAll();
      break;
    case "word":
      $("#finder input").value = val;
      results(val);
      break;
    case "quiz":
      quiz(val);
      break;
    case "retry":
      run.a = run.a.filter((j) => state.rating[j] === "again");
      run.pos = 0;
      run.reveal = false;
      render();
      break;
    case "flip":
      run.reveal = true;
      render();
      break;
    case "rate":
    case "skip":
      state.rating[run.a[run.pos]] = val || "again";
      save();
      run.pos++;
      run.reveal = false;
      render();
      window.scrollTo(0, 0);
      break;
  }
});
document.addEventListener("keydown", (e) => {
  if (finder.open || zoom.open || document.getElementById("guide").open || e.target.tagName === "INPUT")
    return;
  if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") || e.key === "/") {
    e.preventDefault();
    find();
  }
  if (current && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
    let k = ids[ids.indexOf(current) + (e.key === "ArrowLeft" ? -1 : 1)];
    if (k) location.hash = "read/" + k;
  }
});
$("#find").innerHTML = ic("find") + "<span>搜索图版</span><kbd>⌘ K</kbd>";
if (!/Mac|iPhone|iPad/.test(navigator.platform)) $("kbd").textContent = "Ctrl K";
$("#find").onclick = find;
window.addEventListener("hashchange", () => {
  closeAll();
  dirOpen = false;
  render();
  window.scrollTo(0, 0);
});
