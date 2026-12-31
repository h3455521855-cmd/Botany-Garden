(function () {
  "use strict";
  if (!Object.hasOwn) Object.hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  if (!String.prototype.replaceAll)
    String.prototype.replaceAll = function (a, b) {
      return a instanceof RegExp ? this.replace(a, b) : this.split(a).join(b);
    };
  for (const modal of document.querySelectorAll("dialog"))
    if (!modal.showModal) {
      modal.showModal = () => {
        modal.setAttribute("open", "");
        modal.open = true;
        modal.style.cssText =
          "display:block;position:fixed;inset:4% 0;overflow:auto;z-index:999;margin:auto;max-height:92vh";
      };
      modal.close = () => {
        modal.removeAttribute("open");
        modal.open = false;
        modal.style.display = "none";
      };
    }
  const el = (id) => document.getElementById(id),
    p = el("phone"),
    g = el("guide"),
    device = document.documentElement.dataset.device;
  const ios =
    device === "ios" || (device !== "android" && /iPad|iPhone|iPod/.test(navigator.userAgent));
  const url = new URL("./", location.href).href;
  p.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V2m-4 4 4-4 4 4M7 10H4v11h16V10h-3"/></svg>';
  g.innerHTML =
    '<div class="spaced"><h2>在手机上复习</h2><button id="hideGuide" aria-label="关闭">×</button></div><div class="switchos"><button id="iosHelp">iPhone</button><button id="droidHelp">安卓</button></div><p id="tip"></p><h3>分享图版</h3><p>拿到链接的人都能查看全部图版。每个人的进度保存在自己的浏览器里。</p><input readonly id="shareUrl" aria-label="复习室网址"><div class="row"><button class="btn solid" id="copyPhone">复制链接</button><button class="btn" id="sharePhone">系统分享</button></div><p id="copyResult" role="status"></p><div id="downloadBox" hidden><h3>离线复习</h3><p>图版和练习将保存在当前浏览器中。请保持此页打开。清除浏览器数据后需重新保存。</p><button id="downloadPhone" class="btn">保存到本机</button><p role="status" id="dlStatus"></p></div>';
  function choose(i) {
    el("iosHelp").setAttribute("aria-pressed", i);
    el("droidHelp").setAttribute("aria-pressed", !i);
    el("tip").textContent = i
      ? "使用 Safari 打开，轻点「分享」，选择「添加到主屏幕」。在聊天软件里打不开时，可复制链接到 Safari。"
      : "使用 Chrome 打开，点右上角菜单，选择「添加到主屏幕」或「安装应用」。在聊天软件里打不开时，可复制链接到浏览器。";
  }
  choose(ios);
  el("iosHelp").onclick = () => choose(true);
  el("droidHelp").onclick = () => choose(false);
  el("shareUrl").value = url;
  p.onclick = () => {
    g.showModal();
    g.scrollTop = 0;
  };
  el("hideGuide").onclick = () => g.close();
  g.onclick = (e) => {
    if (e.target === g) g.close();
  };
  el("copyPhone").onclick = async () => {
    try {
      await navigator.clipboard.writeText(url);
      el("copyResult").textContent = "已复制网址";
    } catch {
      el("shareUrl").select();
      el("copyResult").textContent = "长按上方网址即可复制";
    }
  };
  if (navigator.share)
    el("sharePhone").onclick = () => navigator.share({ title: "植物学复习室", url }).catch(() => {});
  else el("sharePhone").remove();
  if (location.protocol === "file:") {
    el("shareUrl").parentElement.querySelector("h3").textContent = "本地复习";
    el("shareUrl").previousElementSibling.textContent = "请使用网页版分享网址。";
    el("shareUrl").nextElementSibling.remove();
    el("shareUrl").remove();
    return;
  }
  if (!("serviceWorker" in navigator && "caches" in window)) return;
  const bucket = "botany-garden-demo-v1:" + new URL(url).pathname,
    btn = el("downloadPhone"),
    out = el("dlStatus");
  let running = false,
    stop = false;
  navigator.serviceWorker
    .register("./offline.js")
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      el("downloadBox").hidden = false;
    })
    .catch(() => {});
  btn.onclick = async () => {
    if (running) {
      stop = true;
      return;
    }
    running = true;
    stop = false;
    btn.textContent = "暂停保存";
    try {
      let pending = [
        "./",
        "index.html",
        "touch.css",
        "style.css",
        "game.css",
        "touch.js",
        "app.js",
        "game.js",
        "data.js",
        "mark.svg",
        "leaf180.png",
        "leaf192.png",
        "leaf512.png",
        "botany.webmanifest",
        "bloom.webp",
        "garden.webp",
        "plates.webp",
      ];
      const total = pending.length,
        cache = await caches.open(bucket),
        existing = new Set((await cache.keys()).map((r) => r.url));
      pending = pending.filter((v) => !existing.has(new URL(v, url).href));
      let n = total - pending.length,
        fail = 0,
        why = "";
      const tick = () => {
        out.textContent = "已保存 " + n + " / " + total + " 个文件";
      };
      tick();
      async function work() {
        while (pending.length && !stop) {
          const path = pending.shift();
          try {
            const r = await fetch(path, { cache: "no-cache" });
            if (
              !r.ok ||
              (/webp$/.test(path) && !(r.headers.get("content-type") || "").includes("image"))
            )
              throw Error(r.status + " " + r.headers.get("content-type"));
            await cache.put(path, r);
            n++;
            tick();
          } catch (e) {
            fail++;
            if (e.name === "QuotaExceededError" || /quota/i.test(e.message)) {
              stop = true;
              why = "本机储存空间不足，未保存的页面仍可在线查看。";
            } else if (fail >= 6) {
              why = "部分文件暂时无法下载，请检查网络。";
              stop = true;
            }
          }
        }
      }
      await Promise.all(Array.from({ length: 4 }, work));
      out.textContent =
        n === total
          ? "已保存全部图版和练习。请用当前浏览器离线打开。"
          : "已保存 " + n + " / " + total + "，可继续保存。" + why;
      btn.textContent = n === total ? "检查离线文件" : "继续保存";
    } catch {
      out.textContent = "保存未完成，请检查网络和剩余空间。";
      btn.textContent = "重试";
    }
    running = false;
  };
})();
