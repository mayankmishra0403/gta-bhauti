/* ============================================================
   GTA BHAUTI — GRAND THEFT ATTENDANCE
   main.js · vanilla, no dependencies
   ============================================================ */

/* ════════════════════════════════════════════════════════════
   ⚙️  CONFIG — EDIT THESE THREE LINES BEFORE LAUNCH
   ════════════════════════════════════════════════════════════ */
const CONFIG = {

  /* 1️⃣ GOOGLE PLAY STORE LINK & LIVE FLAG:
        Real Play Store listing URL (package com.gta.bhauti).
        While playStoreLive is false (in review / closed testing), [data-store-link]
        buttons keep href="/devlog" so visitors never hit a 404 Play page.
        AT PUBLIC LAUNCH: simply change playStoreLive to true — all store buttons
        immediately point to playStoreUrl and show "GET IT ON GOOGLE PLAY".         */
  playStoreUrl: "https://play.google.com/store/apps/details?id=com.gta.bhauti",
  playStoreLive: false,

  /* 2️⃣ TRAILER LINK — paste a YouTube link (watch or shorts) when the official
        trailer drops; leave "" while the trailer is still being edited.          */
  trailerUrl: "",

  /* 3️⃣ OPTIONAL LAUNCH MOMENT (ISO). Only used if countdown elements are added
        back to the page; leave "" for the honest "exams ke baad / TBA" status.    */
  launchISO: "",
};

/* ── derived flags ─────────────────────────────────────────── */
const LAUNCH_MS   = CONFIG.launchISO ? new Date(CONFIG.launchISO).getTime() : NaN;
const hasLaunchDate = Number.isFinite(LAUNCH_MS);
const isUnlocked  = () => hasLaunchDate && Date.now() >= LAUNCH_MS;

/* ── tiny helpers ──────────────────────────────────────────── */
const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const pad = (n, l = 2) => String(Math.max(0, n)).padStart(l, "0");
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* analytics — safely no-ops until PostHog is configured */
const track = (event, props = {}) => window.GTAAnalytics?.capture(event, props);

/* ============================================================
   TOAST
   ============================================================ */
const toastEl = $("#toast");
let toastTimer;
function toast(msg, ms = 2800) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), ms);
}

/* ============================================================
   COUNTDOWN (single source of truth: CONFIG.launchISO)
   ============================================================ */
const cd = {
  d: $("#cdDays"), h: $("#cdHours"), m: $("#cdMins"), s: $("#cdSecs"),
  nav: $("#navTimer"), compact: $("#cdCompact"), head: $(".cd-head"),
};
const UNLOCKS = {
  launchBtns: $$(".js-launch-btn"),
  trailerBtns: $$(".js-trailer-btn"),
};
const LAUNCH_TOAST_FALLBACK = "🔒 Game abhi closed testing mein hai. Public launch updates ke liye Development Diary dekho!";

/* Progressive store links: elements with [data-store-link] open Google Play as soon
   as CONFIG.playStoreLive is true (and playStoreUrl is set); until then they fall
   back to their href (devlog) so nobody lands on an unpublished Play listing. */
(function syncStoreLinks() {
  const url = (CONFIG.playStoreUrl || "").trim();
  if (!CONFIG.playStoreLive || !url) return;
  $$("[data-store-link]").forEach(el => {
    el.setAttribute("href", url);
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener noreferrer");
    const label = el.querySelector("[data-store-label]");
    if (label && el.dataset.storeLiveLabel) label.textContent = el.dataset.storeLiveLabel;
  });
})();

function unlockUI() {
  UNLOCKS.launchBtns.forEach(b => {
    b.classList.add("launch-ready");
    b.removeAttribute("data-toast");
  });
  UNLOCKS.trailerBtns.forEach(b => b.removeAttribute("data-toast"));
  if (cd.head) cd.head.innerHTML = '<span class="grad-text">★ NOW LIVE — WHAT ARE YOU WAITING FOR? ★</span>';
}

