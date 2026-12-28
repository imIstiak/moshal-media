import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MotionConfig } from "motion/react";
import { Footer } from "@/components/layouts/Footer";
import { Header } from "@/components/layouts/Header";
import { dictionary, hasLocale, locales } from "@/data/dictionary";
import { fonts } from "../fonts";
import "../globals.css";

export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const { siteName, description } = dictionary[locale];
  return { title: { default: siteName, template: `%s | ${siteName}` }, description };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  return (
    <html lang={locale} className={`${fonts} h-full antialiased`}>
      {/* The page behind an open menu or search must not scroll. */}
      <body className="min-h-full flex flex-col has-[dialog:modal]:overflow-hidden">
        <MotionConfig reducedMotion="user">
          <Header locale={locale} />
          <main className="flex-1">{children}</main>
          <Footer locale={locale} />
        </MotionConfig>
      </body>
    </html>
  );
}
