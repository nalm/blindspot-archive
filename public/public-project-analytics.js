(() => {
  "use strict";
  if (location.origin !== "https://impeach.nalm.info" || window.top !== window) return;
  const settings = document.getElementById("work-stats");
  if (!settings || !settings.hidden) return;

  const preference = "nalm-analytics:blindspot-archive";
  const cfPreference = preference + ":cloudflare";
  function allowed() {
    try {
      const choice = localStorage.getItem(cfPreference);
      if (choice !== null) return choice === "yes";
      return [null, "yes"].includes(localStorage.getItem(preference));
    } catch {
      // Never override an opt-out when storage cannot be read.
      return false;
    }
  }

  // One clean public landing per document, never SPA transitions or an analysis request.
  const publicPaths = ["/", "/archive", "/reference", ...settings.dataset.docPaths.split(" ")];
  if (publicPaths.includes(location.pathname) && !location.search && !location.hash &&
      !document.prerendering && !window.__nalmCounted && typeof fetch === "function" && allowed()) {
    window.__nalmCounted = true;
    let visit = 1;
    try {
      if (document.referrer && new URL(document.referrer).hostname === location.hostname) visit = 0;
    } catch { /* No usable referrer. */ }
    try {
      fetch("https://nalm-work-stats.nalm.workers.dev/collect", {
        method: "POST", credentials: "omit", mode: "cors", redirect: "error",
        referrerPolicy: "no-referrer", keepalive: true, cache: "no-store",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({ s: "blindspot-archive", v: visit }),
      }).catch(() => {});
    } catch { /* Tracking must not interrupt the app. */ }
  }

  const toggle = settings.querySelector("button");
  const status = settings.querySelector('[role="status"]');
  function render() {
    toggle.textContent = allowed() ? "Cloudflare 통계 끄기" : "Cloudflare 통계 켜기";
  }
  toggle.addEventListener("click", () => {
    try {
      localStorage.setItem(cfPreference, allowed() ? "no" : "yes");
      render();
      status.textContent = "다음 방문부터 적용됩니다.";
    } catch {
      status.textContent = "설정을 저장하지 못했습니다. 브라우저의 저장 설정을 확인해 주세요.";
    }
  });
  window.addEventListener("storage", render);
  render();
  settings.hidden = false;
})();
