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
  const blocked = globalThis.navigator?.globalPrivacyControl === true || globalThis.navigator?.doNotTrack === '1' ||
    window.doNotTrack === '1' || globalThis.navigator?.msDoNotTrack === '1';
  // Only use public sharing tags to decide eligibility. Never send or persist them.
  function publicShare(url) {
    if (url.username || url.password || (url.hash && url.hash !== '#_=_')) return false;
    const seen = new Set();
    for (const [name, value] of url.searchParams) {
      const key = name.toLowerCase();
      if (seen.has(key) || !value || value.length > 1024) return false;
      seen.add(key);
      if (/^utm_(source|medium|campaign|id|term|content|source_platform|creative_format|marketing_tactic)$/.test(key)) {
        if (!/^[\p{L}\p{N} ._~-]+$/u.test(value)) return false;
      } else if (/^(fbclid|igsh|igshid|mibextid|twclid|xmt|si|t)$/.test(key)) {
        if (!/^[A-Za-z0-9._~+\/-]+={0,2}$/.test(value)) return false;
      } else if (key === 's') {
        if (!/^\d{1,3}$/.test(value)) return false;
      } else if (/^(ref|from|source|share)$/.test(key)) {
        if (!/^(threads(?:\.net|\.com)?|instagram|ig|facebook|fb|x|twitter|kakao|kakaotalk|kakao_link|kakaolink|카카오톡)$/i.test(value)) return false;
      } else {
        return false;
      }
    }
    // X shares may include the s/t pair. A lone t can refer to a private token.
    return seen.has('s') === seen.has('t');
  }
  const publicLanding = publicPaths.includes(location.pathname) && publicShare(new URL(location.href)) && allowed();
  function count() {
    if (!publicLanding) return;
    if (!blocked && publicPaths.includes(location.pathname) && publicShare(new URL(location.href)) &&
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
  }
  if (document.prerendering) document.addEventListener?.('prerenderingchange', count, {once: true});
  else count();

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
  if (blocked) {
    toggle.hidden = true;
    status.textContent = '브라우저 설정에 따라 Cloudflare 통계를 수집하지 않습니다.';
  }
  settings.hidden = false;
})();
