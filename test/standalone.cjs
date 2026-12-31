// Rebuild the portable demo from public assets only. Run with Node 18+.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const src = (file) => fs.readFileSync(path.join(root, file), "utf8");
const url = (file, mime) =>
  "data:image/" + mime + ";base64," + fs.readFileSync(path.join(root, file)).toString("base64");
let html = src("index.html")
  .replace(/^[ \t]*<link rel="(?:manifest|apple-touch-icon)"[^>]*>\r?\n/gm, "")
  .replaceAll("mark.svg", url("mark.svg", "svg+xml"))
  .replace(
    "请用浏览器打开解压后的 index.html，并启用 JavaScript。",
    "请下载 HTML 文件，用电脑浏览器打开并启用 JavaScript。手机可使用在线版。",
  )
  .replace(
    'href="./index.html">重新加载',
    'href="https://botany-garden-demo-7c589a4.deed.page/">在线体验',
  )
  .replace(
    /<link rel="stylesheet" href="([a-z]+\.css)"\s*\/>/g,
    (_, file) =>
      "<style>\n" +
      src(file).replace(/url\(([a-z]+\.webp)\)/g, (__, image) => "url(" + url(image, "webp") + ")") +
      "\n</style>",
  )
  .replace(/<script src="([a-z]+\.js)"><\/script>/g, (_, file) => {
    let js = src(file);
    if (file === "touch.js") {
      // The portable file shares the hosted demo, never the user's local path.
      const boundary = js.indexOf('  if (location.protocol === "file:")');
      if (boundary < 0) throw new Error("Check the sharing code in touch.js");
      js = js.slice(0, boundary) + "\n})();";
      js = js.replace(
        'new URL("./", location.href).href',
        '"https://botany-garden-demo-7c589a4.deed.page/"',
      );
    }
    if (/<\/script/i.test(js)) throw new Error("Unexpected closing script tag in " + file);
    return "<script>\n" + js + "\n</script>";
  });
const markup = html.replace(/<script>[\s\S]*?<\/script>/g, "");
if (/<script src|<link rel="stylesheet"|url\((?!data:)|<img src="(?!data:)/.test(markup)) {
  throw new Error("Unbundled asset");
}
fs.mkdirSync(path.join(root, "docs"), { recursive: true });
fs.writeFileSync(path.join(root, "docs", "Botany-Garden.html"), html);
