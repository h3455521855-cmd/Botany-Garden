// No network or third-party dependencies. Run with node test/smoke.cjs.
const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const path = require("node:path");
const readFile = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const cache = new Map();
const localStorage = {
  setItem(k, v) {
    cache.set(k, v);
  },
  getItem(k) {
    return cache.get(k) ?? null;
  },
};
function openApp() {
  const elements = new Map(),
    clicks = [];
  function node(k) {
    if (!elements.has(k))
      elements.set(k, {
        innerHTML: "",
        showModal() {},
        close() {},
        scrollIntoView() {},
        getBoundingClientRect() {
          return { top: 1, bottom: 1 };
        },
        offsetTop: 25,
        classList: { remove() {} },
      });
    return elements.get(k);
  }
  const ctx = vm.createContext({
    document: {
      querySelector: node,
      addEventListener: (k, f) => {
        if (k === "click") clicks.push(f);
      },
    },
    navigator: { platform: "Mac" },
    window: { addEventListener() {}, scrollTo() {} },
    localStorage,
    location: { pathname: "/demo/", hash: "" },
    innerWidth: 390,
    innerHeight: 844,
    matchMedia: () => ({ matches: true }),
    setTimeout() {},
    clearTimeout() {},
    assert,
    play(game) {
      for (const f of clicks)
        f({ target: { closest: (k) => (k === "[data-game]" ? { dataset: { game } } : null) } });
    },
  });
  for (let f of ["data.js", "app.js", "game.js"]) vm.runInContext(readFile(f), ctx, { filename: f });
  return (code) => vm.runInContext(code, ctx);
}
const run = openApp();
run(`
assert(main.innerHTML.includes('看图识别'));
assert(home().includes('图版'));
assert.equal(qa.length,ids.length*4);
assert.equal(Object.keys(playBank).length,ids.length*13);
for(const k of ids){
 const p=db[k];assert.equal(p.points.length,4);
 assert.equal(new Set(p.points.map(row=>row[2])).size,4);
 assert(read(k).includes(plateURL(k)));
 assert(!read(k).includes('undefined'));
 for(const [x,y,name,bx,by] of p.points){
  assert(x>=0&&x<=720&&y>=0&&y<=540&&bx>=0&&bx<=720&&by>=0&&by<=540);
  assert(decodeURIComponent(plateURL(k)).includes(name));
  assert(!decodeURIComponent(plateURL(k,false)).includes(name));
  results(name);assert(found.some(item=>item.k===k));
 }
 for (let i of p.qa){assert.equal(qa[i][0],k);assert(p.text.includes(qa[i][2]))}
}
for(const [c,ch] of chap.entries()){
 quiz(c);assert.equal(run.a.length,ch.cards.length);run.reveal=true;assert(test().includes('图注'));
 play('special:'+c);assert(grow.runs[3].list.every(id=>db[playBank[id].k].c===c))
}
play('mode:0');
const first=grow.runs[0].list[0],opts=grow.runs[0].choices[first];
play('answer:'+opts.findIndex(a=>a!==playBank[first].ans));
assert(grow.wrong.includes(first));
play('mode:4');play('answer:'+grow.runs[4].choices[first].indexOf(playBank[first].ans));
assert(!grow.wrong.includes(first));
for(let m=0;m<4;m++){
 grow.mode=m;
 for(let list of (m===1?sets:[pools[m]])){
  const r=makeRun(m,list);
  if(m===1){
   for(const id of list){play('left:'+id);play('right:'+id)}
   assert.equal(r.done.length,list.length);play('complete');
  }else{
   for(const id of list){
    const q=playBank[id];
    if(m===2){
     for(const term of q.opts)play('piece:'+r.choices[id].indexOf(term));
     play('judge')
    }else play('answer:'+r.choices[id].indexOf(q.ans));
    assert.equal(r.result,'ok');assert(main.innerHTML.includes('答对了'));play('next')
   }
  }
  assert(main.innerHTML.includes('本轮成绩'))
 }
}
assert.equal(grow.won.length,Object.keys(playBank).length);
assert.equal(grow.wrong.length,0);
`);
openApp()(
  `assert.equal(grow.won.length,Object.keys(playBank).length);assert.equal(state.last,ids.at(-1));`,
);
for (const f of ["touch.js", "offline.js"]) new vm.Script(readFile(f));
console.log("OK: reader, search, flashcards, games, mistakes, progress and reload.");
