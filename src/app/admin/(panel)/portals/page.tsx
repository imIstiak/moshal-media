import type { Metadata } from "next";
import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { Fragment, Suspense } from "react";
import { ActionButton, ActionForm, ActionSwitch, FormButtons } from "@/components/shared/ActionForm";
import { Badge, buttonLooks, buttonShape, field, fieldLabel, Table, time } from "@/components/shared/AdminUi";
import { EditDialog, ViewButton } from "@/components/shared/AdminDialog";
import { dictionary, locales, type Locale } from "@/data/dictionary";
import { outletOf, sourceOf } from "@/data/sources";
import { requireAdmin } from "@/lib/admins";
import { getCategories } from "@/lib/content";
import { db, type Portal } from "@/lib/db";
import { findFeed } from "@/lib/feeds";
import { can } from "@/lib/permissions";
import { addPortal, fetchNow, removePortals, saveOutlet, switchPhotos, switchPortals, switchText } from "./actions";

export const metadata: Metadata = { title: "News portals" };
// Moves inside this page keep the old view until the new one is ready. For moves from other pages there is loading.tsx.
export const instant = false;

// A row names this many categories. The modal has them all.
const CATEGORIES = 3;

export default async function PortalsPage({ searchParams }: PageProps<"/admin/portals">) {
  const [{ role }, { add, address, edit }] = await Promise.all([requireAdmin(), searchParams]);
  const [{ data: portals }, categories] = await Promise.all([
    db().from("portals").select().order("locale").order("name").order("section").overrideTypes<Portal[], { merge: false }>().throwOnError(),
    getCategories("en"),
  ]);

  const isEditor = can(role, "portals");
  const nameOf = (section: string) => categories.find(({ slug }) => slug === section)?.name ?? section;
  const isAnyOff = portals.some(({ active }) => !active);
  const outlets = toOutlets(portals);
  const edited = outlets.find(({ key }) => key === edit);

  return (
    <>
      {isEditor && edited && <EditOutlet key={edited.key} outlet={edited} categories={categories} />}

      {isEditor && (add !== undefined || address !== undefined) && (
        <EditDialog title="Add a portal" back="/admin/portals">
          <Form action="/admin/portals" className="flex flex-wrap items-end gap-3">
            <label className={`grow ${fieldLabel}`}>
              Address
              <input name="address" required defaultValue={address} placeholder="www.example.com" className={field} />
            </label>
            <ActionButton look={address ? "plain" : "primary"} className="py-2!">
              Find news feed
            </ActionButton>
          </Form>
          {typeof address === "string" && (
            <Suspense key={address} fallback={<p className="mt-4 text-sm">Looking for a news feed. This can take a minute…</p>}>
              <Found address={address} categories={categories} />
            </Suspense>
          )}
        </EditDialog>
      )}

      {isEditor && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <ActionForm action={switchPortals}>
            <input type="hidden" name="active" value={String(isAnyOff)} />
            <ActionSwitch
              on={!isAnyOff}
              question={isAnyOff ? "Turn every portal on? Did you check that the terms of use of every outlet allow showing its headlines with a link?" : "Stop fetching from every portal?"}
            >
              All portals
            </ActionSwitch>
          </ActionForm>
          <ActionForm action={fetchNow}>
            <ActionButton className="py-2!">Fetch now</ActionButton>
          </ActionForm>
          <Link href="/admin/portals?add" scroll={false} className={`${buttonShape} ${buttonLooks.primary} px-4! py-2!`}>
            Add a portal
          </Link>
        </div>
      )}

      <Table head={["Portal", "Categories", "Last check", "Whole text", "Photos", ""]}>
        {outlets.map((outlet) => {
          const { key, name, locale, feeds } = outlet;
          const active = feeds.filter((feed) => feed.active);
          const isBroken = active.some(({ error }) => error);
          // The ones that are on come first.
          const sections = [...new Set([...active, ...feeds].map(({ section }) => section))];
          const checked = feeds.flatMap(({ checked_at }) => checked_at ?? []).toSorted().at(-1);
          return (
            <tr key={key} className="hover:bg-amber-50">
              <td>
                <div className="flex items-center gap-4">
                  <Logo name={outlet.name} feeds={outlet.feeds} />
                  <div>
                    <span lang={locale} className="font-medium">
                      {name}
                    </span>
                    <span className="block text-muted">{dictionary[locale].language}</span>
                  </div>
                </div>
              </td>
              <td className="min-w-36">
                {sections.slice(0, CATEGORIES).map((section, i) => (
                  <Fragment key={section}>
                    {i > 0 && ", "}
                    {active.some((feed) => feed.section === section) ? nameOf(section) : <s className="text-muted">{nameOf(section)}</s>}
                  </Fragment>
                ))}
                {sections.length > CATEGORIES && <span className="block text-muted">+{sections.length - CATEGORIES} more</span>}
              </td>
              <td>
                <span className="mb-1 block whitespace-nowrap">{checked ? time(checked) : "Never"}</span>
                <Badge tone={!active.length ? "off" : isBroken ? "bad" : "good"}>{!active.length ? "Off" : isBroken ? "Problem" : "On"}</Badge>
              </td>
              <td>
                <Permit
                  action={switchText}
                  outlet={outlet}
                  what="whole texts"
                  isAllowed={feeds.some(({ full_text }) => full_text)}
                  isInFeed={feeds.some(({ has_text }) => has_text)}
                  isEditor={isEditor}
                />
              </td>
              <td>
                <Permit
                  action={switchPhotos}
                  outlet={outlet}
                  what="photos"
                  isAllowed={feeds.some(({ photos }) => photos)}
                  isInFeed={feeds.some(({ has_photos }) => has_photos)}
                  isEditor={isEditor}
                />
              </td>
              <td>
                {!isEditor && (
                  <span className="flex justify-end">
                    <ViewButton
                      name={name}
                      rows={feeds.map(({ feed, section, active, error }) => [
                        nameOf(section),
                        <>
                          {feed} {!active && <Badge tone="off">Off</Badge>}
                          {active && <Problem error={error} />}
                        </>,
                      ])}
                    />
                  </span>
                )}
                {isEditor && (
                  // "contents" puts the answer of a form under all three controls, not in the width of one.
                  <span className="ml-auto flex w-50 flex-wrap justify-end gap-2">
                    <ActionForm action={switchPortals} className="contents">
                      <Ids feeds={outlet.feeds} />
                      <input type="hidden" name="active" value={String(!active.length)} />
                      <ActionSwitch on={active.length > 0} aria-label={name} />
                    </ActionForm>
                    <Link href={`/admin/portals?edit=${encodeURIComponent(key)}`} scroll={false} aria-label={`Edit ${name}`} className="border border-amber-300 bg-white px-3 py-1.5 transition-colors hover:bg-amber-100">
                      Edit
                    </Link>
                    <ActionForm action={removePortals} className="contents">
                      <Ids feeds={outlet.feeds} />
                      <ActionButton look="danger" aria-label={`Delete ${name}`} question={`Delete ${name} with all its categories and headlines? This cannot be undone.`}>
                        Delete
                      </ActionButton>
                    </ActionForm>
                  </span>
                )}
              </td>
            </tr>
          );
        })}
      </Table>
    </>
  );
}

