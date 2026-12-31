"use strict";
Object.assign(paths, {
  sprout: "M12 21v-6C12 8 16 4 22 4c0 7-3 10-10 10M12 17C4 17 2 13 2 8c6 0 10 3 10 9M6 21h12",
  photo: "M3 4h18v16H3zM3 17l5-5 4 4 4-5 5 6M10 9a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
  pairs: "M8 8l3-3a5 5 0 0 1 7 7l-3 3M16 16l-3 3a5 5 0 0 1-7-7l3-3M9 15l6-6",
  seq: "M3 4h5v5H3zM16 15h5v5h-5zM12 6h6v5M12 18H6v-5M15 9l3 3 3-3M3 15l3-3 3 3",
  bolt: "M13 2 4 14h7l-1 8 10-12h-8z",
  next: "M4 12h16m-6-6 6 6-6 6",
  bloom:
    "M12 7C6-1 2 8 7 11c-9 2-3 11 3 6 1 9 10 5 6-1 9 2 9-8 1-6 4-8-5-10-5-3zM14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
});
const modes = [
  ["看图识别", "photo"],
  ["术语配对", "pairs"],
  ["顺序拼图", "seq"],
  ["图注填空", "fix"],
  ["错题本", "book"],
];
const specimens = [
  [3, "萌芽"],
  [0, "蕨叶"],
  [4, "枝芽"],
  [5, "绿叶"],
  [6, "豌豆"],
  [7, "油菜花"],
  [8, "银杏"],
];
const blend = (a) => {
  let b = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
const playBank = {},
  pools = modes.map(() => []);
function addGame(type, data) {
  let id = type + "-" + pools[type].length;
  pools[type].push(id);
  playBank[id] = { id, type, ...data };
  return id;
}

// Every diagram drives all four modes, keeping labels and the answer key in sync.
const sets = [];
for (const k of ids) {
  const page = db[k],
    points = page.points,
    opts = points.map((row) => row[2]);
  const pairSet = [];
  points.forEach(([x, y, ans, bx, by, cue], i) => {
    const ref = page.qa[i];
    addGame(0, {
      k,
      box: [0, 0, 720, 540],
      points,
      opts,
      ans,
      ref,
      q: page.title + "图中，哪里是" + ans + "？",
    });
    pairSet.push(addGame(1, { k, opts, ans, ref, cue, q: "哪个术语对应这条线索？" }));
    addGame(3, { k, opts, ans, ref, q: page.title + " · 补全图注" });
  });
  sets.push(pairSet);
  addGame(2, { k, q: page.order, opts, ans: opts.join(" → ") });
}
const dayKey = () => new Date().toLocaleDateString("sv-SE");
let grow = {
  day: "",
  today: [],
  won: [],
  wrong: [],
  combo: 0,
  best: 0,
  mode: 0,
  runs: {},
  deck: {},
  pair: 0,
};
try {
  Object.assign(
    grow,
    JSON.parse(localStorage.getItem("botany-garden-games-v1:" + location.pathname) || "{}"),
  );
} catch {}
function saveGame() {
  try {
    localStorage.setItem("botany-garden-games-v1:" + location.pathname, JSON.stringify(grow));
  } catch {
    memoryOnly = true;
  }
}
function today() {
  if (grow.day !== dayKey()) {
    grow.day = dayKey();
    grow.today = [];
    grow.combo = 0;
  }
}
const gameBtn = (act, t, c = "", disabled = false) =>
  `<button type="button" data-game="${act}" class="${c}" ${disabled ? "disabled" : ""}>${t}</button>`;
const unlock = () => Math.min(specimens.length, Math.floor(grow.won.length / 5));
function makeRun(m, fixed) {
  let list = fixed?.slice();
  if (!list) {
    if (m === 1) {
      list = blend(sets[grow.pair++ % sets.length]);
    } else if (m === 4) {
      list = blend(grow.wrong).slice(0, 5);
    } else {
      if (!grow.deck[m]?.length) {
        let pool = pools[m];
        if (m === 0) {
          const starter = ids
            .slice(0, 5)
            .map((k) => blend(pool.filter((id) => playBank[id].k === k))[0]);
          grow.deck[m] = grow.deck[m]
            ? blend(pool)
            : [...starter, ...blend(pool.filter((j) => !starter.includes(j)))];
        } else grow.deck[m] = blend(pool);
      }
      list = grow.deck[m].splice(0, 5);
    }
  }
  let rr = {
    list,
    pos: 0,
    done: [],
    miss: [],
    picked: [],
    left: null,
    right: null,
    choices: {},
    columns: blend(list),
  };
  list.forEach((id) => {
    let q = playBank[id],
      o = blend(q.opts);
    if (q.type === 2 && o.join("") === q.opts.join("")) o.reverse();
    rr.choices[id] = q.points ? q.opts : o;
  });
  grow.runs[m] = rr;
  saveGame();
  return rr;
}
function score(id, ok) {
  today();
  if (ok) {
    grow.combo++;
    grow.best = Math.max(grow.best, grow.combo);
    grow.wrong = grow.wrong.filter((v) => v !== id);
    if (!grow.today.includes(id)) grow.today.push(id);
    if (!grow.won.includes(id)) grow.won.push(id);
  } else {
    grow.combo = 0;
    if (!grow.wrong.includes(id)) grow.wrong.push(id);
  }
}
function garden() {
  today();
  let m = grow.mode,
    r = grow.runs[m] || makeRun(m),
    n = grow.today.length,
    u = unlock();
  let status = n >= 5 ? "今日目标达成" : n ? `今日还差 ${5 - n} 题` : "今日目标　答对 5 道题";
  return `<section class="garden">
 <div class="landscape"><div><div class="season">${ic("sprout")} BOTANY　/　植物学</div>
 <h1>植物学闯关</h1><div class="daily"><span>${status}</span><b>${Math.min(5, n)} / 5</b></div>${track(Math.min(n, 5), 5)}</div>
 ${gameBtn("album", ic("bloom") + " 我的图鉴 <b>" + u + " / " + specimens.length + "</b>", "album")}</div>
 <div class="newunits">${chap.map((_, c) => `<div><a href="#read/${state.resume[c] || chap[c].pages[0]}">${plate(c)}<span><small>${nums[c]} · ${chap[c].pages.length} 张图版</small><strong>${names[c]} ${ic("next")}</strong></span></a>${gameBtn("special:" + c, "练 " + Math.min(5, chap[c].cards.length) + " 题", "quick")}</div>`).join("")}</div>
 <div class="switcher" aria-label="切换玩法">${modes.map(([name, ico], i) => `<button class="${i === m ? "selected" : ""}" data-game="mode:${i}" aria-pressed="${i === m}">${ic(ico)}<span>${name}</span>${i === 4 && grow.wrong.length ? `<em>${grow.wrong.length}</em>` : ""}</button>`).join("")}</div>
 <div class="arena">${!r.list.length ? emptyErrors() : r.pos === r.list.length ? finish(r) : playRound(m, r)}</div></section>`;
}
function emptyErrors() {
  return `<div class="outcome">${plate(0)}<h2>错题本是空的</h2><p>答错的题会自动收在这里。重新答对，就能把它移出错题本。</p>${gameBtn("mode:0", "去看图识别 " + ic("next"), "btn solid")}</div>`;
}
function finish(r) {
  let ok = r.list.length - r.miss.length,
    remaining = r.miss.filter((k) => grow.wrong.includes(k));
  return `<div class="outcome">${plate(ok === r.list.length ? 7 : 3)}<div class="season">本轮成绩　${ok} / ${r.list.length}</div><h2>${ok === r.list.length ? "全对！这关拿下了" : "完成一轮，再巩固一下"}</h2><p>本轮首次答对 ${ok} 题　·　累计答对 ${grow.won.length} 道不同题目</p><div class="row">${remaining.length ? gameBtn("retry", "再练错题 " + remaining.length, "btn") : ""}${grow.mode === 4 && !grow.wrong.length ? gameBtn("mode:0", "返回看图识别", "btn solid") : gameBtn("new", "下一轮 " + ic("next"), "btn solid")}</div></div>`;
}
function playRound(m, r) {
  let pairs = m === 1,
    q = playBank[r.list[r.pos]],
    n = r.list.length;
  let meta = pairs ? "配对 " + r.done.length + " / " + n : "第 " + (r.pos + 1) + " / " + n + " 题";
  return `<div class="ghead"><div class="row"><b>${meta}</b><div class="steps">${r.list.map((id, i) => `<i class="${r.miss.includes(id) ? "missed" : r.done.includes(id) ? "passed" : !pairs && i === r.pos ? "now" : ""}"></i>`).join("")}</div></div><div class="row"><b class="combo">${ic("bolt", true)} 连对 ${grow.combo}</b>${m === 4 ? "" : gameBtn("new", ic("shuffle") + " 换一组", "swap")}</div></div>
 ${pairs ? pairBoard(r) : single(q, r)}`;
}
const letter = (i) => "ABCD"[i];
function photoView(q, r) {
  let [x, y, w, h] = q.box;
  let dots =
    q.points
      ?.map(([px, py, name, bx, by], i) => {
        let line = `<line x1="${bx}" y1="${by}" x2="${px}" y2="${py}"/>`;
        return `<svg class="leader" viewBox="${x} ${y} ${w} ${h}" aria-hidden="true"><g stroke="white" stroke-width="5">${line}</g><g stroke="#1b4b38" stroke-width="2">${line}</g><circle cx="${px}" cy="${py}" r="5" fill="#174c34" stroke="white" stroke-width="2"/></svg><button aria-label="位置 ${letter(i)}" data-game="answer:${i}" class="pin ${answerStyle(q, r, i)}" style="left:${((bx - x) * 100) / w}%;top:${((by - y) * 100) / h}%" ${r.result ? "disabled" : ""}>${letter(i)}</button>`;
      })
      .join("") || "";
  return `<div class="specimen ${dots ? "diagram" : ""}"><div class="crop" style="--ratio:${w / h};aspect-ratio:${w}/${h};width:min(100%, ${(w / h) * 350}px)"><img alt="观察图" draggable="false" src="${plateURL(q.k, false)}" style="width:${72000 / w}%;top:${(-y * 100) / h}%;left:${(-x * 100) / w}%">${dots}</div></div>`;
}
function answerStyle(q, r, i) {
  if (!r.result) return "";
  return r.choices[q.id][i] === q.ans ? "right" : r.choice === i ? "wrong" : "";
}
function sourceBtn(k, txt = "查看图版") {
  return gameBtn("src:" + k, ic("book") + " " + txt, "src");
}
function matchExcerpt(q) {
  return q.cue;
}
function quoteText(q) {
  return typeof q.ref === "number" ? qa[q.ref][2] : q.ref || "";
}
function showFeedback(q, r) {
  let good = r.result === "ok",
    k = typeof q.ref === "number" ? qa[q.ref][0] : q.k;
  let answer = q.points ? letter(q.opts.indexOf(q.ans)) + " · " + q.ans : q.ans;
  return `<div class="response ${good ? "positive" : "negative"}" role="status"><b>${ic(good ? "check" : "alert")} ${good ? "答对了！" : "再记一次"}　${esc(answer)}</b>
 ${quoteText(q) ? `<p>${esc(quoteText(q))}</p>` : ""}
 <div>${sourceBtn(k, label(k))}${q.k !== k ? sourceBtn(q.k, "原图") : ""}${db[k].fix.length ? go(k, "查看勘误") : ""}</div></div>
 <div class="row resultNext">${gameBtn("next", (r.pos + 1 === r.list.length ? "本轮成绩" : "下一题") + ic("next"), "btn solid")}</div>`;
}
function single(q, r) {
  let hasImg = q.type === 0,
    seq = q.type === 2,
    opts = r.choices[q.id],
    html = "";
  if (seq) {
    html = `<div class="slots">${q.opts.map((_, i) => (r.picked.length > i ? gameBtn("remove:" + i, `<b>${i + 1}</b>${opts[r.picked[i]]}`, "piece filled", r.result) : `<span class="piece">${i + 1}</span>`)).join("")}</div>`;
    if (!r.result)
      html += `<div class="choices">${opts.map((a, i) => gameBtn("piece:" + i, a, "piece", r.picked.includes(i))).join("")}</div><div class="row">${gameBtn("clear", "重排", "btn", !r.picked.length)}${gameBtn("judge", "检查顺序 " + ic("check"), "btn solid", opts.length !== r.picked.length)}</div>`;
  } else {
    if (!hasImg && !r.result)
      html = `<div class="passage">${esc(q.type === 1 ? matchExcerpt(q) : quoteText(q)).replaceAll(q.ans, '<span class="gap">　？　</span>')}</div>`;
    html += `<div class="choices answers">${opts
      .map((a, i) => {
        let cl = answerStyle(q, r, i);
        return gameBtn(
          "answer:" + i,
          `<b>${letter(i)}</b>${q.points ? (r.result ? a : "位置 " + letter(i)) : a}${cl ? ic(cl === "right" ? "check" : "close") : ""}`,
          "option " + cl,
          !!r.result,
        );
      })
      .join("")}</div>`;
  }
  let lead = q.points
    ? "直接点图中的字母，或选择下方位置"
    : hasImg
      ? "观察图版，选出正确答案"
      : seq
        ? "依次点选下方词块，点击已选词块可撤回"
        : q.type === 1
          ? "根据图注选择术语"
          : "选择词语，补全图注";
  return `<div class="challenge ${hasImg || seq ? "withpic" : "textplay"}">${hasImg ? photoView(q, r) : seq ? `<div class="specimen"><img style="width:100%;height:100%;object-fit:contain;max-height:350px" alt="排序参考图" src="${plateURL(q.k)}"></div>` : plate(db[q.k].c)}<div class="question">
 <div class="cue">${ic(modes[q.type][1])} ${lead}</div>
 <h2>${esc(q.q)}</h2>${html}${r.result ? showFeedback(q, r) : ""}</div></div>`;
}
function pairBoard(r) {
  let cards = (items, side) =>
    items
      .map((id) => {
        let q = playBank[id],
          matched = r.done.indexOf(id);
        return gameBtn(
          side + ":" + id,
          `${matched >= 0 ? "<b>✓ " + (matched + 1) + "</b> " : ""}${esc(side === "left" ? q.ans : matchExcerpt(q))}`,
          `match ${matched >= 0 ? "matched" : r[side] === id ? "chosen" : ""}`,
          matched >= 0,
        );
      })
      .join("");
  return `<div class="board"><h2>找到术语对应的图注</h2><div class="pairMsg" role="status">${r.msg || "左右各选一张卡片，配成一对。"}</div>
 <div class="columns"><div>${cards(r.list, "left")}</div><div>${cards(r.columns, "right")}</div></div>
 ${r.done.length ? `<div class="sources">${r.done.map((id) => sourceBtn(playBank[id].k, playBank[id].ans + " · 第 " + num(playBank[id].k) + " 页")).join("")}</div>` : ""}
 ${r.done.length === r.list.length ? gameBtn("complete", "本轮成绩 " + ic("next"), "btn solid") : ""}</div>`;
}

function album() {
  let u = unlock();
  zoom.innerHTML = `<div class="spaced"><h2>我的植物图鉴</h2><button class="close" data-do="dismiss" aria-label="关闭">${ic("close")}</button></div>
 <div class="albumBody"><p>已答对 ${grow.won.length} 道不同题目　·　最高连对 ${grow.best} 题</p><p>${u === specimens.length ? "整本图鉴都收集齐了！" : `每答对 5 道不同的题目，点亮一幅插画。再答对 ${5 - (grow.won.length % 5)} 道就能解锁「${specimens[u][1]}」。`}</p><div>${specimens.map(([i, name], n) => `<div class="stamp ${u > n ? "lit" : ""}">${plate(i)}<strong>${name}</strong><small>${u > n ? "已点亮" : 5 * (n + 1) + " 题解锁"}</small></div>`).join("")}</div></div>`;
  zoom.showModal();
}
function burst(x, y) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !document.body.animate) return;
  for (let i = 0; i < 18; i++) {
    let a = (i * Math.PI) / 9,
      v = 45 + Math.random() * 95,
      d = document.createElement("i");
    d.className = "petal";
    d.style.cssText = `left:${x}px;top:${y}px;background:${["#e5af3f", "#6bb35e", "#f08c75", "#3d9164"][i % 4]}`;
    document.body.append(d);
    let fx = d.animate(
      [
        { opacity: 1 },
        {
          transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v - 26}px) rotate(280deg)`,
          opacity: 0,
        },
      ],
      { duration: 750, easing: "ease-out" },
    );
    fx.onfinish = () => d.remove();
  }
}
document.addEventListener("click", (e) => {
  let b = e.target.closest("[data-game]");
  if (!b || b.disabled) return;
  let [act, val] = b.dataset.game.split(":"),
    i = Number(val),
    m = grow.mode,
    r = grow.runs[m],
    id = r.list[r.pos],
    q = playBank[id],
    opts = r.choices[id],
    before = unlock(),
    win = false,
    scroll = false;
  if (act === "album") return album();
  if (act === "src") {
    current = val;
    enlarge();
    current = "";
    return;
  }
  if (act === "special") {
    grow.mode = 3;
    makeRun(3, blend(pools[3].filter((id) => db[playBank[id].k].c === i)).slice(0, 5));
    scroll = true;
  } else if (act === "mode") {
    grow.mode = i;
    if (i === 4) makeRun(4);
  } else if (act === "new") {
    makeRun(m);
    scroll = true;
  } else if (act === "retry") {
    grow.mode = 4;
    makeRun(
      4,
      r.miss.filter((k) => grow.wrong.includes(k)),
    );
    scroll = true;
  } else if (act === "left" || act === "right") {
    r[act] = r[act] === val ? null : val;
    r.msg = "";
    if (r.left && r.right) {
      let l = r.left,
        match = l === r.right;
      if (match) {
        r.done.push(l);
        win = true;
        if (!r.miss.includes(l)) score(l, true);
        r.msg =
          r.done.length === r.list.length ? "配对完成！可以查看本轮成绩。" : "配对成功！继续找下一对。";
      } else {
        if (!r.miss.includes(l)) r.miss.push(l);
        score(l, false);
        r.msg = "还没配上，再试一次。已将「" + playBank[l].ans + "」加入错题本。";
      }
      r.left = r.right = null;
    }
  } else if (act === "complete") {
    r.pos = r.list.length;
    scroll = true;
  } else if (act === "next" && r.result) {
    r.pos++;
    r.result = null;
    r.choice = null;
    r.picked = [];
    scroll = true;
  } else if (!r.result && q) {
    if (act === "piece" && !r.picked.includes(i)) r.picked.push(i);
    if (act === "remove") r.picked.splice(i, 1);
    if (act === "clear") r.picked = [];
    if (act === "judge" || act === "answer") {
      win = act === "judge" ? r.picked.map((j) => opts[j]).join(" → ") === q.ans : opts[i] === q.ans;
      r.choice = i;
      r.result = win ? "ok" : "bad";
      score(id, win);
      (win ? r.done : r.miss).push(id);
    }
  }
  saveGame();
  main.innerHTML = garden();
  if (scroll && $(".switcher").getBoundingClientRect().top < 0)
    $(".switcher").scrollIntoView({ block: "start" });
  if ($(".response") && $(".resultNext").getBoundingClientRect().bottom > innerHeight - 75)
    $(".resultNext").scrollIntoView({ block: "end" });
  if (win) {
    burst(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2);
    if (unlock() > before) tell("图鉴点亮了「" + specimens[before][1] + "」！");
  }
});
render();
