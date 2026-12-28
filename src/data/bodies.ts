import type { Locale } from "@/data/dictionary";

// Placeholder article text, by article slug. Replace before launch.
// Kept apart from articles.ts because that file is sent to the browser for search, and this one is not.
export const bodies: Record<string, Record<Locale, string[]>> = {
  "the-quiet-season-that-feeds-a-nation": {
    en: [
      "Rice planting starts with water. Fields are flooded, ploughed and levelled until the mud is soft enough to hold a seedling, and most of that work is finished before anyone outside the village notices the season has changed.",
      "Transplanting is done by hand, in long and even rows. The pace is steady because it has to be: a seedling left too long in the nursery bed grows weak, and one planted too late meets the wrong weather. Everyone in the field knows the window is short.",
    ],
    bn: [
      "ধান রোপণের শুরু পানি দিয়ে। জমিতে পানি দিয়ে চাষ ও মই দেওয়া হয়, যতক্ষণ না কাদা চারা ধরে রাখার মতো নরম হয়। গ্রামের বাইরের কেউ মৌসুম বদলের খবর পাওয়ার আগেই এ কাজের বেশির ভাগ শেষ হয়ে যায়।",
      "চারা রোপণ হয় হাতে, লম্বা সমান সারিতে। কাজ চলে একটানা ছন্দে, কারণ উপায় নেই: বীজতলায় বেশি দিন থাকলে চারা দুর্বল হয়ে পড়ে, আবার দেরিতে লাগালে আবহাওয়া মেলে না। মাঠের সবাই জানেন, সময় খুব কম।",
    ],
  },
  "inside-the-chamber-how-a-bill-becomes-a-law": {
    en: [
      "A bill usually begins as a draft written by a ministry or a member. The first reading is mostly a formality: the title is read out and copies are shared. The real work starts when a committee goes through the text line by line.",
      "Committees can call experts, suggest changes or send a bill back. Only then does the full house debate and vote. Many bills never get that far, and the ones that do often look quite different from the first draft.",
    ],
    bn: [
      "বিলের শুরু সাধারণত একটি খসড়া দিয়ে, যা লেখে কোনো মন্ত্রণালয় বা কোনো সদস্য। প্রথম পাঠ অনেকটাই আনুষ্ঠানিক: শিরোনাম পড়া হয়, অনুলিপি বিলি হয়। আসল কাজ শুরু হয় কমিটি যখন লাইন ধরে ধরে লেখাটি দেখে।",
      "কমিটি বিশেষজ্ঞ ডাকতে পারে, বদলের পরামর্শ দিতে পারে, বিল ফেরতও পাঠাতে পারে। এরপরই পুরো সংসদে বিতর্ক ও ভোট হয়। অনেক বিল এত দূর পৌঁছায় না, আর যেগুলো পৌঁছায়, সেগুলো প্রায়ই প্রথম খসড়ার চেয়ে বেশ আলাদা।",
    ],
  },
  "the-port-that-never-sleeps": {
    en: [
      "The first shift arrives in the dark. Before a single box moves, crews check the cranes, the weather and the loading plan, because the order in which containers come off a ship decides how the rest of the day goes.",
      "Every container has a place, and every place has a reason. Heavy boxes go low, urgent ones stay close to the gate. When it works, nobody outside the port thinks about it at all, and the people inside count that as a good day.",
    ],
    bn: [
      "প্রথম পালা আসে অন্ধকার থাকতেই। একটি বাক্সও নড়ার আগে কর্মীরা দেখে নেন ক্রেন, আবহাওয়া আর মাল নামানোর পরিকল্পনা। কারণ জাহাজ থেকে কোন কনটেইনার আগে নামবে, তার ওপরই দিনের বাকি কাজ নির্ভর করে।",
      "প্রতিটি কনটেইনারের একটি জায়গা আছে, প্রতিটি জায়গার একটি কারণ আছে। ভারী বাক্স থাকে নিচে, জরুরিগুলো ফটকের কাছে। সব ঠিকঠাক চললে বন্দরের বাইরের কেউ এসব নিয়ে ভাবেনই না, আর ভেতরের মানুষেরা সেটাকেই ভালো দিন বলেন।",
    ],
  },
  "meet-the-robots-learning-to-say-hello": {
    en: [
      "Lifting, sorting and carrying are problems machines can practise thousands of times a day. Conversation is different. People pause, change their minds and expect to be understood when they say half a sentence.",
      "Designers have learned that small things matter most: where a robot looks, how long it waits before answering, how close it stands. Get those wrong and people step back. Get them right and they forget, for a moment, that they are talking to a machine.",
    ],
    bn: [
      "তোলা, বাছাই করা আর বয়ে নেওয়ার কাজ যন্ত্র দিনে হাজারবার অনুশীলন করতে পারে। কথোপকথন আলাদা ব্যাপার। মানুষ থামে, মত বদলায়, আর অর্ধেক বাক্য বলেই আশা করে যে অন্যজন বুঝে নেবে।",
      "নকশাকারেরা শিখেছেন, ছোট ব্যাপারগুলোই সবচেয়ে জরুরি: রোবট কোন দিকে তাকায়, উত্তর দেওয়ার আগে কতক্ষণ থামে, কতটা কাছে দাঁড়ায়। এতে ভুল হলে মানুষ পিছিয়ে যায়। ঠিক হলে মুহূর্তের জন্য ভুলে যায় যে সে যন্ত্রের সঙ্গে কথা বলছে।",
    ],
  },
  "why-night-cricket-still-fills-every-seat": {
    en: [
      "Night matches fit around people's lives. Offices have closed, the heat has gone and families can come together. By the time the lights reach full strength, the ground already sounds different from any afternoon game.",
      "The cricket changes too. Dew can make the ball slippery and hard to grip, and captains plan for it. Groundskeepers watch the grass as closely as the crowd watches the score.",
    ],
    bn: [
      "রাতের ম্যাচ মানুষের জীবনের সঙ্গে মানিয়ে যায়। অফিস শেষ, গরম কমেছে, পরিবারের সবাই একসঙ্গে আসতে পারে। আলো পুরোপুরি জ্বলে ওঠার আগেই মাঠের আওয়াজ দুপুরের যেকোনো খেলার চেয়ে আলাদা হয়ে যায়।",
      "খেলাও বদলায়। শিশিরে বল পিচ্ছিল হয়ে যায়, ধরে রাখা কঠিন হয়, অধিনায়কেরা সেই হিসাব মাথায় রাখেন। দর্শক যত মন দিয়ে স্কোর দেখেন, মাঠকর্মীরা ততটাই মন দিয়ে দেখেন ঘাস।",
    ],
  },
  "the-doctor-will-text-you-now": {
    en: [
      "Phone and video visits suit problems that depend mostly on talking: a follow-up, a repeat prescription, a question about side effects. They save travel, and they save the waiting room for people who really need it.",
      "They are a poor fit for anything that has to be touched, listened to or measured. Doctors say the skill is knowing the difference early. If something sounds wrong, the safest message is still a short one: please come in.",
    ],
    bn: [
      "যেসব সমস্যা মূলত কথা বলেই বোঝা যায়, ফোন বা ভিডিওতে সেগুলো ভালো চলে: আগের চিকিৎসার খোঁজ, একই ওষুধ আবার লেখা, পার্শ্বপ্রতিক্রিয়া নিয়ে প্রশ্ন। যাতায়াত বাঁচে, অপেক্ষাকক্ষও খালি থাকে তাঁদের জন্য, যাঁদের সত্যিই দরকার।",
      "কিন্তু যা ছুঁয়ে, শুনে বা মেপে দেখতে হয়, তার জন্য এ ব্যবস্থা মানানসই নয়। চিকিৎসকেরা বলেন, পার্থক্যটা শুরুতেই ধরতে পারাই আসল দক্ষতা। কিছু গোলমেলে মনে হলে সবচেয়ে নিরাপদ বার্তাটি এখনো ছোট: চলে আসুন।",
    ],
  },
  "before-sunrise-in-the-vegetable-fields": {
    en: [
      "Leafy vegetables lose water quickly once they are cut, so the picking happens in the cool hours before dawn. Torches move slowly along the rows. By first light the crates are stacked at the edge of the field.",
      "Then the race begins. Every hour on the road costs freshness, and freshness is most of the price. The growers we followed were finished before the city had made its first cup of tea.",
    ],
    bn: [
      "কাটার পর শাকপাতা দ্রুত পানি হারায়, তাই তোলার কাজ চলে ভোরের আগের ঠান্ডা সময়ে। সারি ধরে ধীরে এগোয় টর্চের আলো। আলো ফুটতে ফুটতে মাঠের ধারে জমে ওঠে ঝুড়ির স্তূপ।",
      "তারপর শুরু হয় দৌড়। পথে প্রতিটি ঘণ্টায় টাটকা ভাব কমে, আর দামের বেশির ভাগটাই নির্ভর করে তার ওপর। আমরা যে চাষিদের সঙ্গে ছিলাম, শহর প্রথম কাপ চা বানানোর আগেই তাঁদের কাজ শেষ।",
    ],
  },
  "inside-the-rooms-that-run-the-internet": {
    en: [
      "The first thing you notice is the sound: thousands of small fans pushing warm air away from the machines. Computers turn electricity into heat, and most of the building exists to carry that heat somewhere else.",
      "The second thing is how much of everything there is twice. Two power lines, two cooling systems, two routes out of the building. The aim is not to stop things breaking. It is to make sure nobody notices when they do.",
    ],
    bn: [
      "প্রথমেই কানে আসে শব্দ: হাজার হাজার ছোট পাখা যন্ত্র থেকে গরম বাতাস সরিয়ে দিচ্ছে। কম্পিউটার বিদ্যুৎকে তাপে বদলে ফেলে, আর ভবনের বেশির ভাগ আয়োজন সেই তাপ অন্য কোথাও নিয়ে যাওয়ার জন্যই।",
      "এরপর চোখে পড়ে, সবকিছুই প্রায় দুটি করে। দুটি বিদ্যুৎ-সংযোগ, দুটি শীতলীকরণ ব্যবস্থা, ভবন থেকে বেরোনোর দুটি পথ। লক্ষ্য এটা নয় যে কিছু নষ্ট হবে না। লক্ষ্য হলো, নষ্ট হলেও যেন কেউ টের না পান।",
    ],
  },
  "how-to-cross-the-busiest-street-in-the-world": {
    en: [
      "Watch from above and it looks like chaos. Watch from the kerb and a pattern appears. People pick a gap, commit to it and make tiny adjustments long before they are close enough to touch.",
      "Regulars have simple advice: look at where you are going, not at the person coming towards you. Keep your pace. And if you want a photograph, take it from the pavement.",
    ],
    bn: [
      "ওপর থেকে দেখলে মনে হয় বিশৃঙ্খলা। ফুটপাত থেকে দেখলে একটা নকশা ধরা পড়ে। মানুষ একটা ফাঁক বেছে নেয়, সেদিকেই এগোয়, আর ধাক্কা লাগার অনেক আগেই সামান্য দিক বদলে নেয়।",
      "যাঁরা রোজ পার হন, তাঁদের পরামর্শ সহজ: সামনের মানুষটির দিকে নয়, নিজের গন্তব্যের দিকে তাকান। গতি ধরে রাখুন। আর ছবি তুলতে চাইলে ফুটপাতে দাঁড়িয়ে তুলুন।",
    ],
  },
  "the-island-city-that-plans-for-rain": {
    en: [
      "On an island, rain is both a gift and a risk. Too little and the taps run low; too much and the streets fill. The answer here has been to give water somewhere to go, and a reason to stay.",
      "Parks sit lower than the roads around them, so they can flood safely and drain by morning. Rooftops hold soil instead of tiles. Most visitors see a green city. Engineers see a sponge.",
    ],
    bn: [
      "দ্বীপে বৃষ্টি যেমন আশীর্বাদ, তেমনি ঝুঁকিও। কম হলে কলে পানি কমে, বেশি হলে রাস্তা ডোবে। এখানকার সমাধান হলো পানিকে যাওয়ার জায়গা দেওয়া, আর ধরে রাখার উপায় করা।",
      "পার্কগুলো আশপাশের রাস্তার চেয়ে নিচু, তাই নিরাপদে ডুবতে পারে, সকালের মধ্যে পানি নেমেও যায়। ছাদে টালির বদলে মাটি। বেশির ভাগ দর্শনার্থী দেখেন সবুজ এক শহর। প্রকৌশলীরা দেখেন একটি স্পঞ্জ।",
    ],
  },
  "a-river-a-city-and-two-thousand-years": {
    en: [
      "Cities grow where rivers can be crossed. The earliest bridges were wood and had to be rebuilt again and again. Stone lasted longer, iron reached further, and steel let ships and traffic share the same stretch of water.",
      "Walk the river from one end to the other and you pass through all of it in an afternoon. Each bridge carries the worries of its own time: fire, trade, war, traffic, and lately a quiet place to walk.",
    ],
    bn: [
      "যেখানে নদী পার হওয়া যায়, শহর সেখানেই বাড়ে। প্রথম দিকের সেতু ছিল কাঠের, বারবার নতুন করে বানাতে হতো। পাথর টিকল বেশি দিন, লোহা পৌঁছাল আরও দূরে, আর ইস্পাতের কারণে একই জায়গা দিয়ে জাহাজ ও গাড়ি দুটোই চলতে পারল।",
      "নদীর এক মাথা থেকে আরেক মাথা হেঁটে গেলে এক বিকেলেই সবটা দেখা হয়ে যায়। প্রতিটি সেতু বয়ে চলেছে নিজের সময়ের দুশ্চিন্তা: আগুন, বাণিজ্য, যুদ্ধ, যানজট, আর ইদানীং হাঁটার মতো নিরিবিলি একটু জায়গা।",
    ],
  },
  "building-upward-in-the-desert": {
    en: [
      "In a very tall building, simple things become complicated. Water has to be pumped in stages. Lifts are planned like train lines, with express routes and places to change. Even cleaning the windows can take weeks.",
      "Residents talk about it in smaller terms. The air is a little cooler near the top, the sunset lasts slightly longer, and forgetting your keys is a much bigger mistake.",
    ],
    bn: [
      "খুব উঁচু ভবনে সহজ কাজও জটিল হয়ে যায়। পানি তুলতে হয় ধাপে ধাপে। লিফটের পরিকল্পনা হয় ট্রেনলাইনের মতো, থাকে দ্রুতগতির পথ আর বদলানোর জায়গা। শুধু জানালা পরিষ্কার করতেই লেগে যেতে পারে কয়েক সপ্তাহ।",
      "বাসিন্দারা অবশ্য বলেন ছোট ছোট কথা। ওপরের দিকে বাতাস একটু ঠান্ডা, সূর্যাস্ত একটু বেশিক্ষণ থাকে, আর চাবি ভুলে নেমে এলে ভুলটা অনেক বড় হয়ে যায়।",
    ],
  },
  "the-last-neon-sign-makers": {
    en: [
      "A neon sign starts as a straight glass tube and a drawing. The maker heats the glass until it softens, then has a few seconds to bend it to the line before it sets. There is no undo.",
      "Newer signs are cheaper and easier to repair, and most shops have switched. The makers who remain are not trying to stop that. They only want someone to learn the craft before the last bench goes cold.",
    ],
    bn: [
      "নিয়ন সাইনের শুরু একটি সোজা কাচের নল আর একটি নকশা দিয়ে। কারিগর আগুনে কাচ নরম করেন, তারপর জমে যাওয়ার আগে নকশা ধরে বাঁকানোর জন্য পান মাত্র কয়েক সেকেন্ড। ভুল হলে ফেরার পথ নেই।",
      "নতুন ধরনের সাইন সস্তা, সারানোও সহজ, বেশির ভাগ দোকান সেদিকেই গেছে। যে কারিগরেরা রয়ে গেছেন, তাঁরা তা ঠেকাতে চান না। শুধু চান, শেষ চুল্লিটি নিভে যাওয়ার আগে কেউ কাজটা শিখে নিক।",
    ],
  },
  "what-a-bank-does-with-your-deposit": {
    en: [
      "When you put money in a bank, you are in effect lending it. The bank keeps part of it ready for withdrawals and lends out much of the rest, to people buying homes, firms buying machines and shops filling shelves.",
      "The bank earns the gap between what it pays savers and what it charges borrowers. That is why rules on reserves matter: they decide how much has to stay within reach on the day many people want their money at once.",
    ],
    bn: [
      "ব্যাংকে টাকা রাখা মানে আসলে ব্যাংককে টাকা ধার দেওয়া। ব্যাংক তার একটি অংশ তুলে নেওয়ার জন্য তৈরি রাখে, আর বাকিটার বড় অংশ ধার দেয়: কেউ বাড়ি কেনেন, কোনো প্রতিষ্ঠান যন্ত্র কেনে, কোনো দোকান মাল তোলে।",
      "সঞ্চয়কারীকে যা দেয় আর ঋণগ্রহীতার কাছ থেকে যা নেয়, তার ফারাকটাই ব্যাংকের আয়। এ কারণেই জমা রাখার নিয়ম এত জরুরি: একই দিনে অনেকে টাকা চাইলে হাতের কাছে কতটা থাকবে, তা ঠিক করে এই নিয়ম।",
    ],
  },
  "small-savings-long-patience": {
    en: [
      "Interest grows on what you saved and then on the interest itself. In the first years the difference is almost too small to see. Later the same rule does most of the work, which is why time matters more than any clever choice.",
      "The habit is worth more than the amount. A small sum set aside on the same day each month survives busy weeks and bad moods. Remember to compare the rate with rising prices, because that decides what your savings can really buy.",
    ],
    bn: [
      "সুদ জমে আপনার সঞ্চয়ের ওপর, তারপর সেই সুদের ওপরও। প্রথম কয়েক বছরে পার্থক্য চোখেই পড়ে না। পরে সেই একই নিয়ম বেশির ভাগ কাজ করে দেয়। এ কারণেই যেকোনো চতুর সিদ্ধান্তের চেয়ে সময় বেশি দামি।",
      "অঙ্কের চেয়ে অভ্যাস বড়। প্রতি মাসের একই দিনে সরিয়ে রাখা অল্প টাকা ব্যস্ত সপ্তাহ আর খারাপ মেজাজ পার হয়ে টিকে যায়। তবে সুদের হার মিলিয়ে দেখুন জিনিসপত্রের দামের সঙ্গে, কারণ সঞ্চয় দিয়ে আসলে কী কেনা যাবে, তা ঠিক হয় সেখানেই।",
    ],
  },
  "the-cash-machine-is-not-dead-yet": {
    en: [
      "People gave us practical reasons. Cash works when the network does not. It is easier to share, easier to give and easier to stop spending when the wallet is empty.",
      "Nobody in the queue was against paying by phone, and most had done it that morning. They simply wanted both. Choice, several of them said, is the whole point of money.",
    ],
    bn: [
      "মানুষ আমাদের কাজের কথাই বলেছেন। নেটওয়ার্ক না থাকলেও নগদ চলে। ভাগ করা সহজ, কাউকে দেওয়া সহজ, আর মানিব্যাগ খালি হলে খরচ থামানোও সহজ।",
      "লাইনে দাঁড়ানো কেউই ফোনে দাম মেটানোর বিপক্ষে নন, বেশির ভাগই সেদিন সকালে তা করেছেন। তাঁরা শুধু দুটোই চান। কয়েকজন বললেন, বেছে নেওয়ার সুযোগটাই তো টাকার আসল কথা।",
    ],
  },
  "five-checks-before-you-pay-online": {
    en: [
      "Read the web address slowly, letter by letter. Look for a real address and phone number. Search the shop's name along with the word “complaint”. Be suspicious of a price far below everyone else's. And pay in a way that lets you dispute the charge.",
      "None of this takes long, and none of it needs special knowledge. Fake shops depend on hurry. If a page is counting down the seconds to push you, that is the best reason to close it.",
    ],
    bn: [
      "ওয়েব ঠিকানাটি ধীরে, অক্ষর ধরে পড়ুন। আসল ঠিকানা ও ফোন নম্বর আছে কি না দেখুন। দোকানের নামের সঙ্গে “অভিযোগ” লিখে খুঁজুন। দাম সবার চেয়ে অনেক কম হলে সন্দেহ করুন। আর এমনভাবে টাকা দিন, যাতে পরে আপত্তি জানানো যায়।",
      "এতে বেশি সময় লাগে না, বিশেষ জ্ঞানও লাগে না। ভুয়া দোকানের ভরসা আপনার তাড়াহুড়া। কোনো পাতা যদি সেকেন্ড গুনে আপনাকে তাড়া দেয়, সেটি বন্ধ করার জন্য এর চেয়ে ভালো কারণ নেই।",
    ],
  },
  "how-to-read-a-price-chart": {
    en: [
      "Start with the edges, not the line. Where does the scale begin? A chart that starts at ninety makes a small rise look like a cliff. Then check the dates, because one good week means little without the year around it.",
      "Finally, ask what is missing. A chart shows what a price did. It does not show why, and it cannot show what comes next. Anyone who draws you a confident arrow into the future is guessing.",
    ],
    bn: [
      "রেখা নয়, শুরু করুন কিনারা থেকে। স্কেল কোথা থেকে শুরু? নব্বই থেকে শুরু হওয়া চার্টে সামান্য বৃদ্ধিও খাড়া পাহাড়ের মতো দেখায়। তারপর তারিখ দেখুন, কারণ পুরো বছর না দেখলে একটি ভালো সপ্তাহের তেমন মানে নেই।",
      "শেষে ভাবুন, কী নেই। চার্ট দেখায় দাম কী করেছে। কেন করেছে, তা দেখায় না, এরপর কী হবে, তা-ও দেখাতে পারে না। যিনি ভবিষ্যতের দিকে আত্মবিশ্বাসী তির এঁকে দেন, তিনি আসলে অনুমান করছেন।",
    ],
  },
  "the-corner-shop-goes-cashless": {
    en: [
      "The first week was slow. Regulars asked for the old way, phones ran out of charge and the internet dropped twice. By the third week the queue at closing time had almost gone.",
      "The costs moved rather than vanished. There is no more counting coins at night, but there is a small fee on every sale. The shopkeeper now keeps a notebook of those fees, and a drawer of change for anyone who needs it.",
    ],
    bn: [
      "প্রথম সপ্তাহ গেছে ধীরে। নিয়মিত ক্রেতারা পুরোনো নিয়মই চেয়েছেন, কারও ফোনে চার্জ ছিল না, ইন্টারনেট গেছে দুবার। তৃতীয় সপ্তাহে দোকান বন্ধের সময়কার লাইন প্রায় উধাও।",
      "খরচ উধাও হয়নি, জায়গা বদলেছে। রাতে আর খুচরা গুনতে হয় না, তবে প্রতি বিক্রিতে দিতে হয় সামান্য মাশুল। দোকানি এখন সেই মাশুলের হিসাব রাখেন খাতায়, আর যাঁর দরকার, তাঁর জন্য ড্রয়ারে রাখেন কিছু খুচরা।",
    ],
  },
  "the-hundredth-of-a-second": {
    en: [
      "In the crouch, almost everything is about angles. The hips sit higher than the shoulders, the weight leans forward and the hands carry more than they seem to. Then the athlete has to do the hardest part, which is nothing at all.",
      "The start is a reaction, not a guess, and leaving early ends the race. The first strides stay low and push backwards. Coaches say most runners stand up too soon, and that most of training is learning to wait.",
    ],
    bn: [
      "নিচু হয়ে বসার ভঙ্গিতে প্রায় সবটাই কোণের হিসাব। কোমর থাকে কাঁধের চেয়ে উঁচুতে, ভর ঝোঁকে সামনে, আর হাত বয় দেখে যা মনে হয় তার চেয়ে বেশি ওজন। তারপর দৌড়বিদকে করতে হয় সবচেয়ে কঠিন কাজটি: কিছুই না করা।",
      "শুরুটা সাড়া দেওয়া, অনুমান নয়। আগে বেরিয়ে গেলে দৌড় সেখানেই শেষ। প্রথম কদমগুলো থাকে নিচু, ঠেলা যায় পেছনের দিকে। কোচেরা বলেন, বেশির ভাগ দৌড়বিদ আগেই সোজা হয়ে যান, আর অনুশীলনের বড় অংশই অপেক্ষা করতে শেখা।",
    ],
  },
  "the-physics-of-a-perfect-free-throw": {
    en: [
      "A higher arc gives the ball a bigger opening to fall through, because it meets the hoop from above instead of from the side. Too high, though, and small errors grow. Good shooters settle on a middle path and repeat it.",
      "Backspin helps with the near misses. A ball spinning backwards slows down when it touches the rim or the board, so it is more likely to drop in than bounce away. The rest is routine: same breath, same bounce, same release.",
    ],
    bn: [
      "বল যত উঁচু বাঁকে ওঠে, পড়ার জন্য তত বড় ফাঁক পায়, কারণ তখন সে পাশ থেকে নয়, ওপর থেকে রিংয়ে নামে। আবার বেশি উঁচু হলে ছোট ভুলও বড় হয়ে যায়। ভালো শুটাররা মাঝামাঝি একটা পথ বেছে নেন, আর সেটাই বারবার করেন।",
      "অল্পের জন্য ফসকানো বলে কাজে লাগে ব্যাকস্পিন। পেছন দিকে ঘুরতে থাকা বল রিং বা বোর্ডে লাগলে গতি হারায়, তাই ছিটকে যাওয়ার চেয়ে ভেতরে পড়ার সম্ভাবনা বাড়ে। বাকিটা অভ্যাস: একই শ্বাস, একই ড্রপ, একইভাবে ছাড়া।",
    ],
  },
  "sunday-football-and-the-pitch-that-everyone-shares": {
    en: [
      "The first team arrives early to claim the good end. The second brings the ball. Nobody can say who decided the order, but everybody knows it, and newcomers learn it by standing in the wrong place once.",
      "Arguments are short because the light is short. When the last match ends, players from all four sides carry the goals back to the wall together. Someone sweeps the glass away. Next week it starts again.",
    ],
    bn: [
      "ভালো প্রান্তটা দখল করতে প্রথম দল আসে আগেভাগে। দ্বিতীয় দল আনে বল। এই নিয়ম কে ঠিক করেছিল, কেউ বলতে পারে না, তবে সবাই জানে। নতুনেরা শেখে একবার ভুল জায়গায় দাঁড়িয়ে।",
      "তর্ক হয় ছোট, কারণ আলো থাকে কম। শেষ খেলা ফুরোলে চার দলের খেলোয়াড়েরা মিলে গোলপোস্ট দেয়ালের পাশে রেখে আসে। কেউ একজন কাচের টুকরো ঝাঁট দেয়। পরের সপ্তাহে আবার সব শুরু।",
    ],
  },
  "riding-in-the-pack": {
    en: [
      "Riding close behind another cyclist saves a great deal of effort, because the rider in front breaks the wind. That is why a group is faster than anyone in it, and why nobody wants to stay at the front for long.",
      "The price is attention. A sudden brake or a careless swerve travels backwards through everyone. So riders point at holes, call out corners and hold their line. Trust, in a pack, is mostly good manners at high speed.",
    ],
    bn: [
      "অন্য সাইক্লিস্টের ঠিক পেছনে চললে অনেক শক্তি বাঁচে, কারণ সামনের জন বাতাস কেটে দেন। তাই একা যে কারও চেয়ে দল দ্রুত চলে, আর তাই কেউই বেশিক্ষণ সামনে থাকতে চান না।",
      "এর দাম হলো মনোযোগ। হঠাৎ ব্রেক বা অসাবধান বাঁকের ধাক্কা পেছনের সবার ওপর গিয়ে পড়ে। তাই তাঁরা গর্ত দেখিয়ে দেন, মোড় এলে ডাক দেন, নিজের রেখা ধরে চলেন। দলে আস্থা মানে অনেকটাই তীব্র গতিতে ভদ্রতা বজায় রাখা।",
    ],
  },
  "why-vegetable-prices-change-overnight": {
    en: [
      "Vegetables cannot wait. What is picked today has to be sold within days, so the price moves with whatever arrives that morning. A blocked road or a night of heavy rain can empty half a market.",
      "Buyers and sellers settle the first price before dawn, and every stall after that adds transport, waste and a little profit. By the time the vegetables reach your kitchen, the weather is already part of the bill.",
    ],
    bn: [
      "সবজি অপেক্ষা করতে পারে না। আজ যা তোলা হলো, কয়েক দিনের মধ্যে তা বেচতেই হবে। তাই সেদিন সকালে যতটা আসে, দাম তার সঙ্গেই ওঠানামা করে। একটি বন্ধ রাস্তা বা এক রাতের ভারী বৃষ্টিতেই বাজার অর্ধেক খালি হয়ে যেতে পারে।",
      "প্রথম দাম ঠিক হয় ভোরের আগে, ক্রেতা-বিক্রেতার মধ্যে। এরপর প্রতিটি হাতবদলে যোগ হয় পরিবহন, নষ্ট হওয়া মাল আর সামান্য লাভ। সবজি যখন আপনার রান্নাঘরে পৌঁছায়, আবহাওয়াও তখন দামের অংশ হয়ে গেছে।",
    ],
  },
  "the-warehouse-behind-next-day-delivery": {
    en: [
      "In a big warehouse, things are not always kept where you would expect. Toothpaste may sit beside toys. The computer knows where everything is, and spreading items around means someone is always close to the one you ordered.",
      "From there it is a relay: picked, packed, labelled, sorted by street and loaded in reverse, so the first delivery is nearest the door. Most of the speed comes from planning, and the rest from tired feet.",
    ],
    bn: [
      "বড় গুদামে জিনিসপত্র সব সময় প্রত্যাশিত জায়গায় থাকে না। টুথপেস্টের পাশেই থাকতে পারে খেলনা। কোথায় কী আছে, কম্পিউটার জানে, আর ছড়িয়ে রাখলে আপনার চাওয়া জিনিসটির কাছাকাছি সব সময়ই কেউ না কেউ থাকেন।",
      "এরপর রিলে দৌড়: তোলা, মোড়ানো, নাম লেখা, রাস্তা ধরে বাছাই, আর গাড়িতে তোলা উল্টো ক্রমে, যাতে প্রথম ঠিকানার পার্সেল দরজার কাছে থাকে। গতির বেশির ভাগটা আসে পরিকল্পনা থেকে, বাকিটা ক্লান্ত পা থেকে।",
    ],
  },
  "the-engineers-keeping-factories-running": {
    en: [
      "Some machines outlive the companies that built them. When a part fails, there is no catalogue to order from, only an old drawing or the broken piece itself. The engineer measures it, makes a new one and hopes the metal agrees.",
      "Much of this knowledge was never written down. It lives in the hands of people close to retirement. The better factories have started to pair them with beginners, and to keep a notebook beside every machine.",
    ],
    bn: [
      "কিছু যন্ত্র তার নির্মাতা প্রতিষ্ঠানের চেয়েও বেশি দিন বাঁচে। যন্ত্রাংশ নষ্ট হলে ফরমাশ দেওয়ার মতো তালিকা থাকে না, থাকে কেবল পুরোনো কোনো নকশা বা ভাঙা টুকরোটি। প্রকৌশলী মাপ নেন, নতুন একটি বানান, আর আশা করেন ধাতু সায় দেবে।",
      "এই জ্ঞানের অনেকটাই কোথাও লেখা নেই। আছে অবসরের কাছাকাছি পৌঁছে যাওয়া মানুষদের হাতে। ভালো কারখানাগুলো এখন তাঁদের সঙ্গে নতুনদের জুড়ে দিচ্ছে, আর প্রতিটি যন্ত্রের পাশে রাখছে একটি খাতা।",
    ],
  },
  "a-handshake-in-the-wheat": {
    en: [
      "Buyers like to walk the field first. They rub a few heads of wheat between their palms, blow away the husk and count what is left. It is a rough test, but it tells them whether to talk about price at all.",
      "A price agreed early protects both sides: the farmer from a falling market, the buyer from a rising one. Written contracts are more common now. The handshake still comes first.",
    ],
    bn: [
      "ক্রেতারা আগে খেত ঘুরে দেখতে চান। কয়েকটি শিষ হাতের তালুতে ঘষে, ফুঁ দিয়ে তুষ উড়িয়ে গুনে দেখেন কী রইল। মোটা দাগের পরীক্ষা, তবে দাম নিয়ে কথা বলা যাবে কি না, তা এতেই বোঝা যায়।",
      "আগেভাগে ঠিক করা দাম দুই পক্ষকেই বাঁচায়: চাষিকে পড়তি বাজার থেকে, ক্রেতাকে চড়া বাজার থেকে। লিখিত চুক্তি এখন বেশি হয়। তবু হাত মেলানোটা আসে আগে।",
    ],
  },
  "what-a-wind-farm-means-for-a-small-town": {
    en: [
      "Before the turbines come the roads, because the blades are too long for the old ones. For a while the town is full of visitors in hard hats. Then most of them leave, and a small crew stays to keep things turning.",
      "Opinions settle slowly. Landowners like the rent, some neighbours miss the old view, and children draw the turbines into pictures of home. Ask again in ten years, one resident told us, and nobody will remember the argument.",
    ],
    bn: [
      "বায়ুকলের আগে আসে রাস্তা, কারণ পুরোনো রাস্তায় এত লম্বা পাখা ঘোরে না। কিছুদিন শহর ভরে থাকে হেলমেট পরা মানুষে। তারপর বেশির ভাগই চলে যান, সব সচল রাখতে থেকে যায় ছোট একটি দল।",
      "মতামত থিতু হয় ধীরে। জমির মালিকেরা ভাড়া পেয়ে খুশি, কিছু প্রতিবেশীর মন পোড়ে পুরোনো দৃশ্যের জন্য, আর শিশুরা বাড়ির ছবিতে এঁকে ফেলে বায়ুকলও। দশ বছর পর আবার জিজ্ঞেস করুন, বললেন এক বাসিন্দা, এই তর্ক কারও মনেই থাকবে না।",
    ],
  },
};
