import { readFileSync, existsSync, statSync } from "fs";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";

const root = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(root, "index.html"), "utf8")
  // strip comments so tutorial snippets don't count as real refs
  .replace(/<!--[\s\S]*?-->/g, "");

// 1. local asset refs
const refs = [...html.matchAll(/(?:src|href)="(assets\/[^"#]+|css\/[^"#]+|js\/[^"#]+)"/g)]
  .map(m => m[1]);
const uniq = [...new Set(refs)];
const missing = uniq.filter(r => !existsSync(join(root, r)));

// 2. internal anchors
const targets = [...html.matchAll(/(?:data-target|href)="(#[\w-]+)"/g)].map(m => m[1]);
const ids = new Set([...html.matchAll(/id="([\w-]+)"/g)].map(m => m[1]));
const badAnchors = [...new Set(targets)].filter(t => !ids.has(t.slice(1)));

// 3. apk presence
const apkDir = join(root, "assets", "apk");
const apkThere = existsSync(apkDir) && statSync(apkDir).isDirectory();

console.log(JSON.stringify({
  assetsChecked: uniq.length,
  missingAssets: missing,
  anchorsChecked: new Set(targets).size,
  brokenAnchors: badAnchors,
  apkFolderExists: apkThere,
}, null, 2));
