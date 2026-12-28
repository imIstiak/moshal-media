import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { contactEmail, dictionary, hasLocale } from "@/data/dictionary";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  return hasLocale(locale) ? { title: dictionary[locale].contactPage.title } : {};
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const t = dictionary[locale].contactPage;

  return (
    <div className="wrap pb-14">
      <header className="py-10 text-center">
        <h1 className="headline text-[40px] lg:text-[55px]">{t.title}</h1>
        <p className="teaser mt-3 text-xl lg:text-[32px]">{t.text}</p>
      </header>
      <p className="label border-y py-4 text-center text-muted">{t.strip}</p>
      <div className="grid border-b-3 border-double md:grid-cols-2">
        <section className="py-10 max-md:border-b md:border-r md:pr-10">
          <h2 className="label border-b pb-4 text-muted">{t.addressTitle}</h2>
          <address className="mt-8 font-display text-[28px] leading-snug not-italic lg:text-[36px]">{t.address}</address>
        </section>
        <section className="py-10 md:pl-10">
          <h2 className="label border-b pb-4 text-muted">{t.hoursTitle}</h2>
          <dl>
            {t.hours.map(({ days, time }) => (
              <div key={days} className="flex items-center justify-between gap-4 border-b py-5">
                <dt className="label">{days}</dt>
                <dd>{time}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      <section className="grid items-center gap-y-8 py-10 md:grid-cols-2">
        <div>
          <h2 className="headline text-[32px] lg:text-[50px]">{t.writeTitle}</h2>
          <p className="note mt-4 text-lg">{t.writeText}</p>
        </div>
        <div className="md:pl-10">
          <p className="text-xl">{contactEmail}</p>
          <p className="mt-1 text-xl">{t.phone}</p>
          <a href={`mailto:${contactEmail}`} className="btn label mt-6">
            {t.button}
          </a>
        </div>
      </section>
    </div>
  );
}
