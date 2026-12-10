import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/site";

const PRIVATE = ["/admin", "/login", "/forgot-password", "/update-password", "/llogaria", "/raport/", "/api/", "/search?"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVATE,
      },
      // GEO/AEO: motoret e kerkimit me AI lejohen shprehimisht te lexojne lajmet
      {
        userAgent: ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "ClaudeBot", "Claude-User", "Claude-SearchBot", "Google-Extended", "Applebot-Extended", "Bingbot", "DuckAssistBot"],
        allow: "/",
        disallow: PRIVATE,
      },
    ],
    sitemap: [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/news-sitemap.xml`],
    host: SITE_URL,
  };
}
