<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/torch.png" />
    <img src="public/brand/moshal-logo.png" alt="MOŞAL logo: a burning torch" height="220" />
  </picture>

  <h1>MOŞAL · মশাল</h1>

  <p>A news site in English and Bangla, covering Bangladesh and beyond.</p>
</div>

*Moşal* (মশাল) means *torch* in Bangla. The site looks like a printed newspaper: worn ink, paper grain and full-color photos, under a masthead with a live flame.

## Status

The site is in development. The design and pages are finished, but some of what you see is a placeholder:

| Part | Now | Before launch |
| --- | --- | --- |
| Articles and authors | Invented examples | Real reporting |
| Automatic news | Works; every portal starts switched off | Each outlet's terms of use checked, then its portal switched on |
| News sources list | Logos and links only | Limited to the outlets the site really uses |
| Newsletter form | Doesn't save addresses | Connected to a mailing list |
| Contact email and social links | Example addresses | Real accounts |

## Features

- Every page in English and Bangla, with a switch that keeps your place and remembers your choice in a cookie
- Nine sections: World, Bangladesh, Business, Politics, Economy, Finance, Health, Tech and Sports
- Home, section, article, author, about and contact pages
- Search across all articles
- Headlines from other outlets, fetched every 15 minutes and linked to the original story
- An admin page to add, switch off and remove news portals, and to hide single headlines
- A torch that burns in the masthead, with smoke that turns the letters of the name light as it passes
- Works by keyboard, and stays still for visitors who turn off animations

## Run it locally

You need Node.js 22.18 or later.

```bash
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000). It opens in English. Adding `/bn` or `/en` to the start of an address switches the language.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site and reloads as you edit |
| `npm run build` | Makes the production version |
| `npm run start` | Runs the production version |
| `npm run lint` | Checks the code for mistakes |
| `npm test` | Tests the feed reader and the admin login |

Everything except automatic news works without further setup.

## Automatic news

The site reads the news feeds of the portals saved at `/admin`. It publishes each headline with the outlet's name, the time and a link to the original. It doesn't copy articles or photos. Headlines are removed after 30 days.

**On your computer**, you need [Docker](https://www.docker.com) and the [Supabase CLI](https://supabase.com/docs/guides/local-development):

1. Run `supabase start`. This makes the database, with a list of tested portals.
2. Copy `.env.example` to `.env.local` and fill it in.
3. Start the site, open [localhost:3000/admin](http://localhost:3000/admin) and log in with your `ADMIN_PASSWORD`.
4. Turn on the portals you want and choose **Fetch now**.

**On the live site**, with Supabase and Vercel:

1. Create a project on [supabase.com](https://supabase.com). In its SQL Editor, run the files in `supabase/migrations/`, in order.
2. In the Vercel project, add the four variables from `.env.example`. Then deploy.
3. In the SQL Editor, tell the timer where the site is. Use the final address, without a slash at the end:

   ```sql
   select vault.create_secret('https://your-site.example', 'site_url');
   select vault.create_secret('your CRON_SECRET', 'cron_secret');
   ```

4. Open `/admin` and turn on the portals whose terms of use allow it.

If a portal stops working, `/admin` shows the reason next to it. Some sites refuse automatic readers, and the site respects that.

## Where things are

| Path | Contents |
| --- | --- |
| `src/app/[locale]/` | Pages |
| `src/app/admin/` | Admin page |
| `src/lib/` | Feed reader, database access and admin login |
| `supabase/` | Database setup and the 15-minute timer |
| `src/proxy.ts` | Picks the language from the cookie |
| `src/app/globals.css` | Colors, text styles, ink and paper textures |
| `src/components/layouts/` | Header, menu and footer |
| `src/components/shared/` | Slider, article rows, search panel and torch |
| `src/data/dictionary.ts` | All interface text, in both languages |
| `src/data/articles.ts`, `bodies.ts` | Articles and authors |
| `src/data/sources.ts` | News outlets listed on the home page |
| `public/brand/` | Logo files, described in [docs/moshal-logo.md](docs/moshal-logo.md) |
| `public/sources/` | Logos of the news outlets, one per entry in `src/data/sources.ts` |

Built with [Next.js](https://nextjs.org), [React](https://react.dev), [Tailwind CSS](https://tailwindcss.com), [Motion](https://motion.dev) and [Supabase](https://supabase.com). The fonts are Playfair Display, Source Serif 4, Inter and Hind Siliguri.

## Ownership

| Role | GitHub |
| --- | --- |
| Owner | [@mohammadaahnaaf](https://github.com/mohammadaahnaaf) |
| Co-owner | [@imIstiak](https://github.com/imIstiak) |

© 2026 MOŞAL. All rights reserved. The code is public to read, but no license is given to reuse the code, the name or the logo. News outlets named on the site own their own names and content.
