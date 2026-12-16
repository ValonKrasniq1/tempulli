"use client";

import { useEffect, useState } from "react";

/* Shiriti i cmimeve qe rrjedh (TradingView): kripto, valutat, aksionet e teknologjise */

/* TradingView pa ekzekutuar skriptin e tyre ne faqen tone: widget-i hapet ne iframe te izoluar
   (domain tjeter) – s'mund te lexoje cookies, sesionin e adminit apo te ndryshoje faqen. */
function tvSrc(widget: string, config: Record<string, unknown>) {
  return `https://www.tradingview-widget.com/embed-widget/${widget}/?locale=en#${encodeURIComponent(JSON.stringify(config))}`;
}

export default function TickerTape() {
  const [light, setLight] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setLight(document.documentElement.getAttribute("data-mode") === "light"), 0);
    return () => window.clearTimeout(t);
  }, []);
  const config = {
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
    };
  return (
    <div className="tradingview-widget-container min-h-[46px]" aria-label="Çmimet live">
      <iframe
        key={light ? "l" : "d"}
        title="Çmimet live – TradingView"
        src={tvSrc("ticker-tape", { ...config, width: "100%", height: 46 })}
        className="block h-[46px] w-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer"
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      />
    </div>
  );
}
