<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/torch.png" />
    <img src="public/brand/moshal-logo.png" alt="MOŞAAL logo: a burning torch" height="220" />
  </picture>

  <h1>MOŞAAL · মশাল</h1>

  <p>A news site in English and Bangla, covering Bangladesh and beyond.</p>
</div>

_Moşaal_ (মশাল) means _torch_ in Bangla. The site looks like a printed newspaper: worn ink, paper grain and full-color photos, under a masthead with a live flame.

## Status

The site is in development. The design and pages are finished, but some parts are not ready yet:

| Part                           | Now                                     | Before launch                                                   |
| ------------------------------ | --------------------------------------- | --------------------------------------------------------------- |
| Automatic news                 | Works; every portal starts switched off | Each outlet's terms of use checked, then its portal switched on |
| News sources list              | Logos and links only                    | Limited to the outlets the site really uses                     |
| Newsletter form                | Doesn't save addresses                  | Connected to a mailing list                                     |
| Phone number and social links  | Examples                                | The real number and accounts                                    |

## Features

- Every page in English and Bangla, with a switch that keeps your place and remembers your choice in a cookie
- Fourteen categories to start with, from politics to sports, entertainment, fashion, science, and art and literature, which you can rename, reorder, add to and delete
- Home, section, article, author, about and contact pages
- Search across all news and articles
- News from other outlets, fetched every 15 minutes: a page per story with its summary, the outlet's logo and a link to the original
- Hot topics in Bangladesh and the world, found automatically or chosen by hand, and the newest headlines of each subject below them
- A dashboard for the home page, news, articles, portals, categories and users
- A torch that burns in the masthead, with smoke that turns the letters of the name light as it passes
- Works by keyboard, and stays still for visitors who turn off animations

## Run it locally

You need Node.js 22.18 or later.

