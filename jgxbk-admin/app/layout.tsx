import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "管理中枢｜嘉庚小百科",
  description: "嘉庚小百科内容、投稿、曝光分析与管理员操作后台。",
  robots: { index: false, follow: false },
  metadataBase: new URL("https://jgxbk.admin.xujk.top"),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