type Outlet = { key: string; name: string; locale: Locale; feeds: Portal[] };

/** The feeds of each outlet together, separately for each language. Two sites are one outlet when src/data/sources.ts says so. */
const toOutlets = (portals: Portal[]): Outlet[] => {
  const groups = Map.groupBy(portals, ({ feed, locale }) => `${sourceOf(feed)?.name.en ?? outletOf(feed)}-${locale}`);
  return [...groups].map(([key, feeds]) => {
    const uses = (name: string) => feeds.filter((feed) => feed.name === name).length;
    // The name that most of its feeds have: BBC News, although one of them is called BBC Sport.
    return { key, name: feeds.map(({ name }) => name).toSorted((a, b) => uses(b) - uses(a))[0], locale: feeds[0].locale, feeds };
  });
};

/** Tells a form which feeds it is about. */
const Ids = ({ feeds }: Pick<Outlet, "feeds">) => feeds.map(({ id }) => <input key={id} type="hidden" name="id" value={id} />);

type PermitProps = {
  action: typeof switchText;
  outlet: Outlet;
  /** What the outlet must allow, such as "photos". */
  what: string;
  isAllowed: boolean;
  isInFeed: boolean;
  isEditor: boolean;
};

const Permit = ({ action, outlet: { name, feeds }, what, isAllowed, isInFeed, isEditor }: PermitProps) => {
  if (!isAllowed && !isInFeed) return <span className="whitespace-nowrap text-muted">Not in its feed</span>;
  if (!isEditor) return isAllowed ? "Shown" : "Not shown";
  return (
    <ActionForm action={action}>
      <Ids feeds={feeds} />
      <input type="hidden" name="on" value={String(!isAllowed)} />
      <ActionSwitch
        on={isAllowed}
        aria-label={`Show ${what} of ${name}`}
        question={isAllowed ? undefined : `Did ${name} give us permission to show its ${what}? Without it, this breaks its copyright.`}
      />
    </ActionForm>
  );
};

/** The logo of an outlet listed in src/data/sources.ts, or else the first letter of its name. */
const Logo = ({ name, feeds }: Pick<Outlet, "name" | "feeds">) => {
  const logo = sourceOf(feeds[0].feed)?.logo;
  if (logo) return <Image {...logo} alt="" unoptimized className="h-9 w-22 shrink-0 object-contain" />;
  return (
    <span aria-hidden className="grid h-9 w-22 shrink-0 place-items-center">
      <span className="grid size-9 place-content-center bg-brand font-display text-lg font-bold">{[...name][0]}</span>
    </span>
  );
};

