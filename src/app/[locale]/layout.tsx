import type { Metadata } from "next";
import { Hind_Siliguri, Inter, Playfair_Display, Source_Serif_4 } from "next/font/google";
import { notFound } from "next/navigation";
import { MotionConfig } from "motion/react";
import { Footer } from "@/components/layouts/Footer";
import { Header } from "@/components/layouts/Header";
import { dictionary, hasLocale, locales } from "@/data/dictionary";
import "../globals.css";

// "latin-ext" has the Ş in the site name.
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin", "latin-ext"], style: ["normal", "italic"] });
const sourceSerif = Source_Serif_4({ variable: "--font-source", subsets: ["latin"], style: ["normal", "italic"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

// Not preloaded, so English pages only fetch what the language link needs.
const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "700"],
  preload: false,
});

const fonts = [playfair, sourceSerif, inter, hindSiliguri].map(({ variable }) => variable).join(" ");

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
