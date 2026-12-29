/*
 * qa-check.mjs — multi-page QA validator for the GTA BHAUTI static site.
 * Run: node qa-check.mjs
 *
 * Validates:
 *  - all root *.html and guides/*.html files
 *  - local asset existence and internal clean-URL links
 *  - cross-page #anchor targets
 *  - title, meta description, canonical, single <h1>, AdSense meta tag
 *  - og:image absolute URLs, progressive-enhancement .js head script
 *  - JSON-LD syntax
 *  - sitemap.xml completeness, robots.txt, ads.txt / app-ads.txt, vercel.json
 */
import { readFileSync, existsSync, statSync, readdirSync } from "fs";
import { dirname, join, relative } from "path";
import { fileURLToPath } from "url";

const root = dirname(fileURLToPath(import.meta.url));
const SITE_ORIGIN = "https://gtabhauti.xyz";

const errors = [];
const warnings = [];

function addErr(file, msg) { errors.push(`${file}: ${msg}`); }
function addWarn(file, msg) { warnings.push(`${file}: ${msg}`); }

// Collect HTML files (root + guides/)
const htmlFiles = [
  ...readdirSync(root).filter(f => f.endsWith(".html") && statSync(join(root, f)).isFile()).map(f => f),
  ...readdirSync(join(root, "guides")).filter(f => f.endsWith(".html")).map(f => join("guides", f)),
].sort();

function cleanRel(htmlRelPath) {
  if (htmlRelPath === "index.html") return "";
  return htmlRelPath.replace(/\.html$/, "");
}

