import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Courtesy } from "@/components/shared/Courtesy";
import { dictionary, hasLocale } from "@/data/dictionary";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  return hasLocale(locale) ? { title: dictionary[locale].aboutPage.title } : {};
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const t = dictionary[locale].aboutPage;

  return (
    <div className="wrap pb-14">
      <header className="mx-auto max-w-[1000px] py-10 text-center">
        <h1 className="label text-muted">{t.title}</h1>
        <p className="headline mt-6 text-[32px] lg:text-[50px]">{t.statement}</p>
      </header>
      <div className="relative aspect-3/2 lg:aspect-21/9">
        <Image
          src="https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1600&q=60&auto=format"
          alt=""
          fill
          preload
          sizes="(min-width: 1520px) 1440px, 100vw"
          className="object-cover"
        />
        <Courtesy>{dictionary[locale].courtesy("Unsplash")}</Courtesy>
      </div>
      <div className="grid border-b-3 border-double md:grid-cols-3 md:divide-x max-md:divide-y">
        {t.columns.map(({ title, text }) => (
          <section key={title} className="py-8 md:px-8 md:first:pl-0 md:last:pr-0">
            <h2 className="headline text-2xl">{title}</h2>
            <p className="mt-4">{text}</p>
          </section>
        ))}
      </div>
      <Link href="/authors" className="btn label mt-8 w-full">
        {t.button}
      </Link>
    </div>
  );
}
