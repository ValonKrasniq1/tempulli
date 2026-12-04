import ReadingModePopup from "../components/ReadingModePopup";
import AppPrompts from "../components/AppPrompts";
import type { Viewport } from "next";

import type { Metadata } from "next";
import { Manrope, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { SITE_URL, SITE_NAME, SITE_TITLE, SITE_DESCRIPTION, SITE_LOGO, jsonLd } from "../lib/site";
import "./dark-mode.css";
import "./light-mode.css";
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
    template: "%s | Tempulli",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "lajme", "lajme shqip", "Kosova", "lajmet e fundit", "Lugina e Preshevës",
    "Preshevë", "Bujanoc", "Shqipëri", "sport", "teknologji", "Tempulli",
  ],
  alternates: {
    canonical: "/",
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
  appleWebApp: {
    capable: true,
    title: "Tempulli",
    statusBarStyle: "black-translucent",
  },
  icons: {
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
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: SITE_LOGO, width: 512, height: 512 },
      description: SITE_DESCRIPTION,
      inLanguage: "sq",
      areaServed: ["Kosova", "Lugina e Preshevës", "Shqipëria"],
      publishingPrinciples: `${SITE_URL}/politika-editoriale`,
      correctionsPolicy: `${SITE_URL}/politika-editoriale`,
      ethicsPolicy: `${SITE_URL}/politika-editoriale`,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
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
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ORGANIZATION_LD)} />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var m=localStorage.getItem('tempulli-mode')==='light'?'light':'dark';document.documentElement.dataset.mode=m;document.documentElement.dataset.theme=m;localStorage.setItem('tempulli-theme',m)}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">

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