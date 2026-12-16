"use client";

import { useEffect, useRef, useState } from "react";

/* Tregjet: kripto, valutat (EUR/ALL, EUR/CHF…), aksionet e teknologjise dhe indekset.
   Grafiku vjen nga TradingView (falas) dhe ngarkohet vetem kur lexuesi arrin te seksioni. */
const TABS = [
  { title: "Kripto", symbols: [["BITSTAMP:BTCUSD", "Bitcoin"], ["BITSTAMP:ETHUSD", "Ethereum"], ["BINANCE:SOLUSDT", "Solana"], ["BINANCE:XRPUSDT", "XRP"], ["BINANCE:ADAUSDT", "Cardano"]] },
  { title: "Valutat", symbols: [["FX:EURUSD", "Euro / Dollar"], ["FX_IDC:EURCHF", "Euro / Franga zvicerane"], ["FX_IDC:EURALL", "Euro / Leku"], ["FX_IDC:EURRSD", "Euro / Dinari"], ["FX:EURGBP", "Euro / Paundi"]] },
  { title: "Teknologji", symbols: [["NASDAQ:AAPL", "Apple"], ["NASDAQ:NVDA", "Nvidia"], ["NASDAQ:MSFT", "Microsoft"], ["NASDAQ:GOOGL", "Google"], ["NASDAQ:META", "Meta"], ["NASDAQ:TSLA", "Tesla"]] },
  { title: "Indekset", symbols: [["FOREXCOM:SPXUSD", "S&P 500"], ["FOREXCOM:NSXUSD", "Nasdaq 100"], ["FOREXCOM:DJI", "Dow Jones"], ["XETR:DAX", "DAX (Gjermani)"]] },
];

/* TradingView pa ekzekutuar skriptin e tyre ne faqen tone: widget-i hapet ne iframe te izoluar
   (domain tjeter) – s'mund te lexoje cookies, sesionin e adminit apo te ndryshoje faqen. */
function tvSrc(widget: string, config: Record<string, unknown>) {
  return `https://www.tradingview-widget.com/embed-widget/${widget}/?locale=en#${encodeURIComponent(JSON.stringify(config))}`;
}

export default function MarketWidget({ height = 640 }: { height?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { setVisible(true); io.disconnect(); } }, { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const [light, setLight] = useState(false);
  useEffect(() => {
    if (!visible) return;
    const t = window.setTimeout(() => setLight(document.documentElement.getAttribute("data-mode") === "light"), 0);
    return () => window.clearTimeout(t);
  }, [visible]);
  const config = {
      colorTheme: light ? "light" : "dark",
      dateRange: "12M",
      showChart: true,
      locale: "en",
      width: "100%",
      height: "100%",
      isTransparent: true,
      showSymbolLogo: true,
      showFloatingTooltip: true,
      plotLineColorGrowing: "#22c55e",
      plotLineColorFalling: "#ef4444",
      belowLineFillColorGrowing: "rgba(34,197,94,0.12)",
      belowLineFillColorFalling: "rgba(239,68,68,0.12)",
      belowLineFillColorGrowingBottom: "rgba(34,197,94,0)",
      belowLineFillColorFallingBottom: "rgba(239,68,68,0)",
      gridLineColor: "rgba(240,243,250,0)",
      symbolActiveColor: "rgba(34,197,94,0.12)",
      tabs: TABS.map((t) => ({ title: t.title, originalTitle: t.title, symbols: t.symbols.map(([s, d]) => ({ s, d })) })),
    };

  return (
    <div>
      <div ref={box} className="tradingview-widget-container tp-t-card overflow-hidden rounded-2xl" style={{ height }} aria-label="Tregjet: kripto, valutat dhe aksionet">
        {visible && (
          <iframe
            key={light ? "l" : "d"}
            title="Tregjet – TradingView"
            src={tvSrc("market-overview", { ...config, width: "100%", height: "100%" })}
            className="block h-full w-full border-0"
            referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          />
        )}
      </div>
      <p className="tp-t-muted mt-2 text-xs">Të dhënat nga TradingView, mund të jenë me vonesë. Vetëm për informim, jo këshillë financiare.</p>
    </div>
  );
}