function tick() {
  if (!hasLaunchDate) {
    if (cd.d) cd.d.textContent = "??";
    if (cd.h) cd.h.textContent = "??";
    if (cd.m) cd.m.textContent = "??";
    if (cd.s) cd.s.textContent = "??";
    if (cd.nav) cd.nav.textContent = "EXAMS KE BAAD";
    if (cd.compact) cd.compact.textContent = "JAB EXAMS KHATAM, TAB GAME SHURU";
    if (cd.head) cd.head.innerHTML = 'LAUNCHING: <span class="grad-text">SEEDHA EXAMS KE BAAD</span> <span style="opacity:.75;font-size:.85em">(DATE POOCHNA MANA HAI)</span>';
    clearInterval(countInterval);
    return;
  }

  const diff = LAUNCH_MS - Date.now();

  if (diff <= 0) {
    if (cd.d) cd.d.textContent = "00";
    if (cd.h) cd.h.textContent = "00";
    if (cd.m) cd.m.textContent = "00";
    if (cd.s) cd.s.textContent = "00";
    if (cd.nav) cd.nav.textContent = "LIVE NOW";
    if (cd.compact) cd.compact.textContent = "ITS OUT — GO GO GO";
    unlockUI();
    clearInterval(countInterval);
    return;
  }

  const dd = Math.floor(diff / 86400000);
  const hh = Math.floor(diff / 3600000) % 24;
  const mm = Math.floor(diff / 60000) % 60;
  const ss = Math.floor(diff / 1000) % 60;

  if (cd.d) cd.d.textContent = pad(dd);
  if (cd.h) cd.h.textContent = pad(hh);
  if (cd.m) cd.m.textContent = pad(mm);
  if (cd.s) cd.s.textContent = pad(ss);
  if (cd.nav) cd.nav.textContent = `${pad(dd)}D ${pad(hh)}:${pad(mm)}:${pad(ss)}`;
  if (cd.compact) cd.compact.textContent =
    `${pad(dd)} DAYS : ${pad(hh)} HRS : ${pad(mm)} MIN : ${pad(ss)} SEC`;
}
const countInterval = setInterval(tick, 1000);
tick();

/* ============================================================
   COMING SOON + TRAILER BUTTON BEHAVIOUR
   ============================================================ */
$$(".js-launch-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const unlocked = isUnlocked();
    const playStoreUrl = CONFIG.playStoreUrl.trim();
    const placement = btn.closest("#download") ? "download_section" : "hero";

    track("launch_game_clicked", {
      unlocked,
      has_play_store_url: Boolean(playStoreUrl),
      placement,
    });

    if (!unlocked) { toast(btn.dataset.toast || LAUNCH_TOAST_FALLBACK); return; }

    if (!playStoreUrl) {
      track("launch_game_link_missing", { placement });
      toast("🚀 Play Store link coming soon. Stay tuned!");
      return;
    }

    track("launch_game_started", { url: playStoreUrl });
    window.open(playStoreUrl, "_blank", "noopener");
  });
});

$$(".js-trailer-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    track("trailer_clicked", {
      has_trailer_url: Boolean(CONFIG.trailerUrl),
      unlocked: isUnlocked(),
      placement: btn.closest("#media") ? "media_section" : "hero",
    });

    if (CONFIG.trailerUrl) { window.open(CONFIG.trailerUrl, "_blank", "noopener"); return; }
    toast(btn.dataset.toast || "🎬 Trailer abhi edit mein hai. Tab tak field captures aur guides explore karo!");
  });
});

/* share button — Web Share API with clipboard fallback */
const shareBtn = $(".js-share-btn");
if (shareBtn) shareBtn.addEventListener("click", async () => {
  const data = { title: "GTA BHAUTI — Grand Theft Attendance",
                 text: "90% attendance. 100% fun. Zero excuses. Bhauti is coming 👀",
                 url: location.href };
  track("share_clicked", { method: navigator.share ? "native" : "clipboard" });
  try {
    if (navigator.share) {
      await navigator.share(data);
      track("share_completed", { method: "native" });
    } else {
      await navigator.clipboard.writeText(location.href);
      track("share_completed", { method: "clipboard" });
      toast("🔗 Link copied. Share it with your squad.");
    }
  } catch (err) {
    if (err?.name !== "AbortError") track("share_failed", { reason: err?.name || "unknown" });
  }
});

/* ============================================================
   PRELOADER CINEMATIC
   ============================================================ */
