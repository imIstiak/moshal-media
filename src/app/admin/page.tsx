import { cookies } from "next/headers";
import { Suspense } from "react";
import { dictionary, locales } from "@/data/dictionary";
import { db, isDatabaseSet, type Portal, type Story } from "@/lib/db";
import { findFeed } from "@/lib/feeds";
import { isPasswordSet, isSession, SESSION_COOKIE } from "@/lib/session";
import { addPortal, fetchNow, hideStory, logIn, logOut, removePortal, switchPortals } from "./actions";
import { SubmitButton } from "./SubmitButton";

const errors: Record<string, string> = {
  password: "That password is not right.",
  portal: "The portal was not saved: a field is missing, or its feed could not be read.",
  duplicate: "This feed is already in the list.",
};

const { sections } = dictionary.en;
const title = "font-display text-2xl font-bold";
const field = "mt-1 block w-full border bg-white px-3 py-2";
const time = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" });

type Search = PageProps<"/admin">["searchParams"];

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <main className="wrap py-10 font-sans">
      <h1 className="font-display text-4xl font-bold">MOŞAL admin</h1>
      <Suspense fallback={<p className="mt-8">Loading…</p>}>
        <Content searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

const Content = async ({ searchParams }: { searchParams: Search }) => {
  const { error, address } = await searchParams;
  const alert = typeof error === "string" && errors[error] && (
    <p role="alert" className="mt-6 border bg-brand px-4 py-3">
      {errors[error]}
    </p>
  );

  if (!isPasswordSet() || !isDatabaseSet())
    return (
      <p className="mt-6">
        Not set up yet. The site needs SUPABASE_URL, SUPABASE_SECRET_KEY and an ADMIN_PASSWORD of at least 16 characters. The README explains how.
      </p>
    );

  if (!isSession((await cookies()).get(SESSION_COOKIE)?.value))
    return (
      <>
        {alert}
        <form action={logIn} className="mt-8 max-w-sm">
          <label>
            Password
            <input type="password" name="password" required autoComplete="current-password" className={field} />
          </label>
          <SubmitButton className="btn label mt-4">Log in</SubmitButton>
        </form>
      </>
    );

  return (
    <>
      {alert}
      <form action={logOut} className="mt-4">
        <SubmitButton>Log out</SubmitButton>
      </form>

      <section className="mt-10">
        <h2 className={title}>Add a portal</h2>
        {/* A plain address change, so the search can take its time and be shared or reloaded. */}
        <form className="mt-3 flex max-w-2xl flex-wrap items-end gap-3">
          <label className="grow">
            Address of the portal or of its news feed
            <input name="address" required defaultValue={address} placeholder="www.example.com" className={field} />
          </label>
          <button className="btn label">Find news feed</button>
        </form>
        {typeof address === "string" && (
          <Suspense key={address} fallback={<p className="mt-4">Looking for a news feed. This can take a minute…</p>}>
            <Found address={address} />
          </Suspense>
        )}
      </section>

      <Suspense fallback={<p className="mt-10">Loading portals and headlines…</p>}>
        <Lists />
      </Suspense>
    </>
  );
};

