/* Vetem lexues REALE: bot-et e njohura perjashtohen, dhe nje vizite numerohet
   vetem kur ka shenja njeriu (prekje, levizje e miut, skrollim, tastiere)
   ose kur faqja mbetet e hapur dhe e dukshme te pakten 10 sekonda.
   Perdoret per leximet (page_views) dhe per reklamat (shfaqje/klikime). */

const BOT_UA =
  /bot|crawl|spider|slurp|scrap|fetch|preview|headless|phantom|puppeteer|playwright|selenium|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|vercel|electron|facebookexternalhit|facebookcatalog|meta-externalagent|meta-externalfetcher|adsbot|mediapartners|google-inspectiontool|googleother|apis-google|feedfetcher|bingpreview|applebot|yandex|baidu|bytespider|petalbot|ahrefs|semrush|mj12|dotbot|dataforseo|seznam|sogou|exabot|gptbot|chatgpt|oai-searchbot|claudebot|claude-web|anthropic|ccbot|perplexity|amazonbot|cohere|diffbot|python|curl|wget|httpclient|okhttp|axios|node-fetch|undici|go-http|java\/|libwww|httpie|postman|insomnia|telegrambot|twitterbot|linkedinbot|discordbot|slackbot|skypeuripreview|embedly|quora link|pinterestbot|redditbot|vkshare|w3c_validator/i;

export function isBot(): boolean {
  if (typeof navigator === "undefined") return true;
  const ua = navigator.userAgent || "";
  if (!ua || BOT_UA.test(ua)) return true;
  if (navigator.webdriver) return true;
  // shfletues automatike: pa gjuhe ose pa ekran
  if (!navigator.languages || navigator.languages.length === 0) return true;
  if (typeof screen !== "undefined" && (screen.width === 0 || screen.height === 0)) return true;
  return false;
}

const KEY = "tp-human";
let human = false;
let waiting: Promise<boolean> | null = null;

function known(): boolean {
  if (human) return true;
  try {
    if (sessionStorage.getItem(KEY) === "1") human = true;
  } catch {}
  return human;
}

function mark() {
  human = true;
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {}
}

/** Kthen true sapo vizitori tregon se eshte njeri. Nese eshte bot, s'kthehet kurre true. */
export function whenHuman(): Promise<boolean> {
  if (typeof window === "undefined" || isBot()) return Promise.resolve(false);
  if (known()) return Promise.resolve(true);
  if (waiting) return waiting;

  waiting = new Promise<boolean>((resolve) => {
    const startY = window.scrollY;
    let visibleMs = 0;
    let last = Date.now();
    const events = ["pointerdown", "pointermove", "touchstart", "keydown", "wheel", "scroll"] as const;

    const done = () => {
      mark();
      events.forEach((e) => window.removeEventListener(e, onEvent, true));
      window.clearInterval(timer);
      resolve(true);
    };
    function onEvent(e: Event) {
      if (!e.isTrusted) return; // ngjarje te krijuara me skript nuk vlejne
      if (e.type === "scroll" && Math.abs(window.scrollY - startY) < 40) return;
      done();
    }
    // 10 sekonda me faqen e dukshme = lexues qe po lexon pa prekur
    const timer = window.setInterval(() => {
      const now = Date.now();
      if (document.visibilityState === "visible") visibleMs += now - last;
      last = now;
      if (visibleMs >= 10000) done();
    }, 500);
    events.forEach((e) => window.addEventListener(e, onEvent, { capture: true, passive: true }));
  });
  return waiting;
}
