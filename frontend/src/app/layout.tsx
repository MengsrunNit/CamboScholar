import type { Metadata } from "next";
import { Noto_Sans, Noto_Sans_Khmer } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const notoSans = Noto_Sans({ subsets: ["latin"], variable: "--font-noto-sans" });
const notoKhmer = Noto_Sans_Khmer({ subsets: ["khmer"], variable: "--font-noto-khmer" });

export const metadata: Metadata = {
  title: "CamboScholar",
  description: "Free educational resources for Cambodian students.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${notoSans.variable} ${notoKhmer.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
