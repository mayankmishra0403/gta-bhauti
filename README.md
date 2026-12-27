# GTA BHAUTI — GRAND THEFT ATTENDANCE 🔴🌆

> **90% attendance. 100% fun. Zero excuses.**
> Fan-made launch site for a student-made open-world campus adventure game set in
> **Bhauti, Kanpur**. Strictly unofficial, seriously funny.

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
assets/img/       ← handcrafted SVG artworks (characters, icon, spares)
assets/img/shots/ ← ⭐ NEW APP SCREENSHOTS (app01–app07 + legacy w01–w14, CREDITS map)
assets/apk/       ← legacy sideload folder (the site now launches via Google Play)
```

## ✏️ The 3 things to update before launch

Open **`js/main.js`** — everything lives in the `CONFIG` block at the top:

| # | Field         | What to put                                                                 |
|---|---------------|-----------------------------------------------------------------------------|
| 1 | `playStoreUrl`| Paste the Google Play Store link when published. Leave `""` to show “link coming soon” |
| 2 | `trailerUrl`  | Leave `""` for the mystery toast, or paste a YouTube link when the trailer drops |
| 3 | `launchISO`   | Launch moment (leave empty for "exams ke baad" mode, or set an ISO date). Countdown everywhere follows this |

**Screenshots:** the 7 new app captures (`app01–app07`) are optimized and wired
into the fixed hero background (`app01`, Main Gate), matching location rows,
gallery (with lightbox), interlude and trailer poster.
`assets/img/shots/CREDITS.txt` maps each filename back to its source. To
re-order the gallery, reshuffle the `<figure class="shot">` blocks in `index.html`.

**App icon:** the icon doubles as favicon + social card seed. Replace
`assets/img/icon.svg` (or add `icon.png` and update the two references)
when your real icon exists.

## 🕹 Behaviour baked in

- **Live countdown** (hero tiles, navbar T-minus, download card) — all synced
  to `launchISO`, IST-aware.
- **Auto-unlock**: when the clock strikes launch, every *Coming Soon* button
  opens the Play Store URL from `CONFIG.playStoreUrl`. No redeploy needed — just refresh.
- Before launch → playful locked toast. If the Play Store URL is still empty after
  launch, the button shows a “link coming soon” toast instead. Trailer button behaves likewise.
- Works offline except fonts (falls back to system stacks).
- No names, roll numbers, contacts or college credentials are collected. PostHog analytics is enabled for anonymous visitor/event tracking (see below).

## 📊 PostHog analytics setup

> The automated PostHog setup wizard expects a framework project with a `package.json`. This site is plain static HTML/CSS/JS, so the wizard reports “nothing to set up.” Use the manual steps below — no build step or npm package is needed.

1. The site is already connected to the **GTA BHAUTI** PostHog project on US Cloud; the key lives in `js/analytics.js` under `POSTHOG.apiKey`.
2. To switch projects later, copy the new **Project API Key** (`phc_...`) into `POSTHOG.apiKey`.
3. If the new project is on PostHog EU Cloud, also switch `apiHost` and `uiHost` to the EU URLs shown in that file.

The project API key is public by design and safe in client-side code. Do **not** put a personal API key in this repo.

Events tracked automatically:

- `$pageview` / `$pageleave`
- `site_loaded`
- `section_viewed`
- `scroll_depth` (25 / 50 / 75 / 100%)
- `nav_clicked`
- `launch_game_clicked`, `launch_game_started`, and `launch_game_link_missing`
- `trailer_clicked`
- `share_clicked`, `share_completed`, `share_failed`
- `screenshot_opened`
- `faq_opened`

PostHog creates anonymous profiles for visitors automatically. If you later add a login or a known user ID, call:

```js
window.GTAAnalytics.identify("user_123", { email: "user@example.com" });
```

### 👥 Users, devices, mobile-vs-web and replays

PostHog automatically attaches these properties to every event, so no extra custom code is needed:

| Property | What it tells you |
|---|---|
| `$device_type` | `Mobile`, `Tablet`, or `Desktop` |
| `$os` / `$os_version` | Android, iOS, Windows, macOS, Linux, etc. |
| `$browser` / `$browser_version` | Chrome, Safari, Firefox, etc. |
| `$device_id` | PostHog's anonymous browser/device ID |
| `$session_id` | One browsing session |
| `$screen_width` / `$viewport_width` | Screen and viewport size |
| `$current_url` / `$referrer` / `$utm_*` | Landing page and campaign source |

Because this is a single-page static website, `client_platform` is always `web`. `$device_type: Mobile` means **mobile web browser**, not the Android game. To track game users separately, add the PostHog Android SDK inside the game itself.

#### In the PostHog UI

1. **Unique users** — Product Analytics → New insight → Trends → event `$pageview` → metric **Unique users**.
2. **Sessions** — same setup, metric **Unique sessions**.
3. **Mobile vs desktop web** — add a breakdown by `$device_type`.
4. **OS / browser** — add breakdowns by `$os` and `$browser`.
5. **Session replays** — open **Session replay** in the sidebar, then filter by `$device_type`, `$os`, `$browser`, or `$current_url`. Replays can take a few minutes to appear after a visit.

Session replay is enabled in `js/analytics.js` with form-input masking on. Inputs are masked automatically; add the `ph-mask` class to any additional element whose text should be hidden from replays.

#### Unique device count with HogQL

PostHog has no built-in “unique devices” metric, so use a SQL insight:

```sql
SELECT
  count(DISTINCT properties.$device_id) AS devices,
  count(DISTINCT person_id) AS users,
  count(DISTINCT properties.$session_id) AS sessions
FROM events
WHERE event = '$pageview'
  AND timestamp >= now() - INTERVAL 7 DAY
```

Split by device type / OS / browser:

```sql
SELECT
  properties.$device_type AS device_type,
  properties.$os AS os,
  properties.$browser AS browser,
  count(DISTINCT properties.$device_id) AS devices,
  count(DISTINCT person_id) AS users,
  count(DISTINCT properties.$session_id) AS sessions
FROM events
WHERE event = '$pageview'
  AND timestamp >= now() - INTERVAL 7 DAY
GROUP BY device_type, os, browser
ORDER BY users DESC
```

> “Users” are anonymous browser profiles because the site has no login. Clearing cookies, using incognito, or switching browsers creates a new user/device ID. For real logged-in user counting, call `GTAAnalytics.identify()` with a stable user ID.

## 🖼 Swapping the SVG art for real screenshots/art later

Every image is a self-contained `.svg` in `assets/img/`. Want photos instead?
Drop `hero.jpg` next to them and change the `src` in `index.html`
(the file names in the HTML are the single source of truth).

## ⚖️ Legal-ly running gag

GTA BHAUTI — Grand Theft Attendance is an unofficial, student-made fan project
created for creative fun. Not affiliated with Rockstar Games, Take-Two, or any
educational institution. "Grand Theft Auto" and all related marks are trademarks
of their respective owners. All characters, locations and institutes in the game
are fictional. The footer disclaimer covers it — please don't delete it.

*Made with ♥ in Bhauti. All rights reserved.*