function expectedCanonical(htmlRelPath) {
  const rel = cleanRel(htmlRelPath);
  return rel === "" ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}/${rel}`;
}

// Map a site path (like "/", "/guides", "/guides/") to its backing local file, if any
function resolveSitePath(sitePath) {
  let p = sitePath.replace(/^\/+/, "");
  if (p === "" || p.endsWith("/")) p += "index.html";
  const direct = join(root, p);
  if (existsSync(direct) && statSync(direct).isFile()) return direct;
  const cleanHtml = join(root, p.replace(/\/index\.html$/, "") + ".html");
  if (existsSync(cleanHtml) && statSync(cleanHtml).isFile()) return cleanHtml;
  return null;
}

const idCache = new Map();
function getIds(filePath) {
  if (idCache.has(filePath)) return idCache.get(filePath);
  const txt = readFileSync(filePath, "utf8").replace(/<!--[\s\S]*?-->/g, "");
  const ids = new Set([...txt.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
  idCache.set(filePath, ids);
  return ids;
}

let totalLinksChecked = 0;
let totalAnchorsChecked = 0;
let totalJsonLdChecked = 0;
let totalAssetsChecked = 0;
const canonicals = new Map();

for (const relFile of htmlFiles) {
  const absFile = join(root, relFile);
  const raw = readFileSync(absFile, "utf8");
  const html = raw.replace(/<!--[\s\S]*?-->/g, "");
  const is404 = relFile === "404.html";

  // ---- 1. Assets & links ----
  const hrefSrcMatches = [...html.matchAll(/\b(src|href|data-target)="([^"]*)"/g)];
  for (const m of hrefSrcMatches) {
    const attr = m[1];
    const url = m[2].trim();

    if (!url) { addErr(relFile, `empty ${attr} attribute`); continue; }
    if (/^(https?:|mailto:|tel:|data:|javascript:)/i.test(url)) {
      if (attr === "href" && url.startsWith("https://gtabhauti.xyz")) {
        // Check absolute self-links with #anchors too
        const u = new URL(url);
        if (u.hash) {
          const target = resolveSitePath(u.pathname);
          if (target && !getIds(target).has(decodeURIComponent(u.hash.slice(1)))) {
            addErr(relFile, `broken absolute anchor ${url}`);
          }
        }
      }
      continue;
    }

    if (url.startsWith("#")) {
      totalAnchorsChecked++;
      const id = decodeURIComponent(url.slice(1));
      if (id === "") { addErr(relFile, `dead empty-hash link href="#"`); continue; }
      if (!getIds(absFile).has(id)) addErr(relFile, `missing anchor target "${url}" on same page`);
      continue;
    }

    if (attr === "data-target") continue; // non-anchor JS hooks like modal/tab triggers

    // Relative or root-relative path
    let pathPart = url;
    let hashPart = "";
    if (url.includes("#")) {
      const idx = url.indexOf("#");
      pathPart = url.slice(0, idx);
      hashPart = url.slice(idx + 1);
    }

    let targetFile;
    if (pathPart.startsWith("/")) {
      targetFile = resolveSitePath(pathPart);
    } else {
      const baseDir = dirname(absFile);
      const candidate = join(baseDir, pathPart);
      if (existsSync(candidate) && statSync(candidate).isFile()) {
        targetFile = candidate;
      } else if (pathPart.endsWith("/")) {
        targetFile = join(candidate, "index.html");
        if (!existsSync(targetFile)) targetFile = resolveSitePath(relative(root, join(candidate, "index.html")));
      } else {
        targetFile = null;
        const htmlCand = candidate + ".html";
        if (existsSync(htmlCand)) targetFile = htmlCand;
      }
    }

    if (!targetFile) {
      addErr(relFile, `broken internal ${attr}="${url}" (file not found)`);
      continue;
    }

    if (pathPart.startsWith("/") && !/\.[a-z0-9]+$/i.test(pathPart)) {
      totalLinksChecked++;
    } else if (!/\.[a-z0-9]+$/i.test(pathPart)) {
      totalAssetsChecked++;
    } else {
      totalAssetsChecked++;
    }

    if (hashPart && targetFile.endsWith(".html")) {
      totalAnchorsChecked++;
      if (!getIds(targetFile).has(decodeURIComponent(hashPart))) {
        addErr(relFile, `broken cross-page anchor "${url}" — no id="${hashPart}" in ${relative(root, targetFile)}`);
      }
    }
  }

  // ---- 2. Per-page SEO & structural checks ----
  const titles = [...html.matchAll(/<title>([\s\S]*?)<\/title>/gi)].map(m => m[1].trim());
  if (titles.length !== 1 || !titles[0]) addErr(relFile, `expected 1 non-empty <title>, got ${titles.length}`);

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  if (!descMatch || descMatch[1].trim().length < 50) {
    addErr(relFile, `missing or too-short meta description (${descMatch ? descMatch[1].length : 0} chars)`);
  }

  const h1s = [...html.matchAll(/<h1\b[^>]*>/gi)];
  if (h1s.length !== 1) addErr(relFile, `expected exactly 1 <h1>, found ${h1s.length}`);

  if (!html.includes('document.documentElement.classList.add("js")')) {
    addErr(relFile, 'missing progressive-enhancement .js head script');
  }

  if (!/<meta\s+name="google-adsense-account"\s+content="ca-pub-1998225615122641"\s*\/?>/i.test(html)) {
    addErr(relFile, "missing AdSense publisher meta tag");
  }

  if (is404) {
    if (!/name="robots"\s+content="[^"]*noindex/i.test(html)) addErr(relFile, "404 page should have noindex");
    if (/adsbygoogle\.js/.test(html)) addErr(relFile, "404 page should not load adsbygoogle.js");
  } else {
    const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
    const expected = expectedCanonical(relFile);
    if (!canonicalMatch) {
      addErr(relFile, `missing canonical (expected ${expected})`);
    } else {
      if (canonicalMatch[1] !== expected) {
        addErr(relFile, `canonical mismatch: got "${canonicalMatch[1]}", expected "${expected}"`);
      }
      canonicals.set(expected, relFile);
    }

    if (!/adsbygoogle\.js\?client=ca-pub-1998225615122641/.test(html) && !["privacy.html", "terms.html"].includes(relFile)) {
      addWarn(relFile, "adsbygoogle.js script not found on content page");
    }
  }

  // og:image absolute
  const ogImg = html.match(/property="og:image"\s+content="([^"]+)"/i);
  if (ogImg && !ogImg[1].startsWith("https://")) {
    addErr(relFile, `og:image must be absolute URL, got "${ogImg[1]}"`);
  }

  // JSON-LD parse
  const ldBlocks = [...html.matchAll(/<script\s+type="application\/ld\+json"\s*>([\s\S]*?)<\/script>/gi)];
  for (let i = 0; i < ldBlocks.length; i++) {
    try {
      const parsed = JSON.parse(ldBlocks[i][1]);
      totalJsonLdChecked++;
      // FAQPage structured data must match visible FAQ questions on page
      const nodes = parsed["@graph"] ? parsed["@graph"] : [parsed];
      for (const node of nodes) {
        if (node["@type"] === "FAQPage" && Array.isArray(node.mainEntity)) {
          for (const q of node.mainEntity) {
            const plain = String(q.name || "").replace(/\s+/g, " ").trim();
            const plainHtml = html.replace(/\s+/g, " ");
            if (plain && !plainHtml.includes(plain)) {
              addErr(relFile, `FAQPage JSON-LD question not found verbatim in visible page text: "${plain}"`);
            }
          }
        }
      }
    } catch (err) {
      addErr(relFile, `invalid JSON-LD block #${i + 1}: ${err.message}`);
    }
  }

  // Stale content checks
  if (/Premieres\s+December\s+20/i.test(html) || /December\s+20,\s*2026/i.test(html)) {
    addErr(relFile, "contains stale 'December 20' premiere claim");
  }
}

