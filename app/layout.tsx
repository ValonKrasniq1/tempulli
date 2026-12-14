import ReadingModePopup from "../components/ReadingModePopup";
import BottomNav from "../components/BottomNav";
import AppPrompts from "../components/AppPrompts";
import type { Viewport } from "next";

import type { Metadata } from "next";
import { Manrope, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { SITE_URL, SITE_NAME, SITE_TITLE, SITE_DESCRIPTION, SITE_LOGO, SOCIAL, jsonLd, SITE_ALT_NAMES, SOCIAL_EXTRA } from "../lib/site";
import "./dark-mode.css";
import "./light-mode.css";
import "./tech.css";
import FeatureFlags from "../components/FeatureFlags";
import "./sport.css";
import TrackPageView from "../components/TrackPageView";
import PreferencesProvider from "../components/PreferencesProvider";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | Tempulli.info",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "lajme", "lajme shqip", "Kosova", "lajmet e fundit", "Lugina e Preshevës",
    "Preshevë", "Bujanoc", "Shqipëri", "sport", "teknologji", "Tempulli",
  ],
  // Canonical NUK vendoset ketu: perndryshe cdo faqe pa canonical te vetin "trashegon" ballinen
  alternates: {
    types: { "application/rss+xml": [{ url: "/rss.xml", title: "Tempulli – Lajmet e fundit" }] },
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "sq_AL",
    url: SITE_URL,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: "/og-default.png", width: 1200, height: 630, alt: "Tempulli" }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/og-default.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "news",
  verification: { other: { "msvalidate.01": "D09E4497C907C3883486C1530B2D94A6" } },
  appleWebApp: {
    capable: true,
    title: "Tempulli",
    statusBarStyle: "black-translucent",
  },
  icons: {
    // Logo e Tempullit kudo (browser, Google, Bing) – jo ikona e Vercel-it
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
};

/* Kush eshte Tempulli (per Google + AI) */
const ORGANIZATION_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "NewsMediaOrganization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      alternateName: SITE_ALT_NAMES,
      legalName: "Tempulli",
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: SITE_LOGO, width: 512, height: 512 },
      image: `${SITE_URL}/og-default.png`,
      description: SITE_DESCRIPTION,
      foundingDate: "2019-12",
      slogan: "Lexo, argëtohu, reago. Më afër me ju!",
      inLanguage: "sq",
      areaServed: [
        { "@type": "Country", name: "Kosova" },
        { "@type": "Place", name: "Lugina e Preshevës" },
        { "@type": "Country", name: "Shqipëria" },
      ],
      knowsAbout: ["Lajme nga Kosova", "Lugina e Preshevës", "Diaspora shqiptare", "Pritjet në kufi", "Teknologji", "Telefona", "Sport"],
      subOrganization: [
        { "@type": "Organization", name: "Tempulli Tech", url: `${SITE_URL}/teknologji`, sameAs: SOCIAL_EXTRA },
        { "@type": "Organization", name: "Tempulli Sport", url: `${SITE_URL}/sport` },
        { "@type": "Organization", name: "Tempulli Lugina", url: `${SITE_URL}/lugina`, sameAs: ["https://www.instagram.com/tempullilugina/"] },
      ],
      publishingPrinciples: `${SITE_URL}/politika-editoriale`,
      correctionsPolicy: `${SITE_URL}/politika-editoriale`,
      ethicsPolicy: `${SITE_URL}/politika-editoriale`,
      sameAs: [...SOCIAL.filter((s) => s.url).map((s) => s.url), ...SOCIAL_EXTRA],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      alternateName: SITE_ALT_NAMES,
      description: SITE_DESCRIPTION,
      inLanguage: "sq",
      publisher: { "@id": `${SITE_URL}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="sq"
      data-mode="dark"
      suppressHydrationWarning
      className={`${manrope.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* Mbrojtje nga gabimi "removeChild / insertBefore": Google Translate, AdSense Auto ads ose shtesat e
            shfletuesit ndryshojne DOM-in qe e menaxhon React-i dhe faqja mund te rrezohet. Kjo e injoron rastin. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){if(typeof Node!=='function'||!Node.prototype)return;" +
              "var rc=Node.prototype.removeChild;Node.prototype.removeChild=function(c){if(c&&c.parentNode!==this){return c;}return rc.apply(this,arguments);};" +
              "var ib=Node.prototype.insertBefore;Node.prototype.insertBefore=function(n,r){if(r&&r.parentNode!==this){return n;}return ib.apply(this,arguments);};})();",
          }}
        />
        {/* Google Consent Mode v2: ne BE/ZEE/Britani/Zvicer cookies e reklamave/analitikes presin pelqimin
            (mesazhi i pelqimit vjen nga AdSense > Privacy & messaging). Gjetiu punojne normalisht. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}" +
              "gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500,region:[\'AT\',\'BE\',\'BG\',\'HR\',\'CY\',\'CZ\',\'DK\',\'EE\',\'FI\',\'FR\',\'DE\',\'GR\',\'HU\',\'IE\',\'IT\',\'LV\',\'LT\',\'LU\',\'MT\',\'NL\',\'PL\',\'PT\',\'RO\',\'SK\',\'SI\',\'ES\',\'SE\',\'IS\',\'LI\',\'NO\',\'GB\',\'CH\']});" +
              "gtag('consent','default',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});",
          }}
        />
        {/* Google AdSense (verifikimi i faqes; reklamat aktivizohen vetem ku i vendosim ne) */}
        <meta name="google-adsense-account" content="ca-pub-2606491261364375" />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2606491261364375"
          crossOrigin="anonymous"
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ORGANIZATION_LD)} />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var p=localStorage.getItem('tempulli-mode');var m=p==='light'?'light':p==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):'dark';document.documentElement.dataset.mode=m;document.documentElement.dataset.theme=m;localStorage.setItem('tempulli-theme',m)}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <FeatureFlags />

        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-KX926FTN0S"
          strategy="afterInteractive"
        />

        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-KX926FTN0S');
          `}
        </Script>

        <PreferencesProvider>
          <TrackPageView />
          {children}
        </PreferencesProvider>

        <ReadingModePopup />
        <AppPrompts />
        <Analytics />
        <BottomNav />
      </body>
    </html>
  );
}

export const viewport: Viewport = {
  themeColor: "#0B0D0F",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};