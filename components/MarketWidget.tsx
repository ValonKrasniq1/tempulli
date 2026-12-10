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

  useEffect(() => {
    const el = box.current;
    if (!visible || !el) return;
    const light = document.documentElement.getAttribute("data-mode") === "light";
    el.innerHTML = '<div class="tradingview-widget-container__widget" style="height:100%"></div>';
    const s = document.createElement("script");
    s.src = "https://s3.tradingview.com/external-embedding/embed-widget-market-overview.js";
    s.async = true;
    s.text = JSON.stringify({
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
    });
    el.appendChild(s);
  }, [visible]);

  return (
    <div>
      <div ref={box} className="tradingview-widget-container tp-t-card overflow-hidden rounded-2xl" style={{ height }} aria-label="Tregjet: kripto, valutat dhe aksionet" />
      <p className="tp-t-muted mt-2 text-xs">Të dhënat nga TradingView, mund të jenë me vonesë. Vetëm për informim, jo këshillë financiare.</p>
    </div>
  );
}
