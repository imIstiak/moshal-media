import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MotionConfig } from "motion/react";
import { Footer } from "@/components/layouts/Footer";
import { Header } from "@/components/layouts/Header";
import { dictionary, hasLocale, locales } from "@/data/dictionary";
import { getHome, getMenu } from "@/lib/content";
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
  const [categories, home] = await Promise.all([getMenu(locale), getHome(locale)]);

  return (
    <html lang={locale} className={`${fonts} h-full antialiased`}>
      {/* The page behind an open menu or search must not scroll. */}
      <body className="min-h-full flex flex-col has-[dialog:modal]:overflow-hidden">
        <MotionConfig reducedMotion="user">
          <Header locale={locale} categories={categories} teasers={home.show("flame").items} />
          <main className="relative z-10 flex-1 bg-background paper">{children}</main>
          <Footer locale={locale} categories={categories} />
        </MotionConfig>
      </body>
    </html>
  );
}
