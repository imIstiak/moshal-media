/**
 * Words that many headlines share without being a topic, so the search for hot topics skips them.
 * English needs only words that are often written with a capital letter, because names are told apart by it.
 * A wrong topic can also be hidden in /admin/topics, so this list need not be complete.
 */
export const commonWords = new Set(
  `the and for with from after over amid into who what how why when where will can new says watch live video photos news update updates latest exclusive opinion analysis explained
  today tomorrow yesterday sunday monday tuesday wednesday thursday friday saturday january february march april may june july august september october november december
  year week day first two three four five world national international bangladesh bangladeshi dhaka city north south east west
  president prime minister chief adviser secretary general court high supreme police army government ministry state press club university hospital bank
  cup premier final test match series team crore lakh percent her his their its your this that all more most not
  ও এবং এই সেই যে যা কি কী না নেই নয় হয় ছিল ছিলো আছে করে করা করার দিয়ে দিল দিলো দেওয়া নিয়ে নিল নেওয়া থেকে জন্য জন্যে সঙ্গে সাথে পর পরে পরও আগে আগেই মধ্যে মাঝে কেন যেভাবে কীভাবে কিভাবে কত কোন কোথায় কে কারা কার কাকে
  আরও আরো আর তার তাঁর তাদের তাঁদের আমার আমাদের আমি আমরা আপনি আপনার তিনি তারা এক একটি একজন একই একসঙ্গে একদিন দুই তিন চার পাঁচ ছয় সাত আট নয় দশ প্রতি প্রথম দ্বিতীয় বলে বলেন বলা জানাল জানালো জানা জানুন জানেন
  গেল গেছে যায় যেতে এল এলো আসে পর্যন্ত মতো মত নতুন আজ আজও আজকের কাল গতকাল এখন এখনো এখনও এবার এবারও আবার আবারও দিন দিনে দিনের বছর মাস সপ্তাহ ঘণ্টা মিনিট লাখ কোটি টাকা হাজার শত শতাধিক শুরু শেষ বড় ছোট সব সবাই সবার সর্বোচ্চ
  কোনো কোনও কিছু কেউ যেসব যারা যার যাদের যেন যদি তবে তবু তাই তাহলে কিন্তু অথবা বা হিসেবে হিসাবে ভাবে কাছে দিকে উপর ওপর নিচে ভেতর বাইরে ঘিরে বিরুদ্ধে পক্ষে দাবি ঘোষণা আহ্বান আহ্বান অভিযোগ প্রতিক্রিয়া
  হামলা নিহত আহত মৃত্যু মারা হত্যা খুন লাশ মরদেহ উদ্ধার গ্রেপ্তার গ্রেফতার আটক মামলা আদালত হাইকোর্ট পুলিশ সেনা সেনাবাহিনী কারাগার জামিন রায় সাজা সংঘর্ষ সংঘর্ষ ভাঙচুর অগ্নিসংযোগ ককটেল বিস্ফোরণ বিক্ষোভ মিছিল প্রতিবাদ আন্দোলন
  পেলেন পেল পেলো পান চেষ্টা কার্যক্রম কার্যালয় কেন্দ্রীয় দেশ ক্ষমতা সরকার মন্ত্রী প্রধানমন্ত্রী রাষ্ট্রপতি প্রেসিডেন্ট উপদেষ্টা সচিব নেতা নেত্রী কর্মী নেতাকর্মী সভাপতি সম্পাদক সাবেক দল দলীয় বাংলাদেশ বাংলাদেশি ঢাকা রাজধানী
  জেলা উপজেলা এলাকা গ্রাম শহর মানুষ নারী পুরুষ শিশু যুবক তরুণ তরুণী শিক্ষার্থী শিক্ষক বাবা মা ছেলে মেয়ে স্ত্রী স্বামী ভাই বোন পরিবার ছবি ভিডিও লাইভ খবর সংবাদ সংবাদমাধ্যম অনুষ্ঠিত উদ্বোধন প্রকাশ প্রকাশিত আগুন সড়ক দুর্ঘটনা
  সুযোগ চাকরি নিয়োগ পদ জন যেখানে সময় রাত সকাল বিকেল দুপুর সামনে পেছনে মুখ হাত ঘর বাড়ি পারে পারেন চান চায় চাই দেখা দেখুন থাকা থাকে রাখা ফের শীর্ষ বিশেষ জাতীয় আন্তর্জাতিক কর্মসূচি নির্দেশ সিদ্ধান্ত নিষিদ্ধ চেয়ে ধরে তুলে
  বন্ধ খোলা কম বেশি ভালো অভিনেত্রী অভিনেতা গান সিনেমা ম্যাচ জয় হার দাম বাজার ব্যাংক হাসপাতাল বিশ্ববিদ্যালয় বিশ্ব সীমান্ত ফেরা ফেরত ফিরে ফেরার নিন্দা উদ্বেগ শোক আলোচনা বৈঠক সম্মেলন সভা নিরাপত্তা`
    .normalize()
    .split(/\s+/),
);

/** Words that only say something as a part of a longer name, such as "Awami League". */
export const partWords = new Set("league party লীগ পার্টি".normalize().split(" "));
