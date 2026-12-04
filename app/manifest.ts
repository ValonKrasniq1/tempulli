import type { MetadataRoute } from "next";

/* Tempulli si aplikacion (PWA): "Shto ne ekranin kryesor" ne telefon/kompjuter. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Tempulli – Lajme",
    short_name: "Tempulli",
    description: "Lajmet e fundit nga Kosova, Lugina e Preshevës dhe bota.",
    lang: "sq",
    start_url: "/?burimi=app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0B0D0F",
    theme_color: "#0B0D0F",
    categories: ["news"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/logo-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Lajmet e fundit", url: "/lajmet", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
      { name: "Feed", url: "/discover", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
      { name: "TEMPULLI Tech", url: "/teknologji", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
