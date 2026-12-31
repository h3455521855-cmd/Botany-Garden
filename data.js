// Authored diagrams. Coordinates use the same 720 × 540 viewBox as the reader.
// Each row describes a target, a term, the position of its letter, and a visual cue.
const lessons = [
  {
    name: "营养器官",
    pages: [
      {
        title: "根尖分区",
        keyword: "根尖",
        order: "从根尖最下端往上排列四个区域。",
        drawing: `
      <g fill="none" stroke="#699c62" stroke-width="6" stroke-linecap="round">
      ${Array.from({ length: 7 }, (_, i) => `<path d="M300 ${50 + i * 21} q-38 -25 -${60 + (i % 3) * 16} -10 M420 ${50 + i * 21} q35 -23 ${80 - (i % 3) * 15} -14"/>`).join("")}</g>
      <g>
      <path fill="#90bd76" d="M295 35H425V200H295Z"/>
      <path fill="#d6e6a1" d="M295 200H425V330H295Z"/>
      <path d="M312 35V400 M335 35V400 M360 35V400 M385 35V400 M408 35V400 M294 200H426 M294 265H426" stroke="#6d9559" stroke-width="3"/>
      <path d="M296 330H424V365Q424 418 360 441Q296 418 296 365Z" fill="#8ccab0"/>
      <path d="M296 348H424 M296 367H424 M302 386H418 M317 405H403 M334 423H386 M315 330V402 M337 330V425 M360 330V441 M382 330V425 M404 330V402" fill="none" stroke="#528669" stroke-width="3"/>
      <path fill="#dfa566" d="M298 375Q360 479 422 375Q411 475 360 511Q309 475 298 375Z"/></g>
      <path d="M296 35V340Q296 466 360 511Q424 466 424 340V35" stroke="#456441" fill="none" stroke-width="4"/>`,
        points: [
          [360, 471, "根冠", 523, 461, "包住最下端的赭色区域"],
          [346, 356, "分生区", 181, 360, "青绿色的小方格区域"],
          [383, 246, "伸长区", 536, 246, "浅黄绿色的长格区域"],
          [291, 117, "根毛区", 160, 112, "两侧伸出细毛的区域"],
        ],
      },
      {
        title: "叶的外形",
        keyword: "叶片",
        order: "沿示意图从上往下，按标记点的高度排序。",
        drawing: `<path d="M360 424C120 377 207 159 360 38C498 158 608 360 360 424" fill="#73ab63"/>
      <path d="M360 424Q405 233 360 38C184 187 153 370 360 424" fill="#a6c874"/>
      <path d="M350 508 Q404 260 360 50" stroke="#486b3b" stroke-width="15" fill="none"/>
      <g stroke="#e2e7a6" stroke-width="6" fill="none" stroke-linecap="round">
      <path d="M360 421 Q399 253 360 51 M371 338Q302 300 251 238 M373 332Q440 296 481 220 M377 259Q326 221 287 177 M377 236 Q421 205 438 166 M374 166L332 128 M374 154L399 118"/></g>`,
        points: [
          [360, 43, "叶尖", 210, 73, "叶片最顶端的尖角"],
          [487, 213, "叶缘", 575, 194, "右侧的叶片轮廓线"],
          [374, 303, "主脉", 159, 313, "沿叶片中央延伸的粗脉"],
          [354, 473, "叶柄", 520, 462, "叶片下方的绿色细柄"],
        ],
      },
    ],
  },
  {
    name: "花与果实",
    pages: [
      {
        title: "花的结构",
        keyword: "花",
        order: "从上向下排列这张花图中的四个标记点。",
        drawing: `<path d="M360 530V365" stroke="#548352" stroke-width="23"/>
     <path fill="#699c56" d="M361 448Q295 443 220 346Q275 327 360 389Q462 330 507 355Q417 451 361 448"/>
     <path d="M347 391Q183 361 177 155Q315 139 347 391" fill="#dd7a77"/>
     <path d="M377 391Q524 337 537 131Q416 130 377 391" fill="#f0a082"/>
     <path d="M351 382L288 204M371 382L428 204" stroke="#b18138" stroke-width="8"/>
     <g fill="#efb847" stroke="#bc7823" stroke-width="3"><ellipse cx="287" cy="190" rx="16" ry="32" transform="rotate(-20 287 190)"/><ellipse cx="429" cy="190" rx="16" ry="32" transform="rotate(20 429 190)"/></g>
     <path d="M360 345V98" stroke="#6b9a55" stroke-width="17"/><path d="M330 90Q356 60 390 90Q381 122 360 122Q341 122 330 90" fill="#85b261"/>
     <ellipse cx="360" cy="364" rx="44" ry="61" fill="#8fbf62" stroke="#51884c" stroke-width="5"/>
     <ellipse cx="360" cy="365" rx="21" ry="39" fill="#e2edaf"/>`,
        points: [
          [360, 94, "柱头", 187, 69, "中央绿色长柱顶端的膨大部分"],
          [429, 190, "花药", 576, 127, "右侧金黄色的椭圆结构"],
          [236, 271, "花瓣", 117, 266, "左侧宽大的粉红色结构"],
          [389, 362, "子房", 572, 389, "中央绿色长柱基部的膨大部分"],
        ],
      },
      {
        title: "桃的剖面",
        keyword: "桃",
        order: "按标记点的位置，从果实表面向中心排列。",
        drawing: `<path d="M360 138Q330 71 389 35" stroke="#815e38" stroke-width="14" fill="none"/>
     <path d="M360 105Q426 10 529 67Q449 130 360 105" fill="#6c9e55"/>
     <path d="M360 128C161 33 97 362 360 505C608 366 574 22 360 128Z" fill="#f8ce8d" stroke="#cd6049" stroke-width="18"/>
     <path d="M360 184C242 222 272 383 358 424C451 378 458 236 360 184Z" fill="#ae6442" stroke="#8a5339" stroke-width="6"/>
     <path d="M360 226Q292 307 360 385Q426 308 360 226" fill="#faefc7" stroke="#dca568" stroke-width="6"/>
     <path d="M314 251Q284 313 322 358 M406 254Q430 318 397 366" stroke="#804631" stroke-width="5" stroke-linecap="round" fill="none"/>`,
        points: [
          [206, 208, "外果皮", 106, 109, "围在最外侧的红色薄层"],
          [457, 251, "中果皮", 583, 184, "大面积的浅橙色果肉"],
          [310, 328, "内果皮", 145, 387, "包围米白色部分的棕色硬层"],
          [360, 303, "种子", 564, 389, "剖面中央的米白色部分"],
        ],
      },
    ],
  },
];