const PL_TIPS = [
  "TIP: NEVER SKIP THE FIRST LECTURE. IT SETS THE TONE FOR THE DAY. NO EXCUSES.",
  "TIP: A QUICK CHAI BREAK IS THE BEST LOADING SCREEN. EARN IT FIRST.",
  "TIP: A FRIEND WITH 94% ATTENDANCE = GREAT STUDY BUDDY. CHOOSE WISELY.",
  "TIP: LIBRARY SEATS BY THE WINDOW ARE A LEGENDARY RARE DROP. CLAIM EARLY.",
  "TIP: KEEP YOUR ATTENDANCE ABOVE 90% AND YOUR EXCUSES AT ZERO.",
];
const PL_STAGES = [
  "WARMING UP THE SUNSET…",
  "CHECKING THE ATTENDANCE REGISTER…",
  "TUNING THE CAMPUS RADIO…",
  "LOADING CHAI & SAMOSAS (SIMULATED)…",
  "LOADING 80 ACRES OF ADVENTURE…",
];

function finishBoot() {
  document.body.classList.remove("is-preloading");
  bootHero();
}

(function preloader() {
  const box   = $("#preloader");
  /* When no preloader exists, boot runs at the bottom of this file once
     IntersectionObserver (`io`) and observeReveals() are initialised. */
  if (!box) return;
  const fill  = $("#plBarFill");
  const pct   = $("#plPct");
  const stat  = $("#plStatusTxt");
  const tip   = $("#plTip");

  let p = 0, stage = 0, tipIdx = 0, doneFlag = false;
  const t0 = performance.now();
  if (tip) tip.textContent = PL_TIPS[0];
  const tipTimer = setInterval(() => {
    tipIdx = (tipIdx + 1) % PL_TIPS.length;
    if (tip) tip.textContent = PL_TIPS[tipIdx];
  }, 1600);

  function paint() {
    if (fill) fill.style.width = p + "%";
    if (pct)  pct.textContent  = Math.round(p) + "%";
  }
  function finish() {
    if (doneFlag) return; doneFlag = true;
    clearInterval(grow); clearInterval(tipTimer);
    if (fill) fill.style.width = "100%";
    if (pct)  pct.textContent  = "100%";
    if (stat) stat.textContent = "WELCOME TO BHAUTI.";
    setTimeout(() => {
      box.classList.add("done");
      document.body.classList.remove("is-preloading");
      bootHero();
    }, 350);
  }

  const grow = setInterval(() => {
    p = Math.min(p + 5 + Math.random() * 9, 92);
    paint();
    const nextStage = Math.min(Math.floor(p / 20), PL_STAGES.length - 1);
    if (nextStage !== stage && stat) { stage = nextStage; stat.textContent = PL_STAGES[stage]; }
  }, 110);

  window.addEventListener("load", () => {
    const wait = Math.max(0, 700 - (performance.now() - t0));
    p = 100; paint();
    setTimeout(finish, wait);
  });
  setTimeout(finish, 2000);          // hard fallback (never trap visitors)
})();

/* ============================================================
   TEXT SPLITTER (mask-reveal headings)
   ============================================================ */
let wordSeed = 0;
function splitWords(root) {
  const walk = node => {
    [...node.childNodes].forEach(ch => {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach(part => {
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          if (!part) return;
          const w = document.createElement("span"); w.className = "word";
          w.style.setProperty("--wi", wordSeed++);
          const i = document.createElement("i"); i.textContent = part;
          w.appendChild(i); frag.appendChild(w);
        });
        node.replaceChild(frag, ch);
      } else if (ch.nodeType === 1 && ch.tagName !== "BR") walk(ch);
    });
  };
  walk(root);
}
$$("[data-split]").forEach(splitWords);

/* ============================================================
   SCROLL REVEALS
   ============================================================ */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("rv-in");

    /* animated stat counters */
    if (e.target.matches(".stat")) runCounter(e.target);

    /* skill bars */
    if (e.target.matches(".lg-card"))
      $$(".bar b", e.target).forEach(b => { b.style.width = (b.dataset.bar || 0) + "%"; });

/* progress bars */
    $$("[data-bar-fill]", e.target).forEach(b => { b.style.width = (b.dataset.barFill || 0) + "%"; });

    io.unobserve(e.target);
  });
}, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });

function observeReveals() {
  $$("[data-reveal], [data-split]").forEach(el => {
    /* hero reveals are triggered by bootHero() */
    if (el.closest(".hero")) return;
    if (el.dataset.rvObserved) return;
    el.dataset.rvObserved = "1";
    /* gentle cascade for sibling [data-reveal] cards in the same grid */
    if (el.hasAttribute("data-reveal") && el.parentElement) {
      const sibs = $$("[data-reveal]", el.parentElement).indexOf(el);
      if (sibs > 0) el.style.setProperty("--rd", (Math.min(sibs, 6) * 90) + "ms");
    }
    io.observe(el);
  });
}

