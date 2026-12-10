"use client";

import { useEffect, useRef } from "react";

/* Shiriti i cmimeve qe rrjedh (TradingView): kripto, valutat, aksionet e teknologjise */
export default function TickerTape() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const light = document.documentElement.getAttribute("data-mode") === "light";
    el.innerHTML = '<div class="tradingview-widget-container__widget"></div>';
    const s = document.createElement("script");
    s.src = "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js";
    s.async = true;
    s.text = JSON.stringify({
      symbols: [
        { proName: "BITSTAMP:BTCUSD", title: "Bitcoin" },
        { proName: "BITSTAMP:ETHUSD", title: "Ethereum" },
        { proName: "FX_IDC:EURALL", title: "EUR/ALL" },
        { proName: "FX_IDC:EURCHF", title: "EUR/CHF" },
        { proName: "FX:EURUSD", title: "EUR/USD" },
        { proName: "NASDAQ:NVDA", title: "Nvidia" },
        { proName: "NASDAQ:AAPL", title: "Apple" },
        { proName: "NASDAQ:MSFT", title: "Microsoft" },
        { proName: "NASDAQ:TSLA", title: "Tesla" },
      ],
      showSymbolLogo: true,
      isTransparent: true,
      displayMode: "compact",
      colorTheme: light ? "light" : "dark",
      locale: "en",
    });
    el.appendChild(s);
  }, []);
  return <div ref={box} className="tradingview-widget-container min-h-[46px]" aria-label="Çmimet live" />;
}
