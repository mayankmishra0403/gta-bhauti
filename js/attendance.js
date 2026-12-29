/* ============================================================
   GTA BHAUTI — Interactive Attendance Calculator
   100% client-side: no numbers are sent to any server or stored.
   Two exact mathematical modes are kept distinct:
   1. Recovery streak (classes attended AND held both increase by x):
        (A + x) / (H + x) >= T / 100
   2. Scheduled planner (R classes will be held; you attend k of them):
        (A + k) / (H + R) >= T / 100
   ============================================================ */
(function () {
  "use strict";

  const form = document.getElementById("calcForm");
  if (!form) return;

  const heldEl = document.getElementById("calcHeld");
  const attEl = document.getElementById("calcAttended");
  const targetEl = document.getElementById("calcTarget");
  const remEl = document.getElementById("calcRemaining");
  const errEl = document.getElementById("calcError");
  const pctEl = document.getElementById("resPct");
  const badgeEl = document.getElementById("resBadge");
  const mainBox = document.getElementById("resMainBox");
  const planBox = document.getElementById("resPlanBox");
  const personaEl = document.getElementById("resPersona");
  const subjTargetLabel = document.getElementById("subjTargetLabel");

  function readInt(input) {
    const raw = String(input.value).trim();
    if (raw === "") return NaN;
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) return NaN;
    return n;
  }

  function fpCeil(v) {
    // Guard against IEEE-754 dust like 10.000000000000002
    const nearest = Math.round(v);
    return Math.abs(v - nearest) < 1e-9 ? nearest : Math.ceil(v);
  }

  function fpFloor(v) {
    const nearest = Math.round(v);
    return Math.abs(v - nearest) < 1e-9 ? nearest : Math.floor(v);
  }

  function minStreakToTarget(A, H, T) {
    if (A / H * 100 >= T - 1e-9) return 0;
    let x = Math.max(1, fpCeil((T * H - 100 * A) / (100 - T)));
    while ((A + x) / (H + x) * 100 < T - 1e-9) x++;
    return x;
  }

  function minAttendOutOf(A, H, R, T) {
    // Minimum k in [0, R] such that (A + k) / (H + R) >= T/100.
    // Note: even when currently above target, a large remaining schedule R
    // can require attending a positive number of future classes.
    let k = Math.max(0, fpCeil((T * (H + R)) / 100 - A));
    while (k < R && (A + k) / (H + R) * 100 < T - 1e-9) k++;
    return Math.min(R, Math.max(0, k));
  }

  function safeSkips(A, H, T) {
    if ((A / H) * 100 < T - 1e-9) return 0;
    let s = Math.max(0, fpFloor((100 * A) / T - H));
    while (s > 0 && (A / (H + s)) * 100 < T - 1e-9) s--;
    while ((A / (H + s + 1)) * 100 >= T - 1e-9) s++;
    return s;
  }

  function plural(n, word) {
    return n + " " + word + (n === 1 ? "" : "es");
  }
  function lectureWord(n) {
    return n + (n === 1 ? " lecture" : " lectures");
  }

  function showError(msg) {
    errEl.textContent = msg;
    errEl.classList.add("show");
  }

  function clearError() {
    errEl.textContent = "";
    errEl.classList.remove("show");
  }

  /* ---------------- Multi-subject table ---------------- */
  const bodyEl = document.getElementById("subjTableBody");
  const subjFoot = document.getElementById("subjFootRow");

  const defaultSubjects = [
    { name: "Mathematics", h: 42, a: 35 },
    { name: "Computer Science", h: 50, a: 47 },
    { name: "Physics", h: 38, a: 28 },
    { name: "Engineering Drawing", h: 30, a: 28 },
  ];

  function statusTag(A, H, T) {
    if (H <= 0) return '<span class="tag-mini">—</span>';
    const pct = (A / H) * 100;
    if (pct >= T - 1e-9) {
      const s = safeSkips(A, H, T);
      return '<span class="tag-mini ok">Safe · ' + s + " skip" + (s === 1 ? "" : "s") + "</span>";
    }
    const x = minStreakToTarget(A, H, T);
    return '<span class="tag-mini bad">Attend next ' + x + "</span>";
  }

  function addSubjectRow(name = "", h = 0, a = 0) {
    if (bodyEl.rows.length >= 12) return;
    const tr = document.createElement("tr");
    tr.innerHTML =
      '<td><input class="subj-input name" type="text" maxlength="40" aria-label="Subject name" value=""></td>' +
      '<td><input class="subj-input num held" type="number" min="0" max="10000" step="1" inputmode="numeric" aria-label="Classes held"></td>' +
      '<td><input class="subj-input num att" type="number" min="0" max="10000" step="1" inputmode="numeric" aria-label="Classes attended"></td>' +
      '<td class="col-pct">—</td>' +
      '<td class="col-status">—</td>' +
      '<td><button type="button" class="subj-del" aria-label="Remove subject">&times;</button></td>';

    const nameIn = tr.querySelector(".name");
    const hIn = tr.querySelector(".held");
    const aIn = tr.querySelector(".att");
    nameIn.value = name;
    hIn.value = h;
    aIn.value = a;

    tr.querySelector(".subj-del").addEventListener("click", () => {
      tr.remove();
      computeSubjects();
    });
    [nameIn, hIn, aIn].forEach(el => el.addEventListener("input", computeSubjects));
    bodyEl.appendChild(tr);
  }

  function computeSubjects() {
    if (!bodyEl) return;
    const T = Number(targetEl.value);
    const target = Number.isFinite(T) && T > 0 && T < 100 ? T : 90;
    let totH = 0, totA = 0, validRows = 0, belowCount = 0;

    Array.from(bodyEl.rows).forEach(tr => {
      const h = Number(tr.querySelector(".held").value);
      const a = Number(tr.querySelector(".att").value);
      const pctCell = tr.querySelector(".col-pct");
      const stCell = tr.querySelector(".col-status");

      if (!Number.isFinite(h) || !Number.isFinite(a) || h <= 0 || a < 0 || a > h) {
        pctCell.textContent = "—";
        stCell.innerHTML = h > 0 && a > h
          ? '<span class="tag-mini bad">Attended &gt; held</span>'
          : '<span class="tag-mini">—</span>';
        return;
      }
      validRows++;
      totH += h;
      totA += a;
      const pct = (a / h) * 100;
      pctCell.textContent = pct.toFixed(1) + "%";
      stCell.innerHTML = statusTag(a, h, target);
      if (pct < target - 1e-9) belowCount++;
    });

    if (subjFoot) {
      const totPct = totH > 0 ? ((totA / totH) * 100).toFixed(2) + "%" : "—";
      let aggNote = "Enter subjects above";
      if (validRows > 0 && totH > 0) {
        if (totA / totH * 100 < target - 1e-9) {
          aggNote = "Attend next " + minStreakToTarget(totA, totH, target) + " overall";
        } else {
          const s = safeSkips(totA, totH, target);
          aggNote = "Aggregate safe · " + s + " skip" + (s === 1 ? "" : "s");
        }
      }
      subjFoot.innerHTML =
        "<td>Total (" + validRows + " subject" + (validRows === 1 ? "" : "s") + ")</td>" +
        "<td>" + totH + "</td><td>" + totA + "</td><td>" + totPct + "</td>" +
        '<td colspan="2">' + aggNote +
        (belowCount > 0 ? ' · <span style="color:var(--pink)">' + belowCount + " below target</span>" : "") +
        "</td>";
    }
  }

  /* ---------------- Main calculation ---------------- */
  function calculate() {
    const H = readInt(heldEl);
    const A = readInt(attEl);
    const T = Number(targetEl.value);
    const hasR = String(remEl.value).trim() !== "";
    const R = hasR ? readInt(remEl) : null;

    if (subjTargetLabel) subjTargetLabel.textContent = Number.isFinite(T) ? T + "%" : "90%";
    computeSubjects();

    if (!Number.isFinite(H) || !Number.isFinite(A)) {
      showError("Please enter whole numbers (0 or more) for classes held and classes attended.");
      return;
    }
    if (A > H) {
      showError("Classes attended (" + A + ") cannot be more than classes held (" + H + "). Check your numbers and try again.");
      return;
    }
    if (!Number.isFinite(T) || T <= 0 || T >= 100) {
      showError("Target attendance must be between 1% and 99% (for example 90 or 75).");
      return;
    }
    if (hasR && (!Number.isFinite(R) || R <= 0)) {
      showError("Scheduled classes remaining must be a whole number of 1 or more — or leave the field blank.");
      return;
    }

    clearError();

    if (H === 0) {
      pctEl.textContent = "0.00%";
      badgeEl.className = "res-badge warn";
      badgeEl.textContent = "NO CLASSES HELD YET";
      mainBox.innerHTML = "<b>Semester hasn't started — no pressure yet!</b><p>Once lectures begin, enter your total classes held and attended. Every single lecture you attend early on builds a comfortable buffer for later.</p>";
      planBox.innerHTML = "<b>Tip for day one</b><p>Start strong: attending your first 20–30 lectures builds the kind of cushion that protects you during fest season and exam week.</p>";
      personaEl.textContent = "Status: Freshman origin story loading…";
      return;
    }

    const pct = (A / H) * 100;
    pctEl.textContent = pct.toFixed(2) + "%";
    const gap = pct - T;

    if (gap >= 3) {
      badgeEl.className = "res-badge ok";
      badgeEl.textContent = "SAFE ZONE · ABOVE TARGET";
    } else if (gap >= -1e-9) {
      badgeEl.className = "res-badge warn";
      badgeEl.textContent = "ON TARGET · THIN BUFFER";
    } else {
      badgeEl.className = "res-badge bad";
      badgeEl.textContent = "SHORTAGE · BELOW " + T + "%";
    }

    if (pct < T - 1e-9) {
      const x = minStreakToTarget(A, H, T);
      mainBox.innerHTML =
        "<b>Attend your next " + lectureWord(x) + " in a row</b>" +
        "<p>To climb from " + pct.toFixed(2) + "% to " + T + "%, you need a streak of <strong>" + x + "</strong> consecutive classes attended (with zero skips). Each class you attend pulls the percentage up — the lower you go, the longer the streak required.</p>";
    } else {
      const s = safeSkips(A, H, T);
      mainBox.innerHTML =
        "<b>Buffer: " + lectureWord(s) + " safe to skip</b>" +
        "<p>You can miss up to <strong>" + s + "</strong> class" + (s === 1 ? "" : "es") + " (attending none of them) and your attendance will still stay at or above <strong>" + T + "%</strong>. Missing one more than that would drop you below target.</p>";
    }

    if (hasR) {
      const bestPct = ((A + R) / (H + R)) * 100;
      if (pct >= T - 1e-9) {
        const k = minAttendOutOf(A, H, R, T);
        const canMiss = R - k;
        planBox.innerHTML =
          "<b>Next " + R + " scheduled classes: attend " + k + "</b>" +
          "<p>Because those " + R + " lectures will be held whether you go or not, you need to attend at least <strong>" + k + "</strong> of them and can afford to miss up to <strong>" + canMiss + "</strong> to stay at or above " + T + "%.</p>";
      } else if (bestPct >= T - 1e-9) {
        const k = minAttendOutOf(A, H, R, T);
        const canMiss = R - k;
        planBox.innerHTML =
          "<b>Recovery possible: attend " + k + " of the next " + R + "</b>" +
          "<p>You can still hit " + T + "% within your remaining schedule. Attend at least <strong>" + k + "</strong> of your next <strong>" + R + "</strong> lectures (missing no more than " + canMiss + "). Attend all " + R + " if you want extra cushion.</p>";
      } else {
        planBox.innerHTML =
          "<b>Tough math: max reachable is " + bestPct.toFixed(2) + "%</b>" +
          "<p>Even if you attend <em>all</em> " + R + " remaining scheduled classes, you'll finish at <strong>" + bestPct.toFixed(2) + "%</strong> — below your " + T + "% target. You'd need more scheduled classes to be held to recover fully; keep attending every single one and check your official policy on condonation.</p>";
      }
    } else {
      planBox.innerHTML =
        "<b>Want an exact bunk plan?</b>" +
        "<p>Type how many classes are still left this semester in the <em>Remaining scheduled classes</em> field and we'll tell you the minimum you must attend out of those specific classes.</p>";
    }

    if (pct >= 97) {
      personaEl.textContent = "Campus persona: Babli-tier discipline — the register respects you. (Don't forget chai breaks!)";
    } else if (pct >= T - 1e-9) {
      personaEl.textContent = "Campus persona: Solid Star Student streak. Keep your buffer healthy before exam week.";
    } else if (pct >= T - 8) {
      personaEl.textContent = "Campus persona: Warning zone — one bad week and the warden starts asking questions. Show up tomorrow!";
    } else {
      personaEl.textContent = "Campus persona: Bunty energy detected! Time for an emergency attendance comeback arc.";
    }
  }

  form.addEventListener("submit", e => { e.preventDefault(); calculate(); });
  [heldEl, attEl, targetEl, remEl].forEach(el => el.addEventListener("input", calculate));

  document.querySelectorAll(".mode-tab[data-target-preset]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".mode-tab[data-target-preset]").forEach(b => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      targetEl.value = btn.dataset.targetPreset;
      calculate();
    });
  });

  const resetBtn = document.getElementById("calcReset");
  if (resetBtn) resetBtn.addEventListener("click", () => {
    heldEl.value = 50;
    attEl.value = 42;
    targetEl.value = 90;
    remEl.value = 30;
    document.querySelectorAll(".mode-tab[data-target-preset]").forEach(b => {
      const active = b.dataset.targetPreset === "90";
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", active ? "true" : "false");
    });
    calculate();
  });

  const addBtn = document.getElementById("addSubjectBtn");
  if (addBtn) addBtn.addEventListener("click", () => addSubjectRow("", 40, 30));

  const clearSubjBtn = document.getElementById("clearSubjectsBtn");
  if (clearSubjBtn) clearSubjBtn.addEventListener("click", () => {
    bodyEl.innerHTML = "";
    for (let i = 1; i <= 4; i++) addSubjectRow("Subject " + i, 0, 0);
    computeSubjects();
  });

  defaultSubjects.forEach(s => addSubjectRow(s.name, s.h, s.a));
  calculate();
})();
