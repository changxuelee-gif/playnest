import type { Metadata, Viewport } from "next";
import "./globals.css";
import { APP_URL, SITE_DESCRIPTION, SITE_NAME, BRAND_DEFINITION } from "@/lib/config";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: `${SITE_NAME}｜免费网页小游戏在线玩，无需下载`,
    template: `%s - ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "网页小游戏",
    "在线小游戏",
    "免费小游戏",
    "H5 游戏",
    "独立游戏聚合",
    "无需下载的网页小游戏",
    "适合上班摸鱼的休闲小游戏",
    "独立开发者游戏投稿平台",
    "益智解谜小游戏在线玩",
    "iframe 网页游戏收录",
  ],
  authors: [{ name: SITE_NAME }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME}｜免费网页小游戏在线玩，无需下载`,
    description: SITE_DESCRIPTION,
    url: APP_URL,
    images: [{ url: "/og-default.png", width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME}｜免费网页小游戏在线玩`,
    description: SITE_DESCRIPTION,
    images: ["/og-default.png"],
  },
  icons: {
    icon: [
      { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon-180.png", sizes: "180x180" }],
    shortcut: ["/favicon.ico"],
  },
  manifest: "/manifest.webmanifest",
  robots: { index: true, follow: true },
  verification: { google: "B6P4KegCTIBgAuLq9OoR0EinX4cK5G-ho_qlIepVGNo" },
  other: { "format-detection": "telephone=no" },
};

export const viewport: Viewport = {
  themeColor: "#7C5CFC",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  alternateName: "游巢",
  url: APP_URL,
  description: BRAND_DEFINITION,
  inLanguage: "zh-CN",
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${APP_URL}/games?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
};

const orgLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: APP_URL,
  logo: `${APP_URL}/icon-512.png`,
  description: BRAND_DEFINITION,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <head>
        <script
          type="application/ld+json"
          // 静态结构化数据，不含用户输入
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }}
        />
      </head>
      <body>
        {children}
        <script
          dangerouslySetInnerHTML={{
            __html: 'try{var m=sessionStorage.getItem("pv_s")||Math.random().toString(36).slice(2,10);sessionStorage.setItem("pv_s",m);(new Image()).src="https://renthuman.traesite.cn/api/pv.gif?site=playnest&p="+encodeURIComponent(location.pathname+(location.hash||""))+"&r="+encodeURIComponent(document.referrer)+"&s="+m+"&_="+Date.now()}catch(e){}',
          }}
        />
      </body>
    </html>
  );
}
