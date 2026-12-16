import type { NextConfig } from "next";

/* Header-at e sigurise per te gjitha faqet. */
const securityHeaders = [
  // Askush nuk mund ta fuse Tempullin brenda faqes se vet (mbrojtje nga "clickjacking")
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // Browser-i nuk "hamendeson" llojin e skedareve
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Faqet e tjera shohin vetem domain-in kur dikush klikon nje link nga Tempulli
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Lidhje vetem me HTTPS per 2 vjet
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  // Faqja nuk kerkon kamere/mikrofon/pagesa
  { key: "Permissions-Policy", value: "camera=(), microphone=(), payment=(), usb=(), geolocation=(self), interest-cohort=()" },
  // CSP: skriptet lejohen VETEM nga Tempulli dhe nga Google (AdSense/Analytics). Cdo skript nga
  // nje domain tjeter (p.sh. i injektuar ne nje lajm, RSS ose nga nje partner) bllokohet nga shfletuesi.
  { key: "Content-Security-Policy", value: [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.googlesyndication.com https://*.googletagmanager.com https://*.google-analytics.com https://*.google.com https://*.gstatic.com https://*.doubleclick.net https://*.googleadservices.com https://*.googletagservices.com https://*.adtrafficquality.google https://*.googleapis.com",
    "object-src 'none'",          // pa Flash/plugin-e
    "base-uri 'self'",            // askush s'mund ta ndryshoje adresen baze te faqes
    "frame-ancestors 'self'",     // Tempulli s'mund te futet ne faqe te huaja
    "form-action 'self'",         // format dergojne vetem te Tempulli
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob: https:",
    "font-src 'self' data: https:",
    "style-src 'self' 'unsafe-inline' https:",
    "connect-src 'self' https: wss:",
    "frame-src https:",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "upgrade-insecure-requests",
  ].join("; ") },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Kategoria e vjeter "Tech & Auto" tani eshte Tempulli Tech (301, edhe me ?page=…)
  async redirects() {
    return [
      { source: "/category/teknologji", destination: "/teknologji", permanent: true },
      { source: "/category/tech-auto", destination: "/teknologji", permanent: true },
      { source: "/category/sport", destination: "/sport", permanent: true },
      // Rubrikat me adrese te shkurter (pa "/category/"), edhe me ?page=…
      { source: "/category/:slug(shqiperia|rajoni|bota|ekonomi|shendeti|magazina|kulture|kuriozitete)", destination: "/:slug", permanent: true },
      { source: "/category/:slug(kosova|kosove)", destination: "/kosove", permanent: true },
      { source: "/category/lugina", destination: "/lugina", permanent: true },
      { source: "/category/diaspora", destination: "/diaspora", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Kopjet ne adresat e Vercel (*.vercel.app) nuk indeksohen – vetem www.tempulli.info
      {
        source: "/:path*",
        has: [{ type: "host", value: "(?<sub>.*)\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      // Paneli admin, login dhe raportet e klienteve nuk dalin ne Google
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/login", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/raport/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // Service worker-i i njoftimeve rifreskohet gjithmone
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },
};

export default nextConfig;
