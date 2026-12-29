/* ============================================================
   GTA BHAUTI — POSTHOG ANALYTICS
   ------------------------------------------------------------
   Setup:
   1. Create a project at https://posthog.com
   2. Copy the "Project API Key" (starts with phc_)
   3. Paste it into POSTHOG.apiKey below.
   4. For EU Cloud, change both hosts to:
        apiHost: "https://eu.i.posthog.com"
        uiHost:  "https://eu.posthog.com"

   The project API key is public by design — it is safe to ship in
   client-side code. Never put a personal API key here.
   ============================================================ */
(function () {
  "use strict";

  const POSTHOG = {
    apiKey: "phc_BrzFJhzw2QtzwfMZMTRckHjQjvvq7fW4BCHSuBTJ8ris",
    apiHost: "https://us.i.posthog.com",
    uiHost: "https://us.posthog.com",

    /* Set to false to disable all analytics without removing the script. */
    enabled: true,

    /* Session replay is enabled; form inputs are masked for privacy. */
    sessionRecording: true,
  };

  const apiKey = window.POSTHOG_API_KEY || POSTHOG.apiKey;
  const isConfigured =
    typeof apiKey === "string" &&
    /^phc_[A-Za-z0-9]+$/.test(apiKey) &&
    !apiKey.includes("REPLACE");

  let ready = false;

  /* A safe no-op API keeps main.js working even before PostHog is configured. */
  window.GTAAnalytics = {
    capture: function () {},
    identify: function () {},
    reset: function () {},
    isReady: function () { return ready; },
  };

  if (!POSTHOG.enabled) return;

  /* Respect browser privacy opt-out signals before setting cookies/localStorage. */
  var dnt = navigator.doNotTrack || window.doNotTrack || navigator.msDoNotTrack;
  if (dnt === "1" || dnt === "yes" || navigator.globalPrivacyControl === true) {
    return;
  }

  if (!isConfigured) {
    console.info(
      "[GTA BHAUTI] PostHog is not configured yet. " +
      "Paste your project API key into js/analytics.js."
    );
    return;
  }

  /* Official PostHog loader snippet. */
  !function (t, e) {
    var o, n, p, r;
    e.__SV || (window.posthog = e, e._i = [], e.init = function (i, s, a) {
      function g(t, e) {
        var o = e.split(".");
        o.length === 2 && (t = t[o[0]], e = o[1]);
        t[e] = function () {
          t.push([e].concat(Array.prototype.slice.call(arguments, 0)));
        };
      }
      (p = t.createElement("script")).type = "text/javascript";
      p.async = true;
      p.src = s.api_host.replace(".i.posthog.com", "-assets.i.posthog.com") + "/static/array.js";
      (r = t.getElementsByTagName("script")[0]).parentNode.insertBefore(p, r);
      var u = e;
      void 0 !== a ? u = e[a] = [] : a = "posthog";
      u.people = u.people || [];
      u.toString = function (t) {
        var e = "posthog";
        return a !== "posthog" && (e += "." + a), t || (e += " (stub)"), e;
      };
      u.people.toString = function () {
        return u.toString(1) + ".people (stub)";
      };
      o = (
        "capture identify alias people.set people.set_once set_config register register_once " +
        "unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset " +
        "isFeatureEnabled onFeatureFlags getFeatureFlag getFeatureFlagPayload reloadFeatureFlags " +
        "group updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures getActiveMatchingSurveys " +
        "getSurveys getNextSurveyStep onSurveysLoaded onSessionId setPersonPropertiesForFlags " +
        "resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags " +
        "resetGroups onFeatureFlags getFeatureFlag getFeatureFlagPayload getFeatureFlagResult " +
        "getRemoteConfigPayload isFeatureEnabled getExperimentVariant getExperiments getExperiment " +
        "getExperimentVariant getActiveMatchingExperiments getActiveMatchingExperiments onExperimentsLoaded"
      ).split(" ");
      for (n = 0; n < o.length; n++) g(u, o[n]);
      e._i.push([i, s, a]);
    }, e.__SV = 1);
  }(document, window.posthog || []);

  window.posthog.init(apiKey, {
    api_host: POSTHOG.apiHost,
    ui_host: POSTHOG.uiHost,
    defaults: "2025-05-24",
    person_profiles: "always",
    capture_pageview: true,
    capture_pageleave: true,
    autocapture: true,
    disable_session_recording: !POSTHOG.sessionRecording,
    session_recording: POSTHOG.sessionRecording
      ? {
          maskAllInputs: true,
          maskTextSelector: ".ph-mask",
        }
      : undefined,
    persistence: "localStorage+cookie",
    loaded: function () {
      ready = true;
    },
  });

  /* Queued by the stub so these properties apply to the very first events. */
  window.posthog.register({
    site: "gta-bhauti",
    client_platform: "web",
    environment:
      location.hostname === "localhost" || location.hostname === "127.0.0.1"
        ? "development"
        : "production",
  });

  /* The stub queues calls until array.js finishes loading. */
  window.GTAAnalytics = {
    capture: function (event, properties) {
      window.posthog.capture(event, properties);
    },
    identify: function (distinctId, properties) {
      window.posthog.identify(distinctId, properties);
    },
    reset: function () {
      window.posthog.reset();
    },
    isReady: function () { return ready; },
  };

  /* Scroll-depth milestones (25 / 50 / 75 / 100%). */
  const depths = [25, 50, 75, 100];
  const fired = new Set();
  let ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      const percent = Math.min(100, Math.round((window.scrollY / max) * 100));
      depths.forEach(function (depth) {
        if (percent >= depth && !fired.has(depth)) {
          fired.add(depth);
          window.GTAAnalytics.capture("scroll_depth", {
            depth: depth,
            percent: percent,
          });
        }
      });
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
})();
