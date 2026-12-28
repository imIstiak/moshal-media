// Placeholder: replace with the real address before launch.
export const contactEmail = "hello@example.com";

export const locales = ["en", "bn"] as const;
export type Locale = (typeof locales)[number];

export const hasLocale = (value: string): value is Locale => locales.some((locale) => locale === value);

const en = {
  language: "English",
  siteName: "MOŞAL",
  tagline: "Bangladesh and beyond",
  description: "Clear, careful reporting from Bangladesh and beyond.",
  home: "Home",
  homeLabel: "MOŞAL home",
  sections: {
    world: "World",
    bangladesh: "Bangladesh",
    business: "Business",
    politics: "Politics",
    economy: "Economy",
    finance: "Finance",
    health: "Health",
    tech: "Tech",
    sports: "Sports",
  },
  pages: { about: "About", authors: "Authors", contact: "Contact" },
  sectionsLabel: "Sections",
  menu: "Menu",
  close: "Close",
  search: "Search",
  searchLabel: "Search articles",
  searchPlaceholder: "Search…",
  resultsFor: (query: string) => `Results for “${query}”`,
  noResults: "No stories match. Try a shorter or different word.",
  topStories: "Top stories",
  carousel: "carousel",
  readStory: "Read story",
  pauseSlides: "Pause slides",
  playSlides: "Play slides",
  previousStory: "Previous story",
  nextStory: "Next story",
  previousStories: "Previous stories",
  nextStories: "Next stories",
  minutes: (count: number) => `${count} min read`,
  date: (iso: string) =>
    new Date(iso).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }),
  author: (name: string) => `Author: ${name}`,
  moreIn: (section: string) => `More from ${section}`,
  elsewhere: "Elsewhere in the paper",
  readNext: "Read next",
  aroundTheWorld: "Around the World",
  latestFinance: "Latest in Finance this week",
  moreSports: "More Sports News",
  promo: {
    title: "The news, with the lights",
    highlight: "on",
    text: "No shouting and no guesswork. Just what happened, why it matters and what comes next.",
    button: "Get the newsletter",
  },
  news: {
    title: "Latest headlines",
    text: "Collected automatically from other news outlets. Each headline opens the original story on their site.",
    source: (name: string) => `Source: ${name}`,
    time: (iso: string) =>
      new Date(iso).toLocaleString("en-US", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Dhaka" }),
  },
  sources: {
    title: "Our news sources",
    text: "The newspapers, TV channels and agencies we follow, in Bangladesh and around the world",
    groups: {
      newspapers: "Newspapers",
      television: "Television",
      online: "Online and agencies",
      international: "International",
    },
  },
  authorsPage: {
    title: "Our authors",
    text: "The people behind the bylines",
    stories: "Recent stories",
  },
  aboutPage: {
    title: "About us",
    statement: "We explain what happened, why it matters and what comes next, in plain language.",
    columns: [
      {
        title: "What we cover",
        text: "Bangladesh first, then the wider world: politics, business, money, health, technology and sport. We look for the story behind the headline and the people inside it.",
      },
      {
        title: "How we write",
        text: "In short sentences and everyday words, in both Bangla and English. If a term needs explaining, we explain it. If we do not know something yet, we say so.",
      },
      {
        title: "When we get it wrong",
        text: "We correct mistakes as soon as we find them and say what changed. If you spot one, please write to us.",
      },
    ],
    button: "Meet the authors",
  },
  contactPage: {
    title: "Find us",
    text: "Good stories often start with a letter",
    strip: "Story tips · Corrections · Letters",
    addressTitle: "The newsroom",
    address: "[Your street address, city and postcode]",
    hoursTitle: "Opening hours",
    hours: [
      { days: "Sunday to Thursday", time: "[00:00 – 00:00]" },
      { days: "Friday", time: "[closed?]" },
      { days: "Saturday", time: "[00:00 – 00:00]" },
    ],
    writeTitle: "Write to us",
    writeText: "Tips, corrections and complaints are all welcome.",
    phone: "[Your phone number]",
    button: "Send an email",
  },
  footer: {
    aboutTitle: "About MOŞAL",
    about:
      "Clear, careful reporting from Bangladesh and beyond. We explain what happened, why it matters and what comes next, in plain language.",
    newsletter: "Newsletter",
    newsletterText: "The stories worth your time, in one short email.",
    email: "Email address",
    subscribe: "Subscribe",
    subscribeReply: "Thanks! Newsletter sign-ups open soon.",
    rights: "© MOŞAL. All rights reserved.",
    facebook: "Facebook",
    x: "X",
    instagram: "Instagram",
    linkedin: "LinkedIn",
  },
  notFound: {
    title: "Page not found",
    text: "This page does not exist, or it is not ready yet.",
    button: "Back to home",
  },
};

