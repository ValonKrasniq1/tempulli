/* Sa kohe e lexon nje lajm lexuesi (vetem kur faqja eshte e dukshme) dhe deri ku e skrollon (%).
   Dergohet kur lexuesi largohet / mbyll / kalon ne aplikacion tjeter (fetch keepalive). */
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function scrollPct(): number {
  // Matet vetem teksti i lajmit (jo lajmet e lidhura, shpalljet dhe footer-i poshte tij)
  const art = document.querySelector("[data-read-body]") || document.querySelector("article");
  if (art) {
    const r = art.getBoundingClientRect();
    if (r.height > 120) return Math.round(Math.max(0, Math.min(1, (window.innerHeight - r.top) / r.height)) * 100);
  }
  const doc = document.documentElement;
  const max = Math.max(1, doc.scrollHeight);
  return Math.round(Math.min(1, (window.scrollY + window.innerHeight) / max) * 100);
}

export function startReadTracking(sessionId: string, path: string): () => void {
  if (!URL_ || !KEY || typeof window === "undefined") return () => {};
  let visibleMs = 0;
  let last = Date.now();
  let maxScroll = scrollPct();
  let lastSent = -1;

  const tick = () => {
    const now = Date.now();
    if (document.visibilityState === "visible") visibleMs += now - last;
    last = now;
  };
  const onScroll = () => { maxScroll = Math.max(maxScroll, scrollPct()); };
  const send = () => {
    tick();
    const seconds = Math.round(visibleMs / 1000);
    if (seconds < 1 || seconds === lastSent) return;
    lastSent = seconds;
    try {
      void fetch(`${URL_}/rest/v1/rpc/track_read`, {
        method: "POST",
        keepalive: true,
        headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ p_session: sessionId, p_path: path, p_seconds: seconds, p_scroll: maxScroll }),
      }).catch(() => {});
    } catch {}
  };
  const onVis = () => {
    if (document.visibilityState === "hidden") send();
    else last = Date.now();
  };

  const timer = window.setInterval(tick, 1000);
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVis);
  window.addEventListener("pagehide", send);

  return () => {
    send();
    window.clearInterval(timer);
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("pagehide", send);
  };
}
