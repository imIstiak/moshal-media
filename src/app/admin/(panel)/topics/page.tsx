import type { Metadata } from "next";
import Link from "next/link";
import { ActionButton, ActionForm, ActionSwitch } from "@/components/shared/ActionForm";
import { Badge, Empty, field, fieldLabel, Table } from "@/components/shared/AdminUi";
import { AddDialog, EditDialog } from "@/components/shared/AdminDialog";
import { dictionary, locales } from "@/data/dictionary";
import { requireAdmin } from "@/lib/admins";
import { getCategories, getHome } from "@/lib/content";
import { db, type Topic } from "@/lib/db";
import { can } from "@/lib/permissions";
import { inOrder } from "@/lib/topics";
import { changeTopic, saveTopic, switchAutomatic, switchSubject } from "./actions";

export const metadata: Metadata = { title: "Hot topics" };
// Moves inside this page keep the old view until the new one is ready. For moves from other pages there is loading.tsx.
export const instant = false;

const scopes = ["bangladesh", "world"] as const;
const lists = dictionary.en.hotTopics.lists;

const countToday = async (section: string) => {
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  return (await db().from("stories").select("id", { count: "exact", head: true }).match({ status: "published", section }).gt("shown_at", dayAgo).throwOnError()).count ?? 0;
};

/** The categories, except the two that have a list of their own. */
const readSubjects = async () => {
  const [en, bn] = await Promise.all([getCategories("en"), getCategories("bn")]);
  return Promise.all(
    en
      .map((category, i) => ({ ...category, name_bn: bn[i].name }))
      .filter(({ slug }) => !scopes.some((scope) => scope === slug))
      .map(async (category) => ({ ...category, today: await countToday(category.slug) })),
  );
};