export type SectionSlug = keyof typeof en.sections;

// Typed as `typeof en`, so a missing translation fails the build.
const bn: typeof en = {
  language: "বাংলা",
  siteName: "মশাল",
  tagline: "বাংলাদেশ ও বিশ্ব",
  description: "বাংলাদেশ ও বিশ্বের খবর, স্পষ্টভাবে ও যত্ন নিয়ে।",
  home: "প্রচ্ছদ",
  homeLabel: "মশালের প্রচ্ছদ",
  sections: {
    world: "বিশ্ব",
    bangladesh: "বাংলাদেশ",
    business: "ব্যবসা",
    politics: "রাজনীতি",
    economy: "অর্থনীতি",
    finance: "ফিন্যান্স",
    health: "স্বাস্থ্য",
    tech: "প্রযুক্তি",
    sports: "খেলা",
  },
  pages: { about: "আমাদের সম্পর্কে", authors: "লেখক", contact: "যোগাযোগ" },
  sectionsLabel: "বিভাগ",
  menu: "মেনু",
  close: "বন্ধ করুন",
  search: "খুঁজুন",
  searchLabel: "খবর খুঁজুন",
  searchPlaceholder: "খুঁজুন…",
  resultsFor: (query) => `“${query}”-এর ফলাফল`,
  noResults: "কোনো খবর মেলেনি। ছোট বা অন্য কোনো শব্দ দিয়ে চেষ্টা করুন।",
  topStories: "শীর্ষ খবর",
  carousel: "স্লাইডশো",
  readStory: "পুরো খবর",
  pauseSlides: "স্লাইড থামান",
  playSlides: "স্লাইড চালান",
  previousStory: "আগের খবর",
  nextStory: "পরের খবর",
  previousStories: "আগের খবরগুলো",
  nextStories: "পরের খবরগুলো",
  minutes: (count) => `পড়তে ${count.toLocaleString("bn-BD")} মিনিট`,
  date: (iso) =>
    new Date(iso).toLocaleDateString("bn-BD", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }),
  author: (name) => `লেখক: ${name}`,
  moreIn: (section) => `আরও খবর: ${section}`,
  elsewhere: "কাগজের অন্য পাতায়",
  readNext: "এরপর পড়ুন",
  aroundTheWorld: "বিশ্বজুড়ে",
  latestFinance: "এ সপ্তাহের ফিন্যান্স",
  moreSports: "খেলার আরও খবর",
  promo: {
    title: "খবর, এবার",
    highlight: "আলোয়",
    text: "চেঁচামেচি নেই, অনুমানও নেই। কী ঘটেছে, কেন তা জরুরি আর এরপর কী, শুধু সেটুকুই।",
    button: "নিউজলেটার নিন",
  },
  news: {
    title: "সর্বশেষ শিরোনাম",
    text: "অন্য সংবাদমাধ্যম থেকে স্বয়ংক্রিয়ভাবে সংগ্রহ করা। শিরোনামে ক্লিক করলে তাদের সাইটে মূল খবরটি খুলবে।",
    source: (name) => `সূত্র: ${name}`,
    time: (iso) => {
      const date = new Date(iso);
      const day = date.toLocaleDateString("bn-BD", { day: "numeric", month: "long", timeZone: "Asia/Dhaka" });
      return `${day}, ${date.toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Dhaka" })}`;
    },
  },
  sources: {
    title: "আমাদের খবরের উৎস",
    text: "বাংলাদেশ ও বিশ্বের যেসব পত্রিকা, টিভি চ্যানেল ও সংবাদ সংস্থা আমরা অনুসরণ করি",
    groups: {
      newspapers: "পত্রিকা",
      television: "টেলিভিশন",
      online: "অনলাইন ও সংবাদ সংস্থা",
      international: "আন্তর্জাতিক",
    },
  },
  authorsPage: {
    title: "আমাদের লেখকেরা",
    text: "নামের পেছনের মানুষেরা",
    stories: "সাম্প্রতিক লেখা",
  },
  aboutPage: {
    title: "আমাদের সম্পর্কে",
    statement: "কী ঘটেছে, কেন তা জরুরি আর এরপর কী হতে পারে, আমরা সহজ ভাষায় বুঝিয়ে বলি।",
    columns: [
      {
        title: "আমরা কী নিয়ে লিখি",
        text: "আগে বাংলাদেশ, তারপর বাকি বিশ্ব: রাজনীতি, ব্যবসা, টাকাপয়সা, স্বাস্থ্য, প্রযুক্তি আর খেলা। শিরোনামের পেছনের গল্প আর সেই গল্পের মানুষদের আমরা খুঁজি।",
      },
      {
        title: "আমরা কীভাবে লিখি",
        text: "ছোট বাক্যে, রোজকার শব্দে, বাংলা ও ইংরেজি দুই ভাষাতেই। কোনো শব্দ বোঝানোর দরকার হলে বুঝিয়ে দিই। কিছু এখনো না জানলে সেটাও বলি।",
      },
      {
        title: "ভুল হলে",
        text: "ভুল চোখে পড়ামাত্র আমরা শুধরে নিই এবং কী বদলেছে, তা জানাই। আপনার চোখে কোনো ভুল পড়লে আমাদের লিখুন।",
      },
    ],
    button: "লেখকদের চিনুন",
  },
  contactPage: {
    title: "যোগাযোগ",
    text: "ভালো খবরের শুরু অনেক সময় একটি চিঠি থেকেই",
    strip: "খবরের সূত্র · সংশোধনী · চিঠি",
    addressTitle: "বার্তাকক্ষ",
    address: "[আপনার ঠিকানা, শহর ও পোস্টকোড]",
    hoursTitle: "খোলা থাকে",
    hours: [
      { days: "রোববার থেকে বৃহস্পতিবার", time: "[০০:০০ – ০০:০০]" },
      { days: "শুক্রবার", time: "[বন্ধ?]" },
      { days: "শনিবার", time: "[০০:০০ – ০০:০০]" },
    ],
    writeTitle: "আমাদের লিখুন",
    writeText: "খবরের সূত্র, সংশোধনী, অভিযোগ, সবই পাঠাতে পারেন।",
    phone: "[আপনার ফোন নম্বর]",
    button: "ইমেইল পাঠান",
  },
  footer: {
    aboutTitle: "মশাল সম্পর্কে",
    about:
      "বাংলাদেশ ও বিশ্বের খবর, স্পষ্টভাবে ও যত্ন নিয়ে। কী ঘটেছে, কেন তা জরুরি আর এরপর কী হতে পারে, আমরা সহজ ভাষায় বুঝিয়ে বলি।",
    newsletter: "নিউজলেটার",
    newsletterText: "সময় দেওয়ার মতো খবরগুলো, ছোট্ট একটি ইমেইলে।",
    email: "ইমেইল ঠিকানা",
    subscribe: "সাবস্ক্রাইব",
    subscribeReply: "ধন্যবাদ! নিউজলেটার নিবন্ধন শিগগিরই চালু হচ্ছে।",
    rights: "© মশাল। সর্বস্বত্ব সংরক্ষিত।",
    facebook: "ফেসবুক",
    x: "এক্স",
    instagram: "ইনস্টাগ্রাম",
    linkedin: "লিংকডইন",
  },
  notFound: {
    title: "পাতাটি পাওয়া যায়নি",
    text: "এই পাতাটি নেই, অথবা এখনো তৈরি হয়নি।",
    button: "প্রচ্ছদে ফিরুন",
  },
};

export const dictionary: Record<Locale, typeof en> = { en, bn };
