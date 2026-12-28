import type { Locale, SectionSlug } from "@/data/dictionary";

// Placeholder content: headlines, bylines and dates are invented. Replace before launch.

const authors = {
  nadia: {
    en: { name: "Nadia Rahman", bio: "Writes about farming, food and the people behind both." },
    bn: { name: "নাদিয়া রহমান", bio: "কৃষি, খাবার আর এ দুইয়ের পেছনের মানুষদের নিয়ে লেখেন।" },
  },
  tanvir: {
    en: { name: "Tanvir Hasan", bio: "Explains how rules, votes and public money work." },
    bn: { name: "তানভীর হাসান", bio: "আইন, ভোট আর সরকারি অর্থ কীভাবে চলে, তা বুঝিয়ে লেখেন।" },
  },
  farah: {
    en: { name: "Farah Karim", bio: "Follows health, trade and the price of everyday things." },
    bn: { name: "ফারাহ করিম", bio: "স্বাস্থ্য, বাণিজ্য আর নিত্যদিনের জিনিসের দাম নিয়ে লেখেন।" },
  },
  imran: {
    en: { name: "Imran Chowdhury", bio: "Covers technology, sport and anything with moving parts." },
    bn: { name: "ইমরান চৌধুরী", bio: "প্রযুক্তি, খেলা আর কলকবজার খবর রাখেন।" },
  },
};

export const getAuthors = (locale: Locale) => Object.entries(authors).map(([slug, author]) => ({ slug, ...author[locale] }));

type ArticleText = { title: string; excerpt: string; alt: string };

type ArticleBase = {
  slug: string;
  section: SectionSlug;
  /** ISO date, formatted per language by `dictionary[locale].date`. */
  date: string;
  minutes: number;
  image: string;
  /** Shown in the home page hero. */
  featured?: boolean;
};

export type Article = ArticleBase & ArticleText & { author: string; authorSlug: string; href: string };