/** Why the last check of a feed failed. */
const Problem = ({ error }: Pick<Portal, "error">) => error && <p className="col-span-full text-xs text-red-900">{error}</p>;

/** The fields belong to the form at the end by its id, because every switch and every "Delete" is a form of its own. */
const EditOutlet = ({ outlet: { name, locale, feeds }, categories }: { outlet: Outlet; categories: Categories }) => (
  <EditDialog title={`Edit ${name}`} back="/admin/portals">
    <NameFields form="edit-outlet" name={name} locale={locale} />
    <h3 className="mt-6 text-sm font-medium">Categories and their news feeds</h3>
    <ul className="mt-1 divide-y divide-amber-200 border-y border-amber-200">
      {feeds.map(({ id, feed, section, active, error }) => {
        const category = categories.find(({ slug }) => slug === section)?.name;
        return (
          <li key={id} className="grid grid-cols-[1fr_auto_auto] items-center gap-2 py-2.5 sm:grid-cols-[10rem_1fr_auto_auto]">
            <SectionSelect form="edit-outlet" name={`section-${id}`} aria-label={`Category of ${feed}`} defaultValue={section} categories={categories} className={`${field} mt-0! max-sm:col-span-3`} />
            <input form="edit-outlet" type="url" name={`feed-${id}`} aria-label={`Address of the news feed for ${category}`} required defaultValue={feed} className={`${field} mt-0!`} />
            <ActionForm action={switchPortals} stay>
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="active" value={String(!active)} />
              <ActionSwitch on={active} aria-label={`${category}: ${feed}`} />
            </ActionForm>
            <ActionForm action={removePortals} stay>
              <input type="hidden" name="id" value={id} />
              <ActionButton look="danger" aria-label={`Delete ${category}: ${feed}`} question={`Delete ${category} of ${name} and its headlines? This cannot be undone.`}>
                Delete
              </ActionButton>
            </ActionForm>
            {active && <Problem error={error} />}
          </li>
        );
      })}
    </ul>
    <ActionForm id="edit-outlet" action={saveOutlet}>
      <input type="hidden" name="was" value={name} />
      <Ids feeds={feeds} />
      <FormButtons>Save changes</FormButtons>
    </ActionForm>
  </EditDialog>
);

type Categories = Awaited<ReturnType<typeof getCategories>>;

/** `form` is the id of the form that the fields belong to, when they are outside of it. */
const NameFields = ({ form, name, locale }: { form?: string; name: string; locale: Locale }) => (
  <div className="grid gap-4 sm:grid-cols-2">
    <label className={fieldLabel}>
      Name shown to readers
      <input form={form} name="name" required maxLength={80} defaultValue={name} className={field} />
    </label>
    <label className={fieldLabel}>
      Language
      <select form={form} name="locale" defaultValue={locale} className={field}>
        {locales.map((locale) => (
          <option key={locale} value={locale}>
            {dictionary[locale].language}
          </option>
        ))}
      </select>
    </label>
  </div>
);

const SectionSelect = ({ categories, ...props }: React.ComponentProps<"select"> & { categories: Categories }) => (
  <select {...props}>
    {categories.map(({ slug, name }) => (
      <option key={slug} value={slug}>
        {name}
      </option>
    ))}
  </select>
);

/** The feed found for an address, with sample headlines, ready to be saved. */
const Found = async ({ address, categories }: { address: string; categories: Categories }) => {
  const found = await findFeed(address).catch((error: Error) => error);
  if (found instanceof Error)
    return (
      <p role="alert" className="mt-4 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
        {found.message}
      </p>
    );

  const { feed, name, stories } = found;
  const locale = /[ঀ-৿]/.test(stories[0].title) ? "bn" : "en";

  return (
    <ActionForm action={addPortal} className="mt-6 border-t border-amber-200 pt-5 text-sm">
      <p>
        Found {stories.length} recent headlines at <span className="break-all">{feed}</span>
      </p>
      <ul className="mt-3 mb-5 list-disc pl-5">
        {stories.slice(0, 5).map((story) => (
          <li key={story.url} lang={locale}>
            {story.title} ({time(story.publishedAt)})
          </li>
        ))}
      </ul>
      <input type="hidden" name="feed" value={feed} />
      <NameFields name={name.slice(0, 80)} locale={locale} />
      <label className={`mt-4 ${fieldLabel}`}>
        Category
        <SectionSelect name="section" categories={categories} className={field} />
      </label>
      <label className="mt-4 flex items-start gap-2">
        <input type="checkbox" name="terms" required className="mt-px tick-box" />
        I checked that this outlet&apos;s terms of use allow showing its headlines with a link.
      </label>
      <FormButtons>Save portal</FormButtons>
    </ActionForm>
  );
};
