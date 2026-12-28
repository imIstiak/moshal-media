import type { Metadata } from "next";
import Link from "next/link";
import { ActionButton, ActionForm, FormButtons } from "@/components/shared/ActionForm";
import { DialogButton } from "@/components/shared/AdminDialog";
import { Badge, Card, field, fieldLabel, statuses, Table } from "@/components/shared/AdminUi";
import { dictionary, hasLocale, locales } from "@/data/dictionary";
import { homeBlocks, type BlockKey, type HomeBlock } from "@/data/home";
import { requireAdmin } from "@/lib/admins";
import { getArticles, getCategories, getHome, getStories } from "@/lib/content";
import { db, type Status } from "@/lib/db";
import { can } from "@/lib/permissions";
import { changePins, makeAutomatic, pinArticle, saveBlock } from "./actions";

export const metadata: Metadata = { title: "Home page" };
// Moves inside this page keep the old view until the new one is ready. For moves from other pages there is loading.tsx.
export const instant = false;

type Pinned = {
  id: number;
  block: BlockKey;
  article: { slug: string; title_en: string; title_bn: string; status: Status } | null;
  story: { id: number; title: string; status: Status; portal: { locale: string } } | null;
};

export default async function HomeAdminPage({ searchParams }: PageProps<"/admin/home">) {
  const [{ role }, { language }] = await Promise.all([requireAdmin(), searchParams]);
  const locale = typeof language === "string" && hasLocale(language) ? language : "en";
  const [{ data: blocks }, { data: pinned }, home, articles, categories] = await Promise.all([
    db().from("home_blocks").select().overrideTypes<HomeBlock[], { merge: false }>().throwOnError(),
    db()
      .from("home_pins")
      .select("id, block, article:articles(slug, title_en, title_bn, status), story:stories(id, title, status, portal:portals(locale))")
      .order("position")
      .order("id")
      .overrideTypes<Pinned[], { merge: false }>()
      .throwOnError(),
    getHome(locale),
    getArticles(locale),
    getCategories("en"),
  ]);

  const isEditor = can(role, "home");
  const stories = home.headlines ? await getStories(locale, home.headlines) : [];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav aria-label="Language of the list" className="flex w-fit gap-1 border border-black/10 bg-white p-1 text-sm">
          {locales.map((other) => (
            <Link key={other} href={`/admin/home?language=${other}`} aria-current={other === locale ? "page" : undefined} className="px-3 py-1.5 hover:bg-black/5 aria-[current=page]:bg-brand aria-[current=page]:font-medium">
              {dictionary[other].language} home page
            </Link>
          ))}
        </nav>
        {isEditor && (
          <ActionForm action={makeAutomatic}>
            <ActionButton question="Unpin everything and let every block fill itself?">Make everything automatic</ActionButton>
          </ActionForm>
        )}
      </div>

      <datalist id={`articles-${locale}`}>
        {articles.map(({ slug, title }) => (
          <option key={slug} value={title} />
        ))}
      </datalist>

      {(Object.keys(homeBlocks) as BlockKey[]).map((key) => {
        const block = blocks.find((other) => other.key === key);
        if (!block) return null;
        const { name, max, hasTitle } = homeBlocks[key];
        if (key === "topics")
          return (
            <Card
              key={key}
              title={name}
              side={
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <Badge tone={block.shown ? "good" : "off"}>{block.shown ? "Shown" : "Hidden"}</Badge>
                  {isEditor && (
                    <DialogButton title={`Edit ${name}`} name="Edit" look="plain">
                      <ActionForm action={saveBlock}>
                        <input type="hidden" name="block" value={key} />
                        <div className="space-y-4 text-sm">
                          <label className="flex items-center gap-2">
                            <input type="checkbox" name="shown" defaultChecked={block.shown} className="tick-box" />
                            Show this block
                          </label>
                          <label className={fieldLabel}>
                            Topics for Bangladesh and for the world
                            <input type="number" name="count" required min={1} max={max} defaultValue={block.count} className={field} />
                          </label>
                        </div>
                        <FormButtons>Save block</FormButtons>
                      </ActionForm>
                    </DialogButton>
                  )}
                </div>
              }
            >
              <div className="space-y-4">
                <Table head={Object.values(dictionary.en.hotTopics.lists)}>
                  <tr>
                    {(["bangladesh", "world", "subjects"] as const).map((scope) => (
                      <td key={scope} lang={locale} className="w-1/3 font-medium">
                        {home.hot[scope].map(({ name }) => name).join(", ") || "None"}
                      </td>
                    ))}
                  </tr>
                </Table>
                <p className="text-sm">
                  <Link href="/admin/topics" className="underline underline-offset-4">
                    Choose the topics
                  </Link>
                </p>
              </div>
            </Card>
          );
        const blockPins = pinned.filter((pin) => pin.block === key);
        const items =
          key === "headlines"
            ? stories.map(({ id, title }) => ({ key: String(id), title, pin: blockPins.find(({ story }) => story?.id === id) }))
            : home.show(key).items.map(({ id, title }) => ({
                key: String(id),
                title,
                pin: blockPins.find(({ article, story }) => (article?.slug ?? story?.id) === id),
              }));
        const unseen = blockPins.filter((pin) => !items.some((item) => item.pin === pin));
        const seenPins = items.flatMap(({ pin }) => pin ?? []);
        const state = !block.shown
          ? ({ name: "Hidden", tone: "off" } as const)
          : !block.auto || seenPins.length >= block.count
            ? ({ name: "By hand", tone: "wait" } as const)
            : ({ name: seenPins.length ? "Pinned and automatic" : "Automatic", tone: "good" } as const);

        return (
          <Card
            key={key}
            title={name}
            text={`${block.count} news from ${categories.find(({ slug }) => slug === block.section)?.name ?? "all categories"}`}
            side={
              <div className="flex flex-wrap items-center justify-end gap-2">
                <Badge tone={state.tone}>{state.name}</Badge>
                {isEditor && key !== "headlines" && (
                  <DialogButton title={`Pin an article: ${name}`} name="Pin an article" look="plain">
                    <ActionForm action={pinArticle}>
                      <input type="hidden" name="block" value={key} />
                      <label className={fieldLabel}>
                        Title
                        <input name={`title_${locale}`} list={`articles-${locale}`} lang={locale} required placeholder="Type a part of its title" className={field} />
                      </label>
                      <FormButtons>Pin</FormButtons>
                    </ActionForm>
                  </DialogButton>
                )}
                {isEditor && (
                  <DialogButton title={`Edit ${name}`} name="Edit" look="plain">
                    <ActionForm action={saveBlock}>
                      <input type="hidden" name="block" value={key} />
                      <div className="space-y-4 text-sm">
                        <label className="flex items-center gap-2">
                          <input type="checkbox" name="shown" defaultChecked={block.shown} className="tick-box" />
                          Show this block
                        </label>
                        <label className="flex items-start gap-2">
                          <input type="checkbox" name="auto" defaultChecked={block.auto} className="mt-px tick-box" />
                          Fill free places automatically with the newest news
                        </label>
                        <label className="flex items-start gap-2">
                          <input type="checkbox" name="hot_first" defaultChecked={block.hot_first} className="mt-px tick-box" />
                          Take news on hot topics first
                        </label>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <label className={fieldLabel}>
                            Number of news
                            <input type="number" name="count" required min={1} max={max} defaultValue={block.count} className={field} />
                          </label>
                          <label className={fieldLabel}>
                            Automatic news from
                            <select name="section" defaultValue={block.section ?? ""} className={field}>
                              <option value="">All categories</option>
                              {categories.map(({ slug, name }) => (
                                <option key={slug} value={slug}>
                                  {name}
                                </option>
                              ))}
                            </select>
                          </label>
                          {hasTitle &&
                            locales.map((locale) => (
                              <label key={locale} className={fieldLabel}>
                                Title, {dictionary[locale].language}
                                <input name={`title_${locale}`} lang={locale} maxLength={80} defaultValue={block[`title_${locale}`]} placeholder="Name of the category" className={field} />
                              </label>
                            ))}
                        </div>
                      </div>
                      <FormButtons>Save block</FormButtons>
                    </ActionForm>
                  </DialogButton>
                )}
              </div>
            }
          >
            <div className="space-y-4">
              {items.length > 0 ? (
                <ActionForm action={changePins}>
                  <input type="hidden" name="block" value={key} />
                  <Table head={["Place", "News", "Chosen", ""]}>
                    {items.map(({ key, title, pin }, i) => {
                      const place = pin ? seenPins.indexOf(pin) : -1;
                      return (
                        <tr key={key} className="hover:bg-black/2">
                          <td>{i + 1}</td>
                          <td lang={locale} className="min-w-48 font-medium">
                            {title}
                          </td>
                          <td>
                            <Badge tone={pin ? "wait" : "off"}>{pin ? "Pinned" : "Automatic"}</Badge>
                          </td>
                          <td className="py-1.5!">
                            {isEditor && pin && (
                              <span className="flex justify-end gap-1.5">
                                <ActionButton name="do" value={`swap:${pin.id}:${seenPins[place - 1]?.id}`} disabled={place === 0} aria-label={`Move up: ${title}`}>
                                  ↑
                                </ActionButton>
                                <ActionButton name="do" value={`swap:${pin.id}:${seenPins[place + 1]?.id}`} disabled={place === seenPins.length - 1} aria-label={`Move down: ${title}`}>
                                  ↓
                                </ActionButton>
                                <ActionButton name="do" value={`unpin:${pin.id}`} aria-label={`Unpin: ${title}`}>
                                  Unpin
                                </ActionButton>
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </Table>
                </ActionForm>
              ) : (
                <p className="text-sm text-muted">Nothing to show in {dictionary[locale].language}.</p>
              )}

              {unseen.length > 0 && (
                <ActionForm action={changePins}>
                  <Table head={[`Pinned, but not shown on the ${dictionary[locale].language} page`, ""]}>
                    {unseen.map(({ id, article, story }) => {
                      const title = article ? article.title_en || article.title_bn : story?.title;
                      const status = (article ?? story)?.status;
                      return (
                        <tr key={id} className="hover:bg-black/2">
                          <td>
                            {title} {status && status !== "published" && <Badge tone="off">{statuses[status]?.name ?? "Deleted"}</Badge>}
                          </td>
                          <td className="py-1.5! text-right">
                            {isEditor && (
                              <ActionButton name="do" value={`unpin:${id}`} aria-label={`Unpin: ${title}`}>
                                Unpin
                              </ActionButton>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </Table>
                </ActionForm>
              )}

              {isEditor && key === "headlines" && (
                <p className="text-sm">
                  <Link href="/admin/news/published" className="underline underline-offset-4">
                    Choose headlines to pin
                  </Link>
                </p>
              )}
            </div>
          </Card>
        );
      })}
    </>
  );
}
