# GTA BHAUTI — GREAT TIMES AHEAD 🔴🌆

> **90% attendance. 100% adventure.**
> Fan-made launch site for a student-made open-world campus adventure game set in
> **Bhauti, Kanpur**. An unofficial student project. Beautifully unserious.

---

## 🚀 Run it

Double-click `index.html` — works straight from disk.

Or run the bundled zero-dependency server (nicer URLs, correct MIME for APKs):

```bash
node serve.mjs            # → http://localhost:4173
node serve.mjs 8080       # custom port
```

Sanity-check assets & links anytime:

```bash
node qa-check.mjs
```

## 📁 What's what

```
index.html        ← the whole page (copy lives here, clearly labelled)
css/style.css     ← full theme: colours, animations, responsive rules
js/main.js        ← countdown, preloader, reveals, parallax, buttons
js/analytics.js   ← PostHog setup + scroll-depth tracking
serve.mjs         ← tiny static server (optional)
qa-check.mjs      ← verifies every asset reference resolves
assets/img/       ← handcrafted SVG artworks (locations, characters, icon, spares)
assets/img/shots/ ← ⭐ YOUR 14 REAL SCREENSHOTS (w01–w14, optimized JPGs + CREDITS map)
assets/apk/       ← ⬅️ PUT YOUR APK HERE (see README.txt inside)
```

## ✏️ The 3 things to update before launch

Open **`js/main.js`** — everything lives in the `CONFIG` block at the top:

| # | Field         | What to put                                                                 |
|---|---------------|-----------------------------------------------------------------------------|
| 1 | `apkUrl`      | Default points to `assets/apk/gta-bhauti-v1.0.apk` — or paste a Drive/Mega link |
| 2 | `trailerUrl`  | Leave `""` for the mystery toast, or paste a YouTube link when the trailer drops |
| 3 | `launchISO`   | Launch moment (currently `2026-12-25T10:00:00+05:30`). Countdown everywhere follows this |

**Screenshots:** already live — your 14 captures from `game ss/` were optimized
and wired into the hero slideshow, gallery (with lightbox) and trailer poster.
`assets/img/shots/CREDITS.txt` maps each `w01–w14` filename back to your
original PNG. To re-order the gallery, reshuffle the `<figure class="shot">`
blocks in `index.html`.

**App icon:** the icon doubles as favicon + social card seed. Replace
`assets/img/icon.svg` (or add `icon.png` and update the two references)
when your real icon exists.

## 🕹 Behaviour baked in

- **Live countdown** (hero tiles, navbar T-minus, download card) — all synced
  to `launchISO`, IST-aware.
- **Auto-unlock**: when the clock strikes launch, every APK button flips to
  *DOWNLOAD NOW* and actually downloads. No redeploy needed — just refresh.
- Locked before launch → playful toast. Trailer button behaves likewise.
- Works offline except fonts (falls back to system stacks).
- No names, roll numbers, contacts or college credentials are collected. PostHog analytics is wired up for anonymous visitor/event tracking once a project key is added (see below).

## 📊 PostHog analytics setup

> The automated PostHog setup wizard expects a framework project with a `package.json`. This site is plain static HTML/CSS/JS, so the wizard reports “nothing to set up.” Use the manual steps below — no build step or npm package is needed.

1. Create a PostHog project (or open an existing one).
2. Copy the **Project API Key** — it starts with `phc_`.
3. Open `js/analytics.js` and replace the placeholder in `POSTHOG.apiKey`.
4. If your project is on PostHog EU Cloud, also switch `apiHost` and `uiHost` to the EU URLs shown in that file.

The project API key is public by design and safe in client-side code. Do **not** put a personal API key in this repo.

Events tracked automatically:

- `$pageview` / `$pageleave`
- `site_loaded`
- `section_viewed`
- `scroll_depth` (25 / 50 / 75 / 100%)
- `nav_clicked`
- `apk_download_clicked` and `apk_download_started`
- `trailer_clicked`
- `share_clicked`, `share_completed`, `share_failed`
- `screenshot_opened`
- `faq_opened`

PostHog creates anonymous profiles for visitors automatically. If you later add a login or a known user ID, call:

```js
window.GTAAnalytics.identify("user_123", { email: "user@example.com" });
```

Session replay is disabled by default in `js/analytics.js`. Enable it only if you have consent.

## 🖼 Swapping the SVG art for real screenshots/art later

Every image is a self-contained `.svg` in `assets/img/`. Want photos instead?
Drop `hero.jpg` next to them and change the `src` in `index.html`
(the file names in the HTML are the single source of truth).

## ⚖️ Legal-ly running gag

GTA BHAUTI is an unofficial, student-made fan project created for creative fun.
Not affiliated with Rockstar Games, Take-Two, or any educational institution.
All characters, locations and institutes in the game are fictional. The footer
disclaimer covers it — please don't delete it.

*Made with ♥ in Bhauti. All rights reserved.*