// Kept small: next/image gives up on a source photo that takes over 7 seconds to download.
export const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=1600&q=60&auto=format`;

/** Every article, in the requested language. */
export const getArticles = (locale: Locale): Article[] =>
  data.map(({ en, bn, author, ...article }) => ({
    ...article,
    ...{ en, bn }[locale],
    author: authors[author][locale].name,
    authorSlug: author,
    href: `/${locale}/articles/${article.slug}`,
  }));

const data: (ArticleBase & Record<Locale, ArticleText> & { author: keyof typeof authors })[] = [
  {
    slug: "the-quiet-season-that-feeds-a-nation",
    section: "bangladesh",
    author: "nadia",
    date: "2026-12-27",
    minutes: 6,
    image: photo("1530507629858-e4977d30e9e0"),
    featured: true,
    en: {
      title: "The Quiet Season That Feeds a Nation",
      excerpt:
        "Long before rice reaches the market, it passes through thousands of hands. We follow the seedlings from flooded nursery beds to the open field, and the people who set the pace of the year.",
      alt: "A farmer shaking water from a bundle of rice seedlings",
    },
    bn: {
      title: "যে নীরব মৌসুম দেশকে খাওয়ায়",
      excerpt:
        "বাজারে পৌঁছানোর অনেক আগেই চাল হাজারো হাত ঘুরে আসে। বীজতলা থেকে খোলা মাঠ পর্যন্ত ধানের চারার পথচলা, আর বছরের ছন্দ বেঁধে দেওয়া মানুষদের গল্প।",
      alt: "ধানের চারার আঁটি থেকে পানি ঝরাচ্ছেন এক কৃষক",
    },
  },
  {
    slug: "inside-the-chamber-how-a-bill-becomes-a-law",
    section: "politics",
    author: "tanvir",
    date: "2026-12-26",
    minutes: 5,
    image: photo("1529107386315-e1a2ed48a620"),
    featured: true,
    en: {
      title: "Inside the Chamber: How a Bill Becomes a Law",
      excerpt:
        "Readings, committees, amendments and late-night votes. A plain-language walk through the steps every bill has to survive before it changes anyone's life.",
      alt: "A full parliamentary chamber seen from the gallery",
    },
    bn: {
      title: "সংসদের ভেতরে: একটি বিল যেভাবে আইন হয়",
      excerpt:
        "পাঠ, কমিটি, সংশোধনী আর গভীর রাতের ভোট। কারও জীবনে বদল আনার আগে একটি বিলকে যেসব ধাপ পার হতে হয়, সহজ ভাষায় তার বর্ণনা।",
      alt: "গ্যালারি থেকে দেখা পূর্ণ সংসদ কক্ষ",
    },
  },
  {
    slug: "the-port-that-never-sleeps",
    section: "business",
    author: "farah",
    date: "2026-12-25",
    minutes: 7,
    image: photo("1578575437130-527eed3abbec"),
    featured: true,
    en: {
      title: "The Port That Never Sleeps: A Day on the Docks",
      excerpt:
        "Cranes start before dawn and stop for no one. Twenty-four hours with the crews who keep containers, and everything inside them, moving.",
      alt: "A loaded container ship beneath port cranes",
    },
    bn: {
      title: "যে বন্দর কখনো ঘুমায় না: জেটিতে এক দিন",
      excerpt:
        "ভোরের আগেই ক্রেন চালু হয়, থামে না কারও জন্য। কনটেইনার আর তার ভেতরের সবকিছু সচল রাখেন যাঁরা, তাঁদের সঙ্গে চব্বিশ ঘণ্টা।",
      alt: "বন্দরের ক্রেনের নিচে কনটেইনারবোঝাই জাহাজ",
    },
  },
  {
    slug: "meet-the-robots-learning-to-say-hello",
    section: "tech",
    author: "imran",
    date: "2026-12-24",
    minutes: 4,
    image: photo("1485827404703-89b55fcc595e"),
    featured: true,
    en: {
      title: "Meet the Robots Learning to Say Hello",
      excerpt:
        "Building a machine that can lift a box is hard. Building one that people are happy to talk to turns out to be much harder.",
      alt: "A white humanoid robot looking up at the camera",
    },
    bn: {
      title: "যে রোবটরা ‘হ্যালো’ বলতে শিখছে",
      excerpt:
        "বাক্স তুলতে পারে, এমন যন্ত্র বানানো কঠিন। আর মানুষ যার সঙ্গে খুশিমনে কথা বলবে, তেমন যন্ত্র বানানো তার চেয়েও অনেক কঠিন।",
      alt: "ক্যামেরার দিকে তাকিয়ে থাকা সাদা মানবাকৃতির রোবট",
    },
  },
  {
    slug: "why-night-cricket-still-fills-every-seat",
    section: "sports",
    author: "nadia",
    date: "2026-12-23",
    minutes: 5,
    image: photo("1540747913346-19e32dc3e97e"),
    featured: true,
    en: {
      title: "Under the Lights: Why Night Cricket Still Fills Every Seat",
      excerpt:
        "The floodlights come on, the air cools and the noise doubles. Fans, groundskeepers and players explain what changes after sunset.",
      alt: "A floodlit cricket ground at dusk with full stands",
    },
    bn: {
      title: "ফ্লাডলাইটের আলোয়: রাতের ক্রিকেটে কেন আজও গ্যালারি ভরে যায়",
      excerpt:
        "ফ্লাডলাইট জ্বলে ওঠে, বাতাস ঠান্ডা হয়, গর্জন দ্বিগুণ হয়ে যায়। সূর্য ডোবার পর কী বদলায়, জানাচ্ছেন দর্শক, মাঠকর্মী ও খেলোয়াড়েরা।",
      alt: "সন্ধ্যায় ফ্লাডলাইটে আলোকিত, দর্শকে ভরা ক্রিকেট মাঠ",
    },
  },
  {
    slug: "the-doctor-will-text-you-now",
    section: "health",
    author: "farah",
    date: "2026-12-22",
    minutes: 3,
    image: photo("1532938911079-1b06ac7ceec7"),
    en: {
      title: "The Doctor Will Text You Now: Care Moves to the Phone",
      excerpt:
        "For a repeat prescription or a quick question, the waiting room is becoming optional. Doctors describe what works well over a screen, what does not, and how they decide when someone needs to come in.",
      alt: "A doctor in a white coat holding a red stethoscope",
    },
    bn: {
      title: "ডাক্তার এবার মেসেজে: চিকিৎসাসেবা আসছে ফোনে",
      excerpt:
        "পুরোনো প্রেসক্রিপশন নবায়ন বা ছোট কোনো প্রশ্নের জন্য এখন আর অপেক্ষাকক্ষে বসে থাকতেই হবে, এমন নয়। পর্দায় কোনটা ভালো চলে, কোনটা চলে না, আর কখন রোগীকে সশরীরে আসতে বলতে হয়, জানাচ্ছেন চিকিৎসকেরা।",
      alt: "লাল স্টেথোস্কোপ হাতে সাদা অ্যাপ্রোন পরা এক চিকিৎসক",
    },
  },
  {
    slug: "before-sunrise-in-the-vegetable-fields",
    section: "bangladesh",
    author: "tanvir",
    date: "2026-12-21",
    minutes: 4,
    image: photo("1605000797499-95a51c5269ae"),
    en: {
      title: "Before Sunrise in the Vegetable Fields",
      excerpt:
        "The freshest produce in the city was picked while most of it slept. A morning with the growers who work by torchlight, and the race to get a harvest to market before the heat arrives.",
      alt: "Farm workers carrying produce across a misty green field",
    },
    bn: {
      title: "সূর্য ওঠার আগে সবজির মাঠে",
      excerpt:
        "শহরের সবচেয়ে টাটকা সবজি যখন তোলা হয়, শহরের বেশির ভাগ মানুষ তখন ঘুমিয়ে। টর্চের আলোয় কাজ করা চাষিদের সঙ্গে এক সকাল, আর রোদ চড়ার আগেই ফসল বাজারে পৌঁছানোর দৌড়।",
      alt: "কুয়াশাঢাকা সবুজ মাঠে ফসল বয়ে নিচ্ছেন কৃষিশ্রমিকেরা",
    },
  },
  {
    slug: "inside-the-rooms-that-run-the-internet",
    section: "tech",
    author: "imran",
    date: "2026-12-20",
    minutes: 5,
    image: photo("1558494949-ef010cbdcc31"),
    en: {
      title: "What Happens Inside the Rooms That Run the Internet",
      excerpt:
        "Every message, map and video passes through a building most people will never see. We went inside one to find out how it stays cool, stays quiet and stays on.",
      alt: "Server racks with dense network cabling",
    },
    bn: {
      title: "যে ঘরগুলো ইন্টারনেট চালায়, তার ভেতরে কী হয়",
      excerpt:
        "প্রতিটি মেসেজ, মানচিত্র আর ভিডিও এমন একটি ভবন হয়ে আসে, যা বেশির ভাগ মানুষ কখনো দেখবেন না। সেটি কীভাবে ঠান্ডা থাকে, শান্ত থাকে আর সচল থাকে, জানতে আমরা ঢুকেছিলাম ভেতরে।",
      alt: "নেটওয়ার্কের তারে ঠাসা সার্ভারের সারি",
    },
  },
  {
    slug: "how-to-cross-the-busiest-street-in-the-world",
    section: "world",
    author: "nadia",
    date: "2026-12-27",
    minutes: 3,
    image: photo("1540959733332-eab4deabeeaf"),
    en: {
      title: "How to Cross the Busiest Street in the World",
      excerpt:
        "Thousands of strangers, one green light and almost no collisions. The unspoken rules of a crowded crossing.",
      alt: "Pedestrians on a neon-lit city crossing",
    },
    bn: {
      title: "পৃথিবীর ব্যস্ততম রাস্তা পার হবেন যেভাবে",
      excerpt:
        "হাজারো অচেনা মানুষ, একটি সবুজ বাতি, অথচ ধাক্কা লাগে না বললেই চলে। ভিড়ে ঠাসা এক ক্রসিংয়ের অলিখিত নিয়ম।",
      alt: "নিয়ন আলোয় ঝলমলে শহরের ক্রসিংয়ে পথচারীরা",
    },
  },
  {
    slug: "the-island-city-that-plans-for-rain",
    section: "world",
    author: "farah",
    date: "2026-12-25",
    minutes: 5,
    image: photo("1525625293386-3f8f99389edd"),
    en: {
      title: "The Island City That Plans for Rain",
      excerpt:
        "Rooftop gardens, hidden reservoirs and streets that double as streams: a city designed around water.",
      alt: "A bay and skyline at sunset from above",
    },
    bn: {
      title: "যে দ্বীপনগরী বৃষ্টির হিসাব কষে গড়া",
      excerpt:
        "ছাদবাগান, লুকানো জলাধার আর এমন রাস্তা, যা দরকারে খাল হয়ে যায়: পানিকে ঘিরে নকশা করা এক শহর।",
      alt: "ওপর থেকে দেখা সূর্যাস্তের উপসাগর ও শহরের দিগন্তরেখা",
    },
  },
  {
    slug: "a-river-a-city-and-two-thousand-years",
    section: "world",
    author: "tanvir",
    date: "2026-12-23",
    minutes: 6,
    image: photo("1513635269975-59663e0ac1ad"),
    en: {
      title: "A River, a City and Two Thousand Years of Bridges",
      excerpt:
        "Each crossing was built to solve a problem of its own century. Together they tell the story of a city.",
      alt: "A wide river winding through a large city",
    },
    bn: {
      title: "এক নদী, এক শহর আর দুই হাজার বছরের সেতু",
      excerpt:
        "প্রতিটি সেতু তৈরি হয়েছিল তার নিজের শতাব্দীর সমস্যা মেটাতে। সব মিলিয়ে তারা বলে একটি শহরের গল্প।",
      alt: "বড় এক শহরের বুক চিরে বয়ে চলা চওড়া নদী",
    },
  },
  {
    slug: "building-upward-in-the-desert",
    section: "world",
    author: "imran",
    date: "2026-12-21",
    minutes: 4,
    image: photo("1512453979798-5ea266f8880c"),
    en: {
      title: "Building Upward: Life Among the Desert Towers",
      excerpt:
        "What it takes to cool, clean and climb some of the tallest homes ever built.",
      alt: "A desert skyline and motorway interchange at dusk",
    },
    bn: {
      title: "আকাশমুখী জীবন: মরুভূমির সুউচ্চ ভবনে বসবাস",
      excerpt:
        "পৃথিবীর সবচেয়ে উঁচু কয়েকটি আবাসিক ভবন ঠান্ডা রাখা, পরিষ্কার করা আর বেয়ে ওঠার পেছনের কাহিনি।",
      alt: "গোধূলিতে মরু শহরের দিগন্তরেখা ও মহাসড়কের ইন্টারচেঞ্জ",
    },
  },
  {
    slug: "the-last-neon-sign-makers",
    section: "world",
    author: "nadia",
    date: "2026-12-19",
    minutes: 4,
    image: photo("1538485399081-7191377e8241"),
    en: {
      title: "The Last Neon Sign Makers",
      excerpt:
        "Glass, gas and a steady hand. The craftspeople keeping a glowing trade alive.",
      alt: "Vertical neon shop signs at night",
    },
    bn: {
      title: "নিয়ন সাইনের শেষ কারিগরেরা",
      excerpt:
        "কাচ, গ্যাস আর স্থির হাত। জ্বলজ্বলে এক পেশাকে বাঁচিয়ে রেখেছেন যাঁরা।",
      alt: "রাতে দোকানের খাড়া নিয়ন সাইন",
    },
  },
  {
    slug: "what-a-bank-does-with-your-deposit",
    section: "finance",
    author: "farah",
    date: "2026-12-26",
    minutes: 4,
    image: photo("1486406146926-c627a92ad1ab"),
    en: {
      title: "What a Bank Actually Does With Your Deposit",
      excerpt:
        "It does not sit in a vault with your name on it. A short tour of where the money goes next.",
      alt: "Glass office towers seen from street level",
    },
    bn: {
      title: "ব্যাংক আসলে আপনার আমানত দিয়ে কী করে",
      excerpt:
        "টাকাটা আপনার নাম লেখা কোনো ভল্টে পড়ে থাকে না। এরপর তা কোথায় যায়, তারই ছোট্ট এক সফর।",
      alt: "রাস্তা থেকে দেখা কাচের অফিস ভবন",
    },
  },
  {
    slug: "small-savings-long-patience",
    section: "finance",
    author: "tanvir",
    date: "2026-12-24",
    minutes: 3,
    image: photo("1579621970563-ebec7560ff3e"),
    en: {
      title: "Small Savings, Long Patience: How Interest Adds Up",
      excerpt:
        "The maths is simple and the waiting is not. Why starting early matters more than starting big.",
      alt: "A seedling growing from a pile of coins",
    },
    bn: {
      title: "অল্প সঞ্চয়, লম্বা ধৈর্য: সুদ যেভাবে বাড়ে",
      excerpt:
        "হিসাবটা সহজ, অপেক্ষাটা নয়। বড় অঙ্কে শুরু করার চেয়ে আগে শুরু করা কেন বেশি জরুরি।",
      alt: "মুদ্রার স্তূপ থেকে গজিয়ে ওঠা চারাগাছ",
    },
  },
  {
    slug: "the-cash-machine-is-not-dead-yet",
    section: "finance",
    author: "imran",
    date: "2026-12-22",
    minutes: 3,
    image: photo("1601597111158-2fceff292cdc"),
    en: {
      title: "The Cash Machine Is Not Dead Yet",
      excerpt:
        "Phones took over the checkout, but plenty of people still queue for notes. We asked them why.",
      alt: "A hand pressing a cash machine keypad",
    },
    bn: {
      title: "এটিএমের দিন এখনো ফুরায়নি",
      excerpt:
        "দাম মেটানোর কাজ ফোনের দখলে, তবু নগদ টাকার জন্য লাইনে দাঁড়ান অনেকে। কেন, জানতে চেয়েছি তাঁদের কাছেই।",
      alt: "এটিএমের কিপ্যাডে চাপ দিচ্ছে একটি হাত",
    },
  },
  {
    slug: "five-checks-before-you-pay-online",
    section: "finance",
    author: "nadia",
    date: "2026-12-20",
    minutes: 2,
    image: photo("1563013544-824ae1b704d3"),
    en: {
      title: "Five Checks to Make Before You Pay Online",
      excerpt:
        "A one-minute routine that catches most fake shops before they catch you.",
      alt: "A person holding a bank card beside a laptop",
    },
    bn: {
      title: "অনলাইনে টাকা দেওয়ার আগে যে পাঁচটি বিষয় দেখে নেবেন",
      excerpt:
        "এক মিনিটের অভ্যাস, যা বেশির ভাগ ভুয়া দোকানকে ধরে ফেলে, তারা আপনাকে ধরার আগেই।",
      alt: "ল্যাপটপের পাশে ব্যাংক কার্ড হাতে একজন",
    },
  },
  {
    slug: "how-to-read-a-price-chart",
    section: "finance",
    author: "farah",
    date: "2026-12-18",
    minutes: 5,
    image: photo("1590283603385-17ffb3a7f29f"),
    en: {
      title: "How to Read a Price Chart Without Fooling Yourself",
      excerpt:
        "Zoom out, check the axis and distrust the arrow. What a chart can and cannot tell you.",
      alt: "A dark screen showing a price chart",
    },
    bn: {
      title: "নিজেকে না ঠকিয়ে দামের চার্ট পড়বেন যেভাবে",
      excerpt:
        "দূর থেকে দেখুন, অক্ষ মিলিয়ে নিন, তিরচিহ্নে ভরসা করবেন না। একটি চার্ট কী বলতে পারে আর কী পারে না।",
      alt: "গাঢ় পর্দায় দামের চার্ট",
    },
  },
  {
    slug: "the-corner-shop-goes-cashless",
    section: "finance",
    author: "tanvir",
    date: "2026-12-16",
    minutes: 4,
    image: photo("1556742049-0cfed4f6a45d"),
    en: {
      title: "The Corner Shop Goes Cashless",
      excerpt:
        "Faster queues, new fees and one very patient till. A shopkeeper's first month without coins.",
      alt: "A customer paying by phone at a shop counter",
    },
    bn: {
      title: "পাড়ার দোকানও এখন নগদহীন",
      excerpt:
        "লাইন ছোট হয়েছে, নতুন মাশুল যোগ হয়েছে, আর ক্যাশবাক্সটি বড় ধৈর্যশীল। খুচরা ছাড়া এক দোকানির প্রথম মাস।",
      alt: "দোকানের কাউন্টারে ফোনে দাম দিচ্ছেন এক ক্রেতা",
    },
  },
  {
    slug: "the-hundredth-of-a-second",
    section: "sports",
    author: "imran",
    date: "2026-12-22",
    minutes: 5,
    image: photo("1461896836934-ffe607ba8211"),
    en: {
      title: "The Hundredth of a Second: Inside a Sprinter's Start",
      excerpt:
        "Races are won before most spectators have looked up. Coaches break down the crouch, the reaction and the first three strides, and explain why athletes spend years practising a movement that is over in a blink.",
      alt: "A sprinter crouched at the start line of a red track",
    },
    bn: {
      title: "সেকেন্ডের শতভাগের এক ভাগ: স্প্রিন্টারের শুরুর মুহূর্ত",
      excerpt:
        "বেশির ভাগ দর্শক চোখ তোলার আগেই দৌড়ের ফল ঠিক হয়ে যায়। নিচু হয়ে বসা, সাড়া দেওয়া আর প্রথম তিন কদম ভেঙে দেখাচ্ছেন কোচেরা। বলছেন, চোখের পলকে শেষ হওয়া এক নড়াচড়ার পেছনে কেন বছরের পর বছর অনুশীলন লাগে।",
      alt: "লাল ট্র্যাকের শুরুর রেখায় ঝুঁকে থাকা এক স্প্রিন্টার",
    },
  },
  {
    slug: "the-physics-of-a-perfect-free-throw",
    section: "sports",
    author: "nadia",
    date: "2026-12-19",
    minutes: 3,
    image: photo("1546519638-68e109498ffc"),
    en: {
      title: "The Physics of a Perfect Free Throw",
      excerpt:
        "Angle, arc and a little backspin.",
      alt: "A basketball dropping through a net",
    },
    bn: {
      title: "নিখুঁত ফ্রি থ্রোর পদার্থবিজ্ঞান",
      excerpt:
        "কোণ, বাঁক আর সামান্য ব্যাকস্পিন।",
      alt: "জালের ভেতর দিয়ে পড়ছে বাস্কেটবল",
    },
  },
  {
    slug: "sunday-football-and-the-pitch-that-everyone-shares",
    section: "sports",
    author: "tanvir",
    date: "2026-12-17",
    minutes: 4,
    image: photo("1574629810360-7efbbe195018"),
    en: {
      title: "Sunday Football and the Pitch Everyone Shares",
      excerpt:
        "Four teams, one field and a timetable nobody wrote down.",
      alt: "A footballer about to strike a ball on grass",
    },
    bn: {
      title: "রোববারের ফুটবল, আর সবার ভাগের এক মাঠ",
      excerpt:
        "চারটি দল, একটি মাঠ আর এমন এক সময়সূচি, যা কেউ লিখে রাখেনি।",
      alt: "ঘাসের মাঠে বলে শট নিতে যাচ্ছেন এক ফুটবলার",
    },
  },
  {
    slug: "riding-in-the-pack",
    section: "sports",
    author: "farah",
    date: "2026-12-15",
    minutes: 4,
    image: photo("1517649763962-0c623066013b"),
    en: {
      title: "Riding in the Pack: What Cyclists Know About Trust",
      excerpt:
        "At speed, a hand's width from the next wheel, everyone is responsible for everyone.",
      alt: "A tight group of road cyclists racing",
    },
    bn: {
      title: "দলের ভেতরে: আস্থা সম্পর্কে সাইক্লিস্টরা যা জানেন",
      excerpt:
        "তীব্র গতিতে, সামনের চাকা থেকে এক হাতের তালু দূরে, সবাই সবার জন্য দায়ী।",
      alt: "গা ঘেঁষে ছুটছেন একদল রোড সাইক্লিস্ট",
    },
  },
  {
    slug: "why-vegetable-prices-change-overnight",
    section: "economy",
    author: "nadia",
    date: "2026-12-26",
    minutes: 4,
    image: photo("1542838132-92c53300491e"),
    en: {
      title: "Why Vegetable Prices Change Overnight",
      excerpt:
        "Weather, transport and one early-morning auction.",
      alt: "Shelves of fresh vegetables in a market",
    },
    bn: {
      title: "সবজির দাম রাতারাতি বদলায় কেন",
      excerpt:
        "আবহাওয়া, পরিবহন আর ভোরবেলার এক নিলাম।",
      alt: "বাজারের তাকে সাজানো টাটকা সবজি",
    },
  },
  {
    slug: "the-warehouse-behind-next-day-delivery",
    section: "economy",
    author: "imran",
    date: "2026-12-24",
    minutes: 5,
    image: photo("1586528116311-ad8dd3c8310d"),
    en: {
      title: "The Warehouse Behind Next-Day Delivery",
      excerpt:
        "Your parcel's short, busy life between the click and the doorbell.",
      alt: "A warehouse floor stacked with yellow crates",
    },
    bn: {
      title: "পরদিনই ডেলিভারির পেছনের গুদাম",
      excerpt:
        "ক্লিক থেকে কলবেল পর্যন্ত আপনার পার্সেলের ছোট্ট, ব্যস্ত জীবন।",
      alt: "হলুদ বাক্সে ঠাসা গুদামের মেঝে",
    },
  },
  {
    slug: "the-engineers-keeping-factories-running",
    section: "economy",
    author: "farah",
    date: "2026-12-21",
    minutes: 4,
    image: photo("1581091226825-a6a2a5aee158"),
    en: {
      title: "The Engineers Keeping Old Factories Running",
      excerpt:
        "When a spare part no longer exists, someone has to make it.",
      alt: "An engineer working on a laptop among machinery",
    },
    bn: {
      title: "পুরোনো কারখানা সচল রাখেন যে প্রকৌশলীরা",
      excerpt:
        "যে যন্ত্রাংশ আর কোথাও পাওয়া যায় না, কাউকে না কাউকে তা বানিয়ে নিতেই হয়।",
      alt: "যন্ত্রপাতির মাঝে ল্যাপটপে কাজ করছেন এক প্রকৌশলী",
    },
  },
  {
    slug: "a-handshake-in-the-wheat",
    section: "economy",
    author: "tanvir",
    date: "2026-12-18",
    minutes: 3,
    image: photo("1500937386664-56d1dfef3854"),
    en: {
      title: "A Handshake in the Wheat: How Harvests Are Sold",
      excerpt:
        "Much of the deal is done before a single stalk is cut.",
      alt: "Two people shaking hands in a wheat field",
    },
    bn: {
      title: "গমখেতে করমর্দন: ফসল যেভাবে বিক্রি হয়",
      excerpt:
        "একটি শিষ কাটার আগেই চুক্তির অনেকটা হয়ে যায়।",
      alt: "গমখেতে হাত মেলাচ্ছেন দুজন",
    },
  },
  {
    slug: "what-a-wind-farm-means-for-a-small-town",
    section: "economy",
    author: "nadia",
    date: "2026-12-16",
    minutes: 5,
    image: photo("1466611653911-95081537e5b7"),
    en: {
      title: "What a Wind Farm Means for a Small Town",
      excerpt:
        "New jobs, new roads and a new horizon.",
      alt: "Wind turbines at sunset over fields",
    },
    bn: {
      title: "ছোট শহরের জন্য বায়ুবিদ্যুৎকেন্দ্র মানে কী",
      excerpt:
        "নতুন কাজ, নতুন রাস্তা আর নতুন এক দিগন্ত।",
      alt: "সূর্যাস্তে মাঠের ওপর বায়ুকল",
    },
  },
];
