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
  { key: "Permissions-Policy", value: "camera=(), microphone=(), payment=(), usb=(), geolocation=(self)" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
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