// Build a local reading index and cards from one source of truth.
const DATA = { db: {}, names: [], nums: [], decks: {}, units: [], qa: [], fix: [] };
lessons.forEach(({ name, pages }, c) => {
  const id = "unit" + c;
  DATA.names.push(name);
  DATA.nums.push("单元 " + (c + 1));
  DATA.decks[id] = name;
  pages.forEach((p, n) => {
    const k = id + "/" + (n + 1);
    const u = DATA.units.push([c, k, p.title]) - 1;
    const labels = p.points.map(([x, y, term, bx, by, cue]) => [
      cue + "对应哪个结构？",
      cue + "是" + term + "。",
    ]);
    const qa = labels.map(([q, a]) => DATA.qa.push([k, q, a]) - 1);
    DATA.db[k] = { c, u, qa, fix: [], text: labels.map((row) => row[1]).join(" "), ...p };
  });
});
// The reader includes labels, while the identification game only shows the illustration.
function plateURL(key, showLabels = true) {
  const page = DATA.db[key];
  const labels = showLabels
    ? page.points
        .map(([x, y, name, bx, by]) => {
          const width = 36 * name.length + 22;
          return `<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="#294c39" stroke-width="3"/><circle cx="${x}" cy="${y}" r="6" fill="#1c513b" stroke="white" stroke-width="2"/><rect x="${bx - width / 2}" y="${by - 29}" width="${width}" height="58" rx="18" fill="#e6efdf"/><text x="${bx}" y="${by + 12}" font-family="sans-serif" font-size="34" fill="#19432e" text-anchor="middle">${name}</text>`;
        })
        .join("")
    : "";
  return (
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 540" width="720" height="540"><rect width="720" height="540" fill="#fbfaf2"/>${page.drawing}${labels}</svg>`,
    )
  );
}
