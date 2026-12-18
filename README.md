# GTA BHAUTI — GRAND THEFT ATTENDANCE 🔴🌆

> **90% attendance. 100% chaos.**
> Fan-made launch site for a student-made open-world campus game set in
> **PSIT Kanpur, Bhauti**. Completely unofficial. Beautifully unserious.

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
- Fully anonymous: no names, no contacts, no tracking — the college knows nothing. 🤫

## 🖼 Swapping the SVG art for real screenshots/art later

Every image is a self-contained `.svg` in `assets/img/`. Want photos instead?
Drop `hero.jpg` next to them and change the `src` in `index.html`
(the file names in the HTML are the single source of truth).

## ⚖️ Legal-ly running gag

GTA BHAUTI is a parody made by students, for laughs. Not affiliated with
Rockstar Games, Take-Two, Netflix, or PSIT. The footer disclaimer covers it —
don't delete it, it's load-bearing humor.

*Made somewhere in Bhauti. All wrongs reserved.*
