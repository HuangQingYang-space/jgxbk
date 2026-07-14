import type { Metadata } from "next";
import { AdTicker } from "./AdTicker";
import { AnalyticsBeacon } from "./AnalyticsBeacon";
import { ConsultDockRefined } from "./ConsultDockRefined";
import { RemoteGalleryBridge } from "./RemoteGalleryBridge";
import "./globals.css";
import "./title-fixes.css";
import "./feature-additions.css";
import "./refinements.css";
import "./admin-bridge.css";

const siteUrl = new URL("https://jgxbk.xujk.top");
const title = "嘉庚新生小百科｜2026 新生手册";
const description = "面向厦门大学嘉庚学院新生和家长的在线新生手册、校方网站导航与可追溯问答指南。";
const socialImage = new URL("/campus/main-complex.jpg", siteUrl).toString();

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: title, template: "%s｜嘉庚新生小百科" },
  description,
  applicationName: "嘉庚新生小百科",
  keywords: ["厦门大学嘉庚学院", "嘉庚学院新生", "校方网站导航", "2026新生手册"],
  alternates: { canonical: siteUrl },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    url: siteUrl,
    siteName: "嘉庚新生小百科",
    title,
    description,
    images: [{ url: socialImage, width: 1920, height: 1280, alt: "厦门大学嘉庚学院主楼群" }],
  },
  twitter: { card: "summary_large_image", title, description, images: [socialImage] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}<RemoteGalleryBridge /><ConsultDockRefined /><AdTicker /><AnalyticsBeacon /></body></html>;
}
