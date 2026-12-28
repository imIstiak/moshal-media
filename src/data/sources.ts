import type { dictionary, Locale } from "@/data/dictionary";

type Source = { name: Record<Locale, string>; href: string; logo: { src: string; width: number; height: number } };

/** The logo is `public/sources/<English name in lowercase, with dashes>.webp`, 96 pixels tall and `width` pixels wide. */
const source = (en: string, bn: string, href: string, width: number): Source => ({
  name: { en, bn },
  href,
  logo: { src: `/sources/${en.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.webp`, width, height: 96 },
});

/** The news outlets listed on the home page. Keep this in step with the outlets the site really uses. */
export const sources: Record<keyof typeof dictionary.en.sources.groups, Source[]> = {
  newspapers: [
    source("Prothom Alo", "প্রথম আলো", "https://www.prothomalo.com", 271),
    source("The Daily Star", "দ্য ডেইলি স্টার", "https://www.thedailystar.net", 290),
    source("The Business Standard", "দ্য বিজনেস স্ট্যান্ডার্ড", "https://www.tbsnews.net", 182),
    source("Ittefaq", "ইত্তেফাক", "https://www.ittefaq.com.bd", 269),
    source("Jugantor", "যুগান্তর", "https://www.jugantor.com", 309),
    source("Samakal", "সমকাল", "https://samakal.com", 327),
    source("Kaler Kantho", "কালের কণ্ঠ", "https://www.kalerkantho.com", 299),
    source("Bangladesh Pratidin", "বাংলাদেশ প্রতিদিন", "https://www.bd-pratidin.com", 305),
    source("Amar Desh", "আমার দেশ", "https://www.dailyamardesh.com", 263),
    source("Naya Diganta", "নয়া দিগন্ত", "https://dailynayadiganta.com", 248),
    source("Manab Zamin", "মানবজমিন", "https://www.mzamin.com", 248),
    source("Bonik Barta", "বণিক বার্তা", "https://bonikbarta.com", 312),
    source("Dhaka Tribune", "ঢাকা ট্রিবিউন", "https://www.dhakatribune.com", 400),
    source("New Age", "নিউ এজ", "https://www.newagebd.net", 253),
    source("The Financial Express", "দ্য ফাইন্যান্সিয়াল এক্সপ্রেস", "https://thefinancialexpress.com.bd", 556),
  ],
  television: [
    source("Bangladesh Television", "বাংলাদেশ টেলিভিশন", "https://btv.gov.bd", 138),
    source("Somoy TV", "সময় টিভি", "https://www.somoynews.tv", 148),
    source("Jamuna TV", "যমুনা টিভি", "https://jamuna.tv", 309),
    source("Channel 24", "চ্যানেল ২৪", "https://www.channel24bd.tv", 97),
    source("Independent Television", "ইনডিপেনডেন্ট টেলিভিশন", "https://www.itvbd.com", 129),
    source("Ekattor TV", "একাত্তর টিভি", "https://ekattor.tv", 90),
    source("NTV", "এনটিভি", "https://www.ntvbd.com", 107),
    source("Channel i", "চ্যানেল আই", "https://www.channelionline.com", 99),
    source("RTV", "আরটিভি", "https://rtvonline.com", 96),
    source("DBC News", "ডিবিসি নিউজ", "https://dbcnews.tv", 200),
    source("News24", "নিউজ টোয়েন্টিফোর", "https://news24bd.tv", 296),
    source("ATN Bangla", "এটিএন বাংলা", "https://atnbangla.tv", 113),
    source("ATN News", "এটিএন নিউজ", "https://www.atnnewstv.com", 115),
    source("Ekhon TV", "এখন টিভি", "https://ekhon.tv", 214),
  ],
  online: [
    source("BSS", "বাসস", "https://www.bssnews.net", 282),
    source("UNB", "ইউএনবি", "https://unb.com.bd", 188),
    source("bdnews24.com", "বিডিনিউজ টোয়েন্টিফোর", "https://bdnews24.com", 372),
    source("Bangla Tribune", "বাংলা ট্রিবিউন", "https://www.banglatribune.com", 271),
    source("Dhaka Post", "ঢাকা পোস্ট", "https://www.dhakapost.com", 343),
    source("Jago News", "জাগো নিউজ", "https://www.jagonews24.com", 331),
    source("Banglanews24", "বাংলানিউজ টোয়েন্টিফোর", "https://banglanews24.com", 238),
    source("Risingbd", "রাইজিংবিডি", "https://www.risingbd.com", 231),
    source("Mofossol Songbad", "মফস্বল সংবাদ", "https://www.mofossolsongbad.com", 201),
  ],
  international: [
    source("BBC News Bangla", "বিবিসি নিউজ বাংলা", "https://www.bbc.com/bengali", 104),
    source("BBC News", "বিবিসি নিউজ", "https://www.bbc.com", 150),
    source("Al Jazeera", "আল জাজিরা", "https://www.aljazeera.com", 222),
    source("Reuters", "রয়টার্স", "https://www.reuters.com", 245),
    source("Associated Press", "অ্যাসোসিয়েটেড প্রেস", "https://apnews.com", 108),
    source("AFP", "এএফপি", "https://www.afp.com", 228),
    source("CNN", "সিএনএন", "https://edition.cnn.com", 96),
    source("DW Bangla", "ডয়চে ভেলে বাংলা", "https://www.dw.com/bn", 168),
    source("The Guardian", "দ্য গার্ডিয়ান", "https://www.theguardian.com", 225),
    source("The New York Times", "দ্য নিউইয়র্ক টাইমস", "https://www.nytimes.com", 357),
    source("Bloomberg", "ব্লুমবার্গ", "https://www.bloomberg.com", 297),
    source("France 24", "ফ্রান্স টোয়েন্টিফোর", "https://www.france24.com", 96),
    source("TRT World", "টিআরটি ওয়ার্ল্ড", "https://www.trtworld.com", 356),
    source("The Times of India", "দ্য টাইমস অব ইন্ডিয়া", "https://timesofindia.indiatimes.com", 498),
    source("Times Now", "টাইমস নাউ", "https://www.timesnownews.com", 198),
    source("WWD", "ডব্লিউডব্লিউডি", "https://wwd.com", 245),
    source("Zeteo", "জেটেও", "https://zeteo.com", 354),
  ],
};

/** The site a story comes from, without "www.". The BBC has its feeds at bbci.co.uk. */
export const outletOf = (url: string) => new URL(url).hostname.replace(/^www\./, "").replace(/bbci?\.co\.uk$/, "bbc.com");

/** The listed outlet that a story comes from. Sister sites of an outlet may be missing. */
export const sourceOf = (url: string) => {
  const outlet = outletOf(url);
  const found = Object.values(sources)
    .flat()
    .filter(({ href }) => outlet === outletOf(href) || outlet.endsWith(`.${outletOf(href)}`));
  // The BBC is listed twice: "/bengali" is the Bangla one.
  return found.find(({ href }) => new URL(url).pathname.startsWith(new URL(href).pathname)) ?? found[0];
};

export const isForeign = (url: string) => sources.international.some((source) => source === sourceOf(url));