export default async function TopicsPage({ searchParams }: PageProps<"/admin/topics">) {
  const [{ role }, { edit }] = await Promise.all([requireAdmin(), searchParams]);
  const [{ data: topics }, { data: settings }, homes, subjects] = await Promise.all([
    db().from("topics").select().overrideTypes<Topic[], { merge: false }>().throwOnError(),
    db().from("settings").select("auto_bangladesh, auto_world").single().throwOnError(),
    Promise.all(locales.map(getHome)),
    readSubjects(),
  ]);
  const isEditor = can(role, "home");
  const edited = topics.find(({ id }) => String(id) === edit);
  const onHome = new Set(homes.flatMap(({ hot }) => [...hot.bangladesh, ...hot.world].map(({ id }) => id)));

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <p className="max-w-2xl text-sm text-muted">
          News on these topics comes first on the home page: in the Hot topics block, and in the free places of the other blocks. Pinned news always stays before it. You can change this per block under{" "}
          <Link href="/admin/home" className="underline underline-offset-4">
            Home page
          </Link>
          .
        </p>
        {isEditor && (
          <AddDialog title="Add a topic">
            <ActionForm action={saveTopic} clear>
              <TopicFields />
              <ActionButton look="primary" className="mt-5">
                Add topic
              </ActionButton>
            </ActionForm>
          </AddDialog>
        )}
      </div>
      {isEditor && edited && (
        <EditDialog key={edited.id} title={`Edit ${edited.name_en || edited.name_bn}`} back="/admin/topics">
          <ActionForm action={saveTopic}>
            <input type="hidden" name="id" value={edited.id} />
            <TopicFields topic={edited} />
            <div className="mt-5 flex items-center gap-4">
              <ActionButton look="primary">Save changes</ActionButton>
              <button type="button" data-close className="cursor-pointer text-sm underline underline-offset-4">
                Cancel
              </button>
            </div>
          </ActionForm>
        </EditDialog>
      )}

      {scopes.map((scope) => {
        const isAuto = settings[`auto_${scope}`];
        const list = inOrder(topics.filter((topic) => topic.scope === scope)).sort((a, b) => Number(a.hidden) - Number(b.hidden));
        return (
          <section key={scope}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{lists[scope]}</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted">
                  {isAuto
                    ? "Every 15 minutes, names that several news outlets use at once are added, and those that cooled down leave. Topics that you add or change stay until you remove them."
                    : "Only the topics that you add yourself are used."}
                </p>
              </div>
              {isEditor ? (
                <ActionForm action={switchAutomatic}>
                  <input type="hidden" name="scope" value={scope} />
                  <input type="hidden" name="on" value={String(!isAuto)} />
                  <ActionSwitch on={isAuto} aria-label={`Find topics automatically: ${lists[scope]}`}>
                    Find topics automatically
                  </ActionSwitch>
                </ActionForm>
              ) : (
                <Badge tone={isAuto ? "good" : "off"}>{isAuto ? "Automatic" : "By hand"}</Badge>
              )}
            </div>
            <div className="mt-3">
              {list.length === 0 ? (
                <Empty>No topics yet.{isAuto && " They appear when several outlets write about the same name."}</Empty>
              ) : (
                <ActionForm action={changeTopic}>
                  <Table head={["Topic", "Keywords", "In the last day", "Chosen", "Home page", ""]}>
                    {list.map((topic) => {
                      const { id, name_en, name_bn, words_en, words_bn, found_as, hidden, top_at, outlets, stories } = topic;
                      const name = name_en || name_bn || [...words_en, ...words_bn][0];
                      return (
                        <tr key={id} className={`hover:bg-black/2 ${hidden ? "text-muted" : ""}`}>
                          <td className="min-w-36 font-medium">
                            {name_en || (!name_bn && name)}
                            {name_bn && (
                              <span lang="bn" className="block">
                                {name_bn}
                              </span>
                            )}
                          </td>
                          <td className="min-w-40 text-muted">
                            {words_en.join(", ")}
                            <span lang="bn" className="block">
                              {words_bn.join(", ")}
                            </span>
                          </td>
                          <td className="whitespace-nowrap">
                            {stories} {stories === 1 ? "headline" : "headlines"}
                            <span className="block text-muted">
                              {outlets} {outlets === 1 ? "outlet" : "outlets"}
                            </span>
                          </td>
                          <td>
                            <Badge tone={found_as ? "good" : "wait"}>{found_as ? "Automatic" : "By hand"}</Badge>
                          </td>
                          <td>{hidden ? <Badge tone="off">Hidden</Badge> : onHome.has(id) ? <Badge tone="good">{top_at ? "On top" : "Shown"}</Badge> : <span className="text-muted">{stories ? "Further down" : "No news yet"}</span>}</td>
                          <td>
                            {isEditor && (
                              <span className="ml-auto flex w-72 flex-wrap justify-end gap-2">
                                {!hidden && (
                                  <ActionButton name="do" value={`${top_at ? "untop" : "top"}:${id}`} aria-label={`${top_at ? "Take off top" : "Put on top"}: ${name}`}>
                                    {top_at ? "Take off top" : "Put on top"}
                                  </ActionButton>
                                )}
                                <ActionButton name="do" value={`${hidden ? "show" : "hide"}:${id}`} aria-label={`${hidden ? "Show" : "Hide"}: ${name}`}>
                                  {hidden ? "Show" : "Hide"}
                                </ActionButton>
                                <Link href={`/admin/topics?edit=${id}`} scroll={false} aria-label={`Edit ${name}`} className="border border-black/20 bg-white px-3 py-1.5 transition-colors hover:bg-black/5">
                                  Edit
                                </Link>
                                {/* Deleting an automatic one would be pointless: the next search brings it back. Hiding keeps it away. */}
                                {!found_as && (
                                  <ActionButton look="danger" name="do" value={`delete:${id}`} aria-label={`Delete ${name}`} question={`Delete ${name}? The automatic search may find it again. To keep it away, hide it instead.`}>
                                    Delete
                                  </ActionButton>
                                )}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </Table>
                </ActionForm>
              )}
            </div>
          </section>
        );
      })}

      <section>
        <h2 className="text-lg font-semibold">{lists.subjects}</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          These stand below the two lists, each with its newest headlines, from different outlets where possible. Names in their news are left out of the automatic search above. To add a subject, make a{" "}
          <Link href="/admin/categories" className="underline underline-offset-4">
            category
          </Link>{" "}
          and give it a feed under{" "}
          <Link href="/admin/portals" className="underline underline-offset-4">
            News portals
          </Link>
          .
        </p>
        <div className="mt-3">
          <Table head={["Topic", "In the last day", "Readers see it in", "On the home page"]}>
            {subjects.map(({ slug, name, name_bn, onHome, today }) => (
              <tr key={slug} className="hover:bg-black/2">
                <td className="min-w-36 font-medium">
                  {name}
                  <span lang="bn" className="block">
                    {name_bn}
                  </span>
                </td>
                <td className="whitespace-nowrap">
                  {today} {today === 1 ? "headline" : "headlines"}
                </td>
                <td className="text-muted">
                  {locales
                    .filter((_, i) => homes[i].hot.subjects.some((shown) => shown.slug === slug))
                    .map((locale) => dictionary[locale].language)
                    .join(", ") || (onHome ? "No news yet" : "–")}
                </td>
                <td>
                  {isEditor ? (
                    <ActionForm action={switchSubject}>
                      <input type="hidden" name="slug" value={slug} />
                      <input type="hidden" name="on" value={String(!onHome)} />
                      <ActionSwitch on={onHome} aria-label={`${name} on the home page`} />
                    </ActionForm>
                  ) : (
                    <Badge tone={onHome ? "good" : "off"}>{onHome ? "Shown" : "Hidden"}</Badge>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        </div>
      </section>
    </>
  );
}

const TopicFields = ({ topic }: { topic?: Topic }) => (
  <div className="grid gap-4 sm:grid-cols-2">
    <p className="text-sm text-muted sm:col-span-2">A headline belongs to the topic when it contains one of the keywords. Word endings are found too: “Iran” also finds “Iranian”. Without keywords, the name is used.</p>
    <label className={`sm:col-span-2 ${fieldLabel}`}>
      List
      <select name="scope" defaultValue={topic?.scope} className={`${field} sm:w-1/2!`}>
        {scopes.map((scope) => (
          <option key={scope} value={scope}>
            {lists[scope]}
          </option>
        ))}
      </select>
    </label>
    {locales.map((locale) => (
      <label key={locale} className={fieldLabel}>
        Name, {dictionary[locale].language}
        <input name={`name_${locale}`} lang={locale} maxLength={60} defaultValue={topic?.[`name_${locale}`]} className={field} />
      </label>
    ))}
    {locales.map((locale) => (
      <label key={locale} className={fieldLabel}>
        Keywords, {dictionary[locale].language}
        <input name={`words_${locale}`} lang={locale} maxLength={600} defaultValue={topic?.[`words_${locale}`].join(", ")} placeholder="Separated by commas" className={field} />
      </label>
    ))}
  </div>
);
