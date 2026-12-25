import type { Metadata } from "next";
import { Noto_Sans, Noto_Sans_Khmer } from "next/font/google";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { locales } from "@/i18n/config";
import { getLocaleContext } from "@/i18n/server";
import "../globals.css";

const notoSans = Noto_Sans({ subsets: ["latin"], variable: "--font-noto-sans" });
const notoKhmer = Noto_Sans_Khmer({ subsets: ["khmer"], variable: "--font-noto-khmer" });

type Props = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await getLocaleContext(params);
  return { title: "CamboScholar", description: t.meta.description };
}

export default async function RootLayout({ params, children }: Props & { children: ReactNode }) {
  const { locale, t } = await getLocaleContext(params);

  return (
    <html lang={locale} className={`${notoSans.variable} ${notoKhmer.variable}`}>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <Header locale={locale} t={t.header} />
        <div id="content" className="flex-1">
          {children}
        </div>
        <Footer t={t.footer} />
      </body>
    </html>
  );
}