function runCounter(statEl) {
  const num = statEl.querySelector("[data-count]");
  if (!num || num.dataset.done) return;
  num.dataset.done = "1";
  const target = parseInt(num.dataset.count, 10) || 0;
  const pre  = num.dataset.prefix || "";
  const suf  = num.dataset.suffix || "";
  const padL = parseInt(num.dataset.pad || "0", 10);
  const dur  = 1500, t0 = performance.now();

  (function frame(t) {
    const k = Math.min((t - t0) / dur, 1);
    const eased = 1 - Math.pow(1 - k, 3);
    let v = String(Math.round(target * eased));
    if (padL) v = v.padStart(padL, "0");
    num.textContent = pre + v + suf;
    if (k < 1) requestAnimationFrame(frame);
  })(t0);
}

/* ============================================================
   NAV — solid on scroll, hide on scroll-down, anchors, burger
   ============================================================ */
const nav = $("#siteNav");
const burger = $("#burger");
let lastY = scrollY, navTick = false;

function navOnScroll() {
  const y = scrollY;
  if (!navTick) {
    navTick = true;
    requestAnimationFrame(() => {
      navTick = false;
      if (nav) {
        const alwaysSolid = nav.dataset.alwaysSolid === "true";
        nav.classList.toggle("nav-solid", alwaysSolid || y > 30);
        if (alwaysSolid) {
          nav.classList.remove("nav-hidden");
        } else {
          const goingDown = y > lastY + 6 && y > 420;
          const goingUp   = y < lastY - 6;
          if (goingDown && !document.body.classList.contains("menu-open"))
            nav.classList.add("nav-hidden");
          else if (goingUp) nav.classList.remove("nav-hidden");
        }
      }
      lastY = y;
    });
  }
}
navOnScroll();
addEventListener("scroll", navOnScroll, { passive: true });

if (burger) burger.addEventListener("click", () => {
  const open = document.body.classList.toggle("menu-open");
  burger.setAttribute("aria-expanded", String(open));
});
$$(".mmenu-links a").forEach(a => a.addEventListener("click", () => {
  document.body.classList.remove("menu-open");
  if (burger) burger.setAttribute("aria-expanded", "false");
}));

/* smooth same-page anchor jumps; cross-page links navigate normally */
$$(".js-anchor").forEach(a => {
  a.addEventListener("click", ev => {
    const targetSel = a.dataset.target || "";
    const t = targetSel.startsWith("#") ? $(targetSel) : null;
    track("nav_clicked", {
      target: targetSel || a.getAttribute("href"),
      label: a.textContent.trim(),
    });
    if (t) {
      ev.preventDefault();
      t.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", targetSel);
    }
  });
});

/* active-section highlighting on home (does not override aria-current page links) */
const seenSections = new Set();
const secObs = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const id = "#" + e.target.id;
  $$(".nav-links a[data-target]").forEach(a =>
    a.classList.toggle("active", a.dataset.target === id)
  );
  if (!seenSections.has(e.target.id)) {
    seenSections.add(e.target.id);
    track("section_viewed", { section: e.target.id });
  }
}), { rootMargin: "-42% 0px -52% 0px" });
["game", "bhauti", "legends", "media", "download"].forEach(id => {
  const s = document.getElementById(id);
  if (s) secObs.observe(s);
});

/* ============================================================
   MARQUEE — duplicate content for a seamless infinite loop
   ============================================================ */
(function marquee() {
  const track = $("#marqueeTrack");
  if (!track) return;
  track.appendChild(track.firstElementChild.cloneNode(true));
})();

/* ============================================================
   PARALLAX (rAF — locations, hero bg, cursor glow)
   ============================================================ */
const pxTargets = $$("[data-parallax]");
const heroBg = $("[data-hero-bg]");
const glow = $("#heroGlow");
const prog = document.querySelector(".scroll-progress i");
let mouseX = innerWidth / 2, mouseY = innerHeight / 2, gx = mouseX, gy = mouseY;

addEventListener("pointermove", e => { mouseX = e.clientX; mouseY = e.clientY; }, { passive: true });

