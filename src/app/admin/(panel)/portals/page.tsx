import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { ActionButton, ActionForm, ActionSwitch } from "@/components/shared/ActionForm";
import { Badge, Card, field, fieldLabel, Table, time } from "@/components/shared/AdminUi";
import { EditDialog } from "@/components/shared/AdminDialog";
import { dictionary, locales, type Locale } from "@/data/dictionary";
import { requireAdmin } from "@/lib/admins";
import { getCategories } from "@/lib/content";
import { db, type Portal } from "@/lib/db";
import { findFeed } from "@/lib/feeds";
import { can } from "@/lib/permissions";
import { fetchNow, removePortal, savePortal, switchPortals, switchText } from "./actions";

export const metadata: Metadata = { title: "News portals" };
// Moves inside this page keep the old view until the new one is ready. For moves from other pages there is loading.tsx.
export const instant = false;

export default async function PortalsPage({ searchParams }: PageProps<"/admin/portals">) {
  const [{ role }, { address, edit }] = await Promise.all([requireAdmin(), searchParams]);
  const [{ data: portals }, categories] = await Promise.all([
    db().from("portals").select().order("locale").order("name").order("section").overrideTypes<Portal[], { merge: false }>().throwOnError(),
    getCategories("en"),
  ]);

  const isEditor = can(role, "portals");
  const nameOf = (section: string) => categories.find(({ slug }) => slug === section)?.name;
  const isAnyOff = portals.some(({ active }) => !active);
  const edited = portals.find(({ id }) => String(id) === edit);

  return (
    <>
      {isEditor && edited && (
        <EditDialog key={edited.id} title={`Edit ${edited.name}`} back="/admin/portals">
          <ActionForm action={savePortal}>
            <input type="hidden" name="id" value={edited.id} />
            <label className={`mb-4 ${fieldLabel}`}>
              Address of the news feed
              <input type="url" name="feed" required defaultValue={edited.feed} className={field} />
            </label>
            <PortalFields portal={edited} categories={categories} />
            <div className="mt-5 flex items-center gap-4">
              <ActionButton look="primary">Save changes</ActionButton>
              <button type="button" data-close className="cursor-pointer text-sm underline underline-offset-4">
                Cancel
              </button>
            </div>
          </ActionForm>
        </EditDialog>
      )}

      {isEditor && (
        <Card title="Add a portal" text="Give the address of the portal or of its news feed. The feed is found and checked first.">
          <Form action="/admin/portals" className="flex max-w-2xl flex-wrap items-end gap-3">
            <label className={`grow ${fieldLabel}`}>
              Address
              <input name="address" required defaultValue={address} placeholder="www.example.com" className={field} />
            </label>
            <ActionButton look="primary" className="py-2!">
              Find news feed
            </ActionButton>
          </Form>
          {typeof address === "string" && (
            <Suspense key={address} fallback={<p className="mt-4 text-sm">Looking for a news feed. This can take a minute…</p>}>
              <Found address={address} categories={categories} />
            </Suspense>
          )}
        </Card>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <p className="max-w-2xl text-sm text-muted">
          {portals.filter(({ active }) => active).length} of {portals.length} portals are on. They are read every 15 minutes. Turning one off stops its new headlines. Deleting it also deletes its headlines. Readers see a
          summary with a link to the original. Turn on “Whole text” only for an outlet that gave us its permission; its texts then arrive with the next fetch.
        </p>
        {isEditor && (
          <div className="flex flex-wrap items-start gap-2">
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
              <ActionButton look="primary">Fetch now</ActionButton>
            </ActionForm>
          </div>
        )}
      </div>

      <Table head={["Portal", "Category", "Last check", "Whole text", ""]}>
        {portals.map((portal) => (
          <tr key={portal.id} className="hover:bg-black/2">
            <td>
              <span lang={portal.locale} className="font-medium">
                {portal.name}
              </span>
              <span className="block max-w-64 truncate text-xs text-muted" title={portal.feed}>
                {portal.feed}
              </span>
            </td>
            <td>
              {nameOf(portal.section)}
              <span className="block text-muted">{dictionary[portal.locale].language}</span>
            </td>
            <td>
              <span className="mb-1 block whitespace-nowrap">{portal.checked_at ? time(portal.checked_at) : "Never"}</span>
              <Badge tone={!portal.active ? "off" : portal.error ? "bad" : "good"}>{!portal.active ? "Off" : portal.error ? "Problem" : "On"}</Badge>
              {portal.error && <span className="mt-1 block max-w-56 text-xs text-red-900">{portal.error}</span>}
            </td>
            <td>
              {!portal.has_text && !portal.full_text ? (
                <span className="whitespace-nowrap text-muted">Not in its feed</span>
              ) : isEditor ? (
                <ActionForm action={switchText}>
                  <input type="hidden" name="id" value={portal.id} />
                  <input type="hidden" name="on" value={String(!portal.full_text)} />
                  <ActionSwitch
                    on={portal.full_text}
                    aria-label={`Whole text of ${portal.name}`}
                    question={portal.full_text ? undefined : `Did ${portal.name} give us permission to show its whole texts? Without it, this breaks its copyright.`}
                  />
                </ActionForm>
              ) : portal.full_text ? (
                "Allowed"
              ) : (
                "Summary only"
              )}
            </td>
            <td>
              {isEditor && (
                // "contents" puts the answer of a form under all three controls, not in the width of one.
                <span className="flex w-50 flex-wrap justify-end gap-2">
                  <ActionForm action={switchPortals} className="contents">
                    <input type="hidden" name="id" value={portal.id} />
                    <input type="hidden" name="active" value={String(!portal.active)} />
                    <ActionSwitch on={portal.active} aria-label={portal.name} />
                  </ActionForm>
                  <Link href={`/admin/portals?edit=${portal.id}`} scroll={false} aria-label={`Edit ${portal.name}`} className="border border-black/20 bg-white px-3 py-1.5 hover:bg-black/5">
                    Edit
                  </Link>
                  <ActionForm action={removePortal} className="contents">
                    <input type="hidden" name="id" value={portal.id} />
                    <ActionButton look="danger" aria-label={`Delete ${portal.name}`} question={`Delete ${portal.name} (${nameOf(portal.section)}) and all its headlines? This cannot be undone.`}>
                      Delete
                    </ActionButton>
                  </ActionForm>
                </span>
              )}
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}

type Categories = Awaited<ReturnType<typeof getCategories>>;

const PortalFields = ({ portal, categories }: { portal: { name: string; locale: Locale; section: string }; categories: Categories }) => (
  <div className="grid gap-4 sm:grid-cols-3">
    <label className={fieldLabel}>
      Name shown to readers
      <input name="name" required maxLength={80} defaultValue={portal.name} className={field} />
    </label>
    <label className={fieldLabel}>
      Language
      <select name="locale" defaultValue={portal.locale} className={field}>
        {locales.map((locale) => (
          <option key={locale} value={locale}>
            {dictionary[locale].language}
          </option>
        ))}
      </select>
    </label>
    <label className={fieldLabel}>
      Category
      <select name="section" defaultValue={portal.section} className={field}>
        {categories.map(({ slug, name }) => (
          <option key={slug} value={slug}>
            {name}
          </option>
        ))}
      </select>
    </label>
  </div>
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
    <ActionForm action={savePortal} className="mt-6 border-t border-black/10 pt-5 text-sm">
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
      <PortalFields portal={{ name: name.slice(0, 80), locale, section: categories[0].slug }} categories={categories} />
      <label className="mt-4 mb-5 flex items-start gap-2">
        <input type="checkbox" name="terms" required className="mt-px tick-box" />
        I checked that this outlet&apos;s terms of use allow showing its headlines with a link.
      </label>
      <ActionButton look="primary">Save portal</ActionButton>
    </ActionForm>
  );
};
