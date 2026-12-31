// Rebuild the unlabelled diagram previews for the README with Node.js.
const fs = require("node:fs"),
  vm = require("node:vm"),
  path = require("node:path");
const root = path.join(__dirname, "..");
const slides = vm.runInNewContext(
  fs.readFileSync(path.join(root, "data.js"), "utf8") +
    '\nObject.keys(DATA.db).map(k=>decodeURIComponent(plateURL(k,false).split(",")[1]))',
);
fs.mkdirSync(path.join(root, "docs"), { recursive: true });
slides.forEach((svg, i) =>
  fs.writeFileSync(path.join(root, "docs", "figure-" + (i + 1) + ".svg"), svg),
);