function raf() {
  const vh = innerHeight;

  pxTargets.forEach(m => {
    const r = m.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) return;      // off-screen skip
    const prog = (r.top + r.height / 2 - vh / 2) / vh;    // −0.5 … 0.5-ish
    m.style.setProperty("--py", (prog * -6).toFixed(2));
  });

  if (heroBg && !REDUCED) {
    const y = Math.min(scrollY, vh);
    heroBg.style.transform = `translateY(${(y * 0.18).toFixed(1)}px) scale(1.02)`;
  }

  if (glow && !REDUCED) {
    gx += (mouseX - gx) * 0.08;
    gy += (mouseY - gy) * 0.08;
    glow.style.transform = `translate(${gx.toFixed(1)}px, ${gy.toFixed(1)}px)`;
  }

  if (prog) {
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? (scrollY / max).toFixed(4) : 0})`;
  }

  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

/* ============================================================
   SCREENSHOT LIGHTBOX
   ============================================================ */
(function lightboxInit() {
  const shots = $$(".shot");
  const data = shots.map(sh => {
    const im = sh.querySelector("img");
    return im ? {
      el: sh,
      src: im.getAttribute("src"),
      cap: (sh.querySelector("figcaption")?.textContent || "").trim(),
    } : null;
  }).filter(Boolean);
  if (!data.length) return;

  const lb = document.createElement("div");
  lb.id = "lightbox";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.setAttribute("aria-label", "Screenshot viewer");
  lb.innerHTML =
    '<figure class="lb-figure">' +
      '<img id="lbImg" alt="GTA BHAUTI screenshot" />' +
      '<figcaption class="lb-cap" id="lbCap"></figcaption>' +
      '<button class="lb-btn lb-close" aria-label="Close">&#215;</button>' +
      '<button class="lb-btn lb-prev"  aria-label="Previous">&#8249;</button>' +
      '<button class="lb-btn lb-next"  aria-label="Next">&#8250;</button>' +
    '</figure>';
  document.body.appendChild(lb);

  const img = $("#lbImg", lb), cap = $("#lbCap", lb);
  let idx = 0, lastFocus = null;

  function render() {
    const it = data[idx];
    img.src = it.src;
    cap.textContent = it.cap;
    [idx + 1, idx - 1].forEach(n => {          // preload neighbours
      const nxt = data[((n % data.length) + data.length) % data.length];
      if (nxt) { const pre = new Image(); pre.src = nxt.src; }
    });
  }
  function open() { lastFocus = document.activeElement; lb.classList.add("open"); document.body.style.overflow = "hidden"; render(); }
  function close() { lb.classList.remove("open"); document.body.style.overflow = ""; lastFocus?.focus?.(); }
  function step(d) { idx = (idx + d + data.length) % data.length; render(); }

  data.forEach((it, i) => it.el.addEventListener("click", () => {
    idx = i;
    track("screenshot_opened", { index: i + 1, caption: it.cap });
    open();
  }));
  $(".lb-close", lb).addEventListener("click", close);
  $(".lb-prev",  lb).addEventListener("click", () => step(-1));
  $(".lb-next",  lb).addEventListener("click", () => step(1));
  lb.addEventListener("click", e => { if (e.target === lb || e.target === img.parentElement) close(); });
  addEventListener("keydown", e => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "ArrowRight") step(1);
  });
})();

/* ============================================================
   FAQ — track which questions people actually open
   ============================================================ */
$$(".faq-item").forEach(item => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    track("faq_opened", {
      question: (item.querySelector("summary")?.textContent || "").trim(),
    });
  });
});

/* ============================================================
   BOOT — fire hero reveal after the preloader curtain lifts
   ============================================================ */
function bootHero() {
  const heroSeq = $$('.hero [data-reveal], .hero [data-split]');
  heroSeq.forEach((el, i) => el.style.setProperty("--rd", (i * 110) + "ms"));
  requestAnimationFrame(() =>
    requestAnimationFrame(() => heroSeq.forEach(el => el.classList.add("rv-in")))
  );
  /* safety: make sure everything else on the page is wired */
  observeReveals();
}

/* Boot sequence — runs only after `io` and observeReveals are initialised */
if ($("#preloader")) {
  observeReveals(); // preloader's async finish() calls finishBoot() -> bootHero()
} else {
  finishBoot();     // removes any preloading class + runs bootHero() + observeReveals()
}

/* baseline site event, useful for filtering pre-launch vs live traffic */
track("site_loaded", { launch_phase: isUnlocked() ? "live" : "prelaunch" });
