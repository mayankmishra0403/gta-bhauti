# GTA BHAUTI — GRAND THEFT ATTENDANCE 🔴🌆

> **90% attendance. 100% fun. Zero excuses.**
> Official project & student reference hub for an independent, student-made open-world campus adventure game set in
> **Bhauti, Kanpur**. Strictly unofficial, seriously funny.

Live site: **https://gtabhauti.xyz**

---

## 🚀 Run locally

Serve with clean URLs (recommended — mirrors Vercel `cleanUrls: true`):

```bash
node serve.mjs            # → http://localhost:4173
node serve.mjs 8080       # custom port
```

`serve.mjs` resolves `/gameplay` → `gameplay.html`, redirects `/privacy-policy` → `/privacy`, and serves `404.html` with HTTP 404 for unknown paths.

Sanity-check every page, link, anchor, canonical, JSON-LD block, and sitemap entry:

```bash
node qa-check.mjs
node --check js/main.js && node --check js/attendance.js && node --check js/site.js && node --check js/analytics.js
```

---

## 📁 Site structure

```
index.html                        ← Homepage (story, characters, media gallery, FAQ, honest launch status)
gameplay.html                     ← Gameplay mechanics deep dive (/gameplay)
world.html                        ← Six-district campus map guide (/world)
guides.html                       ← Player guides hub (/guides)
guides/beginners-guide.html        ← First-week beginner's plan (/guides/beginners-guide)
guides/attendance-math.html        ← 90% rule & ratio math explained (/guides/attendance-math)
guides/canteen-economy.html        ← Pocket money & canteen economy (/guides/canteen-economy)
guides/hostel-hustle.html          ← Hostel inspections & study squads (/guides/hostel-hustle)
attendance-calculator.html        ← Free local-only attendance calculator (/attendance-calculator)
devlog.html                       ← Dated development diary & roadmap (/devlog)
about.html                        ← Team story, originality & editorial standards (/about)
contact.html                      ← gtabhauti@gmail.com + mailto composer (/contact)
privacy.html                      ← Privacy policy (/privacy) — no ad script loaded
terms.html                        ← Terms of Use (/terms) — no ad script loaded
404.html                          ← Custom 404 page (noindex, no ad script)
css/style.css                     ← Core theme, nav, buttons, animations, responsive rules
css/pages.css                     ← Inner-page layouts: articles, TOC, calculator, contact, footer
js/main.js                        ← Nav, mobile menu, reveals, lightbox, store-link sync (CONFIG at top)
js/attendance.js                  ← 100% client-side calculator logic (no storage, no network calls)
js/site.js                        ← Copy-email button & mailto contact composer (no server form storage)
js/analytics.js                   ← PostHog setup (honours DNT=1 and Global Privacy Control before loading)
robots.txt / sitemap.xml          ← Crawler directives & canonical URL list (14 indexable URLs)
ads.txt / app-ads.txt             ← Google publisher authorisation (pub-1998225615122641)
vercel.json                       ← Clean URLs, canonical-host redirects, security headers
serve.mjs / qa-check.mjs          ← Zero-dependency local server & multi-page QA script
assets/img/                       ← Handcrafted SVG art + shots/app01–app07 captures (CREDITS.txt)
```

---

## 🕹 Release status & Play Store button behaviour

The game is **in closed testing and Google Play review**. Public launch is planned **after semester exams (date TBA)**.
There are intentionally **no fake countdowns** and **no dead "Coming Soon" buttons**.

### Flipping the Google Play buttons live at public launch

The official Play Store listing (`com.gta.bhauti`) is already saved in **`js/main.js`** inside `CONFIG`:

```js
const CONFIG = {
  playStoreUrl: "https://play.google.com/store/apps/details?id=com.gta.bhauti",
  playStoreLive: false, // ← change to true when the listing is publicly live
  ...
};
```

- Every store CTA uses `data-store-link` and defaults to `href="/devlog"` with label `VIEW RELEASE PROGRESS`.
- While `playStoreLive` is `false` (or `playStoreUrl` is empty), store buttons take visitors to `/devlog` — so nobody lands on a Play Store 404 page while the listing is still in review.
- Once the listing is publicly live, change `playStoreLive` to `true` and push: `main.js` automatically upgrades all `[data-store-link]` anchors to `playStoreUrl` and swaps their label to `GET IT ON GOOGLE PLAY`.
- The Play Store URL and package name are also published (clearly labelled as "in review") on `/about`, `/devlog`, `/contact` and in `VideoGame` `sameAs` JSON-LD for store/platform transparency.

---

## 🔍 SEO, AdSense & AdMob notes

- **Canonical domain:** `https://gtabhauti.xyz` (clean URLs without `.html`). `www.gtabhauti.xyz` and `gta-bhauti.vercel.app` 301-redirect to the apex domain via `vercel.json`.
- **AdSense publisher ID:** `ca-pub-1998225615122641` via `<meta name="google-adsense-account">` on all pages, `adsbygoogle.js` on content pages only (omitted on `privacy`, `terms`, `404`).
- **Structured data:** `Article`, `FAQPage`, `WebApplication`, `Blog`, `AboutPage`, `Organization`, `ContactPage` JSON-LD. FAQ JSON-LD text is checked against visible FAQ text by `qa-check.mjs`.
- **Progressive enhancement:** `<script>document.documentElement.classList.add("js")</script>` runs in `<head>` so `[data-reveal]` elements are visible even if external scripts fail. There is no blocking preloader.
- **Privacy signals:** `js/analytics.js` returns early (before loading PostHog or setting cookies/localStorage) when `navigator.doNotTrack` is `"1"`/`"yes"` or `navigator.globalPrivacyControl === true`. Session replay masks form inputs.

---

## 📊 PostHog analytics

Analytics live in `js/analytics.js` (US Cloud by default). The project API key (`phc_...`) is public by design; never put a personal API key in this repo.

Events tracked include `$pageview`, `$pageleave`, `scroll_depth`, `nav_clicked`, `screenshot_opened`, `faq_opened`, `email_copied`, and `contact_composer_opened`. To inspect mobile vs desktop web, break down `$pageview` by `$device_type` (`Mobile` = mobile browser, not the Android game itself).

---

## ⚖️ Non-affiliation disclaimer

GTA BHAUTI — Grand Theft Attendance is an unofficial, independent student project created for creative and humorous purposes.
It is not affiliated with, sponsored by, endorsed by, or connected to any educational institution, Rockstar Games, Inc.,
Take-Two Interactive Software, Inc., or any other company or organisation. "Grand Theft Auto" and all related marks are
trademarks of their respective owners. All characters, locations, institutes and events depicted are fictional.
Please keep the footer disclaimer on every page.

Contact: **gtabhauti@gmail.com**
