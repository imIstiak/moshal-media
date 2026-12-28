import Link from "next/link";
import { locale as getLocale } from "next/root-params";
import { dictionary, hasLocale } from "@/data/dictionary";

export default async function NotFound() {
  const value = await getLocale();
  const locale = hasLocale(value) ? value : "en";
  const t = dictionary[locale].notFound;

  return (
    <div className="wrap py-20 text-center lg:py-28">
      <h1 className="headline text-[36px] lg:text-[55px]">{t.title}</h1>
      <p className="teaser mt-4 text-xl lg:text-2xl">{t.text}</p>
      <Link href={`/${locale}`} className="btn label mt-10">
        {t.button}
      </Link>
    </div>
  );
}
