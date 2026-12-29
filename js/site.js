/* ============================================================
   GTA BHAUTI — Small site utilities (contact composer & copy email)
   No form data is sent to or stored by our web servers.
   ============================================================ */
(function () {
  "use strict";

  /* Copy email button */
  document.querySelectorAll("[data-copy-email]").forEach(function (btn) {
    btn.addEventListener("click", async function () {
      const email = btn.getAttribute("data-copy-email") || "gtabhauti@gmail.com";
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(email);
        btn.textContent = "COPIED ✓";
        if (window.GTAAnalytics) window.GTAAnalytics.capture("email_copied", { email: email });
      } catch (e) {
        window.location.href = "mailto:" + email;
        btn.textContent = original;
      }
      setTimeout(function () { btn.textContent = original; }, 2000);
    });
  });

  /* Contact message composer — opens visitor's own email client via mailto: */
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    const name = (document.getElementById("cfName")?.value || "").trim();
    const reply = (document.getElementById("cfEmail")?.value || "").trim();
    const topic = (document.getElementById("cfTopic")?.value || "General enquiry").trim();
    const msg = (document.getElementById("cfMessage")?.value || "").trim();
    const note = document.getElementById("cfNote");

    if (!name || !msg) {
      if (note) note.textContent = "Please add your name and a short message before opening your email app.";
      return;
    }

    const subject = "[GTA BHAUTI] " + topic + " — " + name;
    const lines = [
      "Hi GTA BHAUTI team,",
      "",
      msg,
      "",
      "— " + name + (reply ? " (" + reply + ")" : ""),
    ];
    const href = "mailto:gtabhauti@gmail.com?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(lines.join("\n"));

    if (note) {
      note.textContent = "Opening your email app with the message pre-filled… If nothing opens, email us directly at gtabhauti@gmail.com.";
    }
    window.location.href = href;

    if (window.GTAAnalytics) window.GTAAnalytics.capture("contact_composer_opened", { topic: topic });
  });
})();