// ---- 3. Sitemap checks ----
const sitemapPath = join(root, "sitemap.xml");
if (!existsSync(sitemapPath)) {
  addErr("sitemap.xml", "missing");
} else {
  const sm = readFileSync(sitemapPath, "utf8");
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim());
  const locSet = new Set(locs);
  if (locSet.size !== locs.length) addErr("sitemap.xml", "duplicate <loc> entries");
  for (const loc of locs) {
    if (!loc.startsWith(SITE_ORIGIN)) addErr("sitemap.xml", `loc must use canonical origin: ${loc}`);
    const pathOnly = loc.slice(SITE_ORIGIN.length) || "/";
    const target = resolveSitePath(pathOnly);
    if (!target || !target.endsWith(".html")) {
      addErr("sitemap.xml", `loc does not resolve to an HTML page: ${loc}`);
    } else if (target.endsWith("404.html")) {
      addErr("sitemap.xml", "404.html must not be in sitemap.xml");
    }
    if (!canonicals.has(loc)) {
      addErr("sitemap.xml", `loc has no matching canonical page: ${loc}`);
    }
  }
  for (const [canon, file] of canonicals) {
    if (!locSet.has(canon)) addErr("sitemap.xml", `missing canonical URL for ${file}: ${canon}`);
  }
}

// ---- 4. robots.txt, ads.txt, app-ads.txt, vercel.json ----
for (const reqFile of ["robots.txt", "ads.txt", "app-ads.txt", "vercel.json"]) {
  if (!existsSync(join(root, reqFile))) addErr(reqFile, "missing file");
}

const robots = existsSync(join(root, "robots.txt")) ? readFileSync(join(root, "robots.txt"), "utf8") : "";
if (!robots.includes("Sitemap: https://gtabhauti.xyz/sitemap.xml")) addErr("robots.txt", "missing canonical Sitemap directive");
if (/Disallow:\s*\/\s*$/m.test(robots)) addErr("robots.txt", "robots.txt blocks entire site");

for (const txtFile of ["ads.txt", "app-ads.txt"]) {
  const p = join(root, txtFile);
  if (existsSync(p) && !readFileSync(p, "utf8").includes("pub-1998225615122641")) {
    addErr(txtFile, "missing publisher ID pub-1998225615122641");
  }
}

try {
  const vj = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));
  if (vj.cleanUrls !== true) addErr("vercel.json", "cleanUrls should be true");
} catch (e) {
  addErr("vercel.json", `invalid JSON: ${e.message}`);
}

console.log(JSON.stringify({
  pagesChecked: htmlFiles.length,
  pages: htmlFiles,
  internalLinksChecked: totalLinksChecked,
  assetsChecked: totalAssetsChecked,
  anchorsChecked: totalAnchorsChecked,
  jsonLdBlocksChecked: totalJsonLdChecked,
  sitemapUrlsChecked: canonicals.size,
  warnings,
  errorCount: errors.length,
  errors,
}, null, 2));

if (errors.length > 0) process.exit(1);
