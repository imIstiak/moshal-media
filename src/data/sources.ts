import type { dictionary, Locale } from "@/data/dictionary";

type Source = { name: Record<Locale, string>; href: string };

const source = (en: string, bn: string, href: string): Source => ({ name: { en, bn }, href });

/** The news outlets listed on the home page. Keep this in step with the outlets the site really uses. */
export const sources: Record<keyof typeof dictionary.en.sources.groups, Source[]> = {
  newspapers: [
    source("Prothom Alo", "প্রথম আলো", "https://www.prothomalo.com"),
    source("The Daily Star", "দ্য ডেইলি স্টার", "https://www.thedailystar.net"),
    source("The Business Standard", "দ্য বিজনেস স্ট্যান্ডার্ড", "https://www.tbsnews.net"),
    source("Ittefaq", "ইত্তেফাক", "https://www.ittefaq.com.bd"),
    source("Jugantor", "যুগান্তর", "https://www.jugantor.com"),
    source("Samakal", "সমকাল", "https://samakal.com"),
    source("Kaler Kantho", "কালের কণ্ঠ", "https://www.kalerkantho.com"),
    source("Bangladesh Pratidin", "বাংলাদেশ প্রতিদিন", "https://www.bd-pratidin.com"),
    source("Amar Desh", "আমার দেশ", "https://www.dailyamardesh.com"),
    source("Naya Diganta", "নয়া দিগন্ত", "https://dailynayadiganta.com"),
    source("Manab Zamin", "মানবজমিন", "https://www.mzamin.com"),
    source("Bonik Barta", "বণিক বার্তা", "https://bonikbarta.com"),
    source("Dhaka Tribune", "ঢাকা ট্রিবিউন", "https://www.dhakatribune.com"),
    source("New Age", "নিউ এজ", "https://www.newagebd.net"),
    source("The Financial Express", "দ্য ফাইন্যান্সিয়াল এক্সপ্রেস", "https://thefinancialexpress.com.bd"),
  ],
  television: [
    source("Bangladesh Television", "বাংলাদেশ টেলিভিশন", "https://btv.gov.bd"),
    source("Somoy TV", "সময় টিভি", "https://www.somoynews.tv"),
    source("Jamuna TV", "যমুনা টিভি", "https://jamuna.tv"),
    source("Channel 24", "চ্যানেল ২৪", "https://www.channel24bd.tv"),
    source("Independent Television", "ইনডিপেনডেন্ট টেলিভিশন", "https://www.itvbd.com"),
    source("Ekattor TV", "একাত্তর টিভি", "https://ekattor.tv"),
    source("NTV", "এনটিভি", "https://www.ntvbd.com"),
    source("Channel i", "চ্যানেল আই", "https://www.channelionline.com"),
    source("RTV", "আরটিভি", "https://rtvonline.com"),
    source("DBC News", "ডিবিসি নিউজ", "https://dbcnews.tv"),
    source("News24", "নিউজ টোয়েন্টিফোর", "https://news24bd.tv"),
    source("ATN Bangla", "এটিএন বাংলা", "https://atnbangla.tv"),
    source("ATN News", "এটিএন নিউজ", "https://www.atnnewstv.com"),
    source("Ekhon TV", "এখন টিভি", "https://ekhon.tv"),
  ],
  online: [
    source("BSS", "বাসস", "https://www.bssnews.net"),
    source("UNB", "ইউএনবি", "https://unb.com.bd"),
    source("bdnews24.com", "বিডিনিউজ টোয়েন্টিফোর", "https://bdnews24.com"),
    source("Bangla Tribune", "বাংলা ট্রিবিউন", "https://www.banglatribune.com"),
    source("Dhaka Post", "ঢাকা পোস্ট", "https://www.dhakapost.com"),
    source("Jago News", "জাগো নিউজ", "https://www.jagonews24.com"),
    source("Banglanews24", "বাংলানিউজ টোয়েন্টিফোর", "https://banglanews24.com"),
    source("Risingbd", "রাইজিংবিডি", "https://www.risingbd.com"),
    source("Mofossol Songbad", "মফস্বল সংবাদ", "https://www.mofossolsongbad.com"),
  ],
  international: [
    source("BBC News Bangla", "বিবিসি নিউজ বাংলা", "https://www.bbc.com/bengali"),
    source("Al Jazeera", "আল জাজিরা", "https://www.aljazeera.com"),
    source("Reuters", "রয়টার্স", "https://www.reuters.com"),
    source("Associated Press", "অ্যাসোসিয়েটেড প্রেস", "https://apnews.com"),
    source("AFP", "এএফপি", "https://www.afp.com"),
    source("CNN", "সিএনএন", "https://edition.cnn.com"),
    source("DW Bangla", "ডয়চে ভেলে বাংলা", "https://www.dw.com/bn"),
    source("The Guardian", "দ্য গার্ডিয়ান", "https://www.theguardian.com"),
    source("The New York Times", "দ্য নিউইয়র্ক টাইমস", "https://www.nytimes.com"),
    source("Bloomberg", "ব্লুমবার্গ", "https://www.bloomberg.com"),
    source("France 24", "ফ্রান্স টোয়েন্টিফোর", "https://www.france24.com"),
  ],
};