```bash
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000). It opens in English. Adding `/bn` or `/en` to the start of an address switches the language.

| Command         | What it does                                                                                        |
| --------------- | --------------------------------------------------------------------------------------------------- |
| `npm run dev`   | Starts the site and reloads as you edit                                                             |
| `npm run kill:dev` | Stops this project's dev server, also one in the background                                     |
| `npm run build` | Makes the production version                                                                        |
| `npm run start` | Runs the production version                                                                         |
| `npm run lint`  | Checks the code for mistakes                                                                        |
| `npm test`      | Tests the feed reader, the home page rules, the charts' numbers, and the login and permission rules |

The site contains no example news: without the database described below, its pages are empty.

## Dashboard

The dashboard is at `/admin`:

| Page                         | What you do there                                                                                                                   |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard                    | See the numbers and graphs of the news per day, category and outlet, for all time or the dates you pick |
| Home page                    | Choose what each block shows, by hand or automatically                                                                              |
| Published, Drafts, Archived  | Preview fetched news, and publish, unpublish or archive it, one or many at a time. Its text can't be edited                         |
| Hot topics                   | See what is found automatically, add your own topics, put them on top or hide them, and choose the subjects below them              |
| News portals                 | Add, edit, switch off and delete the outlets that news comes from, or single categories of them, and allow the photos or the whole text of an outlet |
| Articles, Authors            | Write articles in English, Bangla or both, with a photo                                                                             |
| Categories                   | Add, rename, reorder and delete categories                                                                                          |
| Users, Roles and permissions | Decide who may log in, and what they may change                                                                                     |
| Settings                     | Change your own profile and password, turn on or off what runs automatically, add and edit admins                                   |

**The home page fills itself.** Each block shows its pinned news first. If automatic filling is on, news on hot topics takes the free places first, and then the newest news. Stories with a photo go first, and no story appears twice. A fetched story without a photo shows its topic in large letters instead. An article of your own takes a free place in the blocks below the headlines for its first three days. After that, or at the top of the page, it only shows when you pin it. The example articles never show by themselves once there is fetched news.

**Hot topics.** After every fetch, the site looks for names that at least three outlets put in their headlines within a day, separately for English and Bangla. Such a topic leaves by itself when it cools down. One that you add, change or hide stays that way until you change it again. Each of the two lists, Bangladesh and World, can be switched to your own topics only.

**Subjects.** Below the two lists, the home page shows subjects such as entertainment, sports and fashion. Each one is a category with its own switch under Hot topics. Names from the news of these subjects are left out of the automatic search, so film stars and cricketers don't crowd out the news. To add a subject, add a category, give it a feed under News portals and switch it on.

**Roles.** There are three to start with: _Owner_ may do everything, _Editor_ handles news, articles and the home page, and _Viewer_ only looks. You can add your own, and switch on what each may change. New people get a temporary password from whoever adds them; the site sends no emails.

If the only owner forgets their password, delete their account in Supabase under Authentication > Users. `/admin` then lets you create a first owner again. Nothing else is lost.

## Automatic news

Every 15 minutes, the site reads the news feeds of the portals that are switched on. It publishes each story with the outlet's logo, the time, the summary from the feed and a link to the original. It never copies text from the outlet's pages. The front page is made anew right after each fetch, and one that a reader keeps open updates itself.

Many feeds contain photos. The site only shows them after you switch on "Photos" for that portal, which you may only do with the outlet's permission. Photos of news agencies such as Reuters or AFP may need the permission of the agency as well. The photos are not copied: readers load them from the servers of the outlets. Every photo names whom it is from; for your own articles, you fill that in under "Photo courtesy".

Some feeds contain the whole text. The site only saves and shows it after you switch on "Whole text" for that portal, which you may only do with the outlet's permission. Switching it off erases those texts.

While automatic publishing is off, new headlines wait in Drafts. Published news moves to the archive after 30 days: it leaves every other list, and readers find it by category at `/archive`, with the news in their own language first. After 6 months it is deleted. News that you archive by hand goes there too; to take a story off the site, move it to Drafts.

A story goes into the category of its portal. If that is Bangladesh or World, and the story's address names a subject, as in `/entertainment/…`, it goes there instead.

If a portal stops working, the News portals page shows the reason. Some sites refuse automatic readers, and the site respects that.

## Set up the database

**On your computer**, you need [Docker](https://www.docker.com) and the [Supabase CLI](https://supabase.com/docs/guides/local-development):

1. Run `supabase start`. This makes the database, with a list of tested portals.
2. Copy `.env.example` to `.env.local` and fill it in.
3. Start the site and open [localhost:3000/admin](http://localhost:3000/admin). Create the first owner, using your `ADMIN_PASSWORD` as the setup password.
4. Under **News portals**, turn on the ones you want and choose **Fetch now**.

**On the live site**, with Supabase and Vercel:

1. Create a new project on [supabase.com](https://supabase.com), in the region Mumbai. The site's server runs there too, see `vercel.json`. In its SQL Editor, run the files in `supabase/migrations/`, in order. Later, run each new file with `npm run db:live`, before you deploy.
2. In the Vercel project, add the four variables from `.env.example`, with the address and secret key of that project. Then deploy. The first time, this also adds the news, portals, hot topics, home page and settings from `supabase/seed.json`. If the Supabase address changes later, deploy again, or uploaded photos won't show.
3. In Supabase's SQL Editor, tell the timer where the site is. Use the final address, without a slash at the end:

   ```sql
   select vault.create_secret('https://your-site.example', 'site_url');
   select vault.create_secret('your CRON_SECRET', 'cron_secret');
   ```

4. Open `/admin`, create the first owner, and turn off the portals whose terms of use don't allow it.

## Where things are

| Path                                | Contents                                                                                     |
| ----------------------------------- | -------------------------------------------------------------------------------------------- |
| `src/app/[locale]/`                 | Pages                                                                                        |
| `src/app/admin/`                    | Dashboard: the login, and one folder per page                                                |
| `src/lib/`                          | Feed reader, search for hot topics, database access, home page rules, logins and permissions |
| `supabase/`                         | Database setup, the 15-minute timer, and the first news in `seed.json`                       |
| `src/proxy.ts`                      | Picks the language from the cookie                                                           |
| `src/app/globals.css`               | Colors, text styles, ink and paper textures                                                  |
| `src/components/layouts/`           | Header, menu and footer, for the site and the dashboard                                      |
| `src/components/shared/`            | Slider, article rows, torch, and the dashboard's forms, tables and charts                    |
| `src/data/dictionary.ts`            | All interface text, in both languages                                                        |
| `src/data/starter.ts`               | Categories and home page blocks that a new site starts with                                  |
| `src/data/sources.ts`               | News outlets listed on the home page, with their logos                                       |
| `src/data/common-words.ts`          | Words that can never be a hot topic                                                          |
| `public/brand/`                     | Logo files, described in [docs/moshal-logo.md](docs/moshal-logo.md)                          |
| `public/sources/`                   | Logos of the news outlets, one per entry in `src/data/sources.ts`                            |

Built with [Next.js](https://nextjs.org), [React](https://react.dev), [Tailwind CSS](https://tailwindcss.com), [Motion](https://motion.dev) and [Supabase](https://supabase.com). The fonts are Playfair Display, Source Serif 4, Inter and Hind Siliguri.

## Ownership

| Role     | GitHub                                                 |
| -------- | ------------------------------------------------------ |
| Owner    | [@mohammadaahnaaf](https://github.com/mohammadaahnaaf) |
| Co-owner | [@imIstiak](https://github.com/imIstiak)               |

© 2026 MOŞAAL. All rights reserved. The code is public to read, but no license is given to reuse the code, the name or the logo. News outlets named on the site own their own names and content.