/** The feed found for an address, with sample headlines, ready to be saved. */
const Found = async ({ address }: { address: string }) => {
  const found = await findFeed(address).catch((error: Error) => error);
  if (found instanceof Error)
    return (
      <p role="alert" className="mt-4 border bg-brand px-4 py-3">
        {found.message}
      </p>
    );

  const { feed, name, stories } = found;
  const isBangla = /[ঀ-৿]/.test(stories[0].title);

  return (
    <form action={addPortal} className="mt-6 max-w-2xl border p-5">
      <p>
        Found {stories.length} recent headlines at <span className="break-all">{feed}</span>
      </p>
      <ul className="mt-3 list-disc pl-5">
        {stories.slice(0, 5).map((story) => (
          <li key={story.url} lang={isBangla ? "bn" : "en"}>
            {story.title} ({time(story.publishedAt)})
          </li>
        ))}
      </ul>
      <input type="hidden" name="feed" value={feed} />
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <label>
          Name shown to readers
          <input name="name" required maxLength={80} defaultValue={name.slice(0, 80)} className={field} />
        </label>
        <label>
          Language
          <select name="locale" defaultValue={isBangla ? "bn" : "en"} className={field}>
            {locales.map((locale) => (
              <option key={locale} value={locale}>
                {dictionary[locale].language}
              </option>
            ))}
          </select>
        </label>
        <label>
          Section
          <select name="section" defaultValue="bangladesh" className={field}>
            {Object.entries(sections).map(([slug, name]) => (
              <option key={slug} value={slug}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="mt-4 flex gap-2">
        <input type="checkbox" name="terms" required />
        I checked that this outlet&apos;s terms of use allow showing its headlines with a link.
      </label>
      <SubmitButton className="btn label mt-5">Save and publish</SubmitButton>
    </form>
  );
};

const Lists = async () => {
  const [{ data: portals, error }, { data: stories }] = await Promise.all([
    db().from("portals").select().order("locale").order("name").order("section").overrideTypes<Portal[], { merge: false }>(),
    db()
      .from("stories")
      .select("id, title, url, shown_at, hidden, portal:portals(name)")
      .order("shown_at", { ascending: false })
      .limit(100)
      .overrideTypes<Story[], { merge: false }>(),
  ]);
  if (!portals || !stories)
    return (
      <p role="alert" className="mt-10 border bg-brand px-4 py-3">
        The database did not answer{error && `: ${error.message}`}. A free Supabase project goes to sleep when unused; you can wake it on supabase.com.
      </p>
    );

  const isAnyOff = portals.some(({ active }) => !active);

  return (
    <>
      <section className="mt-12">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <h2 className={title}>Portals ({portals.filter(({ active }) => active).length} on)</h2>
          <form action={fetchNow}>
            <SubmitButton className="btn label">Fetch now</SubmitButton>
          </form>
          <form action={switchPortals}>
            <input type="hidden" name="active" value={String(isAnyOff)} />
            <SubmitButton question={isAnyOff ? "Did you check that the terms of use of every outlet allow showing its headlines with a link?" : undefined}>
              {isAnyOff ? "Turn all on" : "Turn all off"}
            </SubmitButton>
          </form>
        </div>
        <p className="mt-2 text-muted">Turning a portal off stops new headlines. Removing it also removes its headlines from the site.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm [&_td]:border-t [&_td]:py-2 [&_td]:pr-4 [&_th]:py-2 [&_th]:pr-4">
            <thead>
              <tr>
                <th>Portal</th>
                <th>Language</th>
                <th>Section</th>
                <th>Last check</th>
                <th>State</th>
                <th>
                  <span className="sr-only">Remove</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {portals.map((portal) => (
                <tr key={portal.id}>
                  <td>
                    <span lang={portal.locale}>{portal.name}</span>
                    <span className="block max-w-80 truncate text-xs text-muted" title={portal.feed}>
                      {portal.feed}
                    </span>
                  </td>
                  <td>{dictionary[portal.locale].language}</td>
                  <td>{sections[portal.section]}</td>
                  <td>
                    {portal.checked_at ? time(portal.checked_at) : "Never"}
                    {portal.error && <strong className="block max-w-64">{portal.error}</strong>}
                  </td>
                  <td>
                    <form action={switchPortals} className="flex gap-2">
                      {portal.active ? "On" : "Off"}
                      <input type="hidden" name="id" value={portal.id} />
                      <input type="hidden" name="active" value={String(!portal.active)} />
                      <SubmitButton>Turn {portal.active ? "off" : "on"}</SubmitButton>
                    </form>
                  </td>
                  <td>
                    <form action={removePortal}>
                      <input type="hidden" name="id" value={portal.id} />
                      <SubmitButton question={`Remove ${portal.name} (${sections[portal.section]}) and all its headlines?`}>Remove</SubmitButton>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12">
        <h2 className={title}>Newest headlines</h2>
        <ul className="mt-4 text-sm">
          {stories.map((story) => (
            <li key={story.id} className="flex items-baseline justify-between gap-6 border-t py-2">
              <span className={story.hidden ? "text-muted line-through" : ""}>
                <a href={story.url} target="_blank" rel="noopener" className="hover:underline">
                  {story.title}
                </a>{" "}
                <span className="text-muted">
                  ({story.portal.name}, {time(story.shown_at)})
                </span>
              </span>
              <form action={hideStory}>
                <input type="hidden" name="id" value={story.id} />
                <input type="hidden" name="hidden" value={String(!story.hidden)} />
                <SubmitButton>{story.hidden ? "Show" : "Hide"}</SubmitButton>
              </form>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};
