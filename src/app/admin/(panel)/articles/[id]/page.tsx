import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton, ActionForm } from "@/components/shared/ActionForm";
import { Badge, Card, Empty, field, fieldLabel, statuses, time } from "@/components/shared/AdminUi";
import { dictionary, locales } from "@/data/dictionary";
import { requireAdmin } from "@/lib/admins";
import { getCategories, photoUrl, type Texts } from "@/lib/content";
import { db, type Status } from "@/lib/db";
import { can } from "@/lib/permissions";
import { deleteArticle, saveArticle } from "../actions";
import { PhotoField } from "../PhotoField";

export const metadata: Metadata = { title: "Edit article" };
// Moves inside this page keep the old view until the new one is ready. For moves from other pages there is loading.tsx.
export const instant = false;

type Row = Texts & {
  id: number;
  slug: string;
  status: Status;
  section: string;
  author_id: number;
  image: string;
  published_at: string | null;
  updated_at: string;
};

const columns = "id, slug, status, section, author_id, image, published_at, updated_at, title_en, title_bn, excerpt_en, excerpt_bn, alt_en, alt_bn, body_en, body_bn";

export default async function ArticleEditorPage({ params }: PageProps<"/admin/articles/[id]">) {
  const [{ role }, { id }] = await Promise.all([requireAdmin(), params]);
  const isNew = id === "new";
  if (!isNew && !Number(id)) notFound();

  const [{ data: article }, { data: authors }, categories] = await Promise.all([
    db().from("articles").select(columns).eq("id", Number(id) || 0).maybeSingle().overrideTypes<Row, { merge: false }>().throwOnError(),
    db().from("authors").select("id, name_en").order("name_en").throwOnError(),
    getCategories("en"),
  ]);
  if (!isNew && !article) notFound();
  if (!authors.length)
    return (
      <Empty>
        An article needs an author.{" "}
        <Link href="/admin/authors" className="underline underline-offset-4">
          Add an author first
        </Link>
        .
      </Empty>
    );

  const isEditor = can(role, "articles");
  const status = article?.status ?? "draft";

  return (
    // The key gives a new article an empty form when moving here from another one.
    <div key={id} className="space-y-4">
      <p className="flex flex-wrap items-center gap-3 text-sm text-muted">
        <Link href={`/admin/articles?status=${status}`} className="underline underline-offset-4">
          ← All articles
        </Link>
        <Badge tone={statuses[status].tone}>{isNew ? "New" : statuses[status].name}</Badge>
        {article && <span>Last change: {time(article.updated_at)}</span>}
        {status === "published" && article && (
          <a href={`/articles/${article.slug}`} target="_blank" className="underline underline-offset-4">
            View on the site ↗
          </a>
        )}
      </p>

      <ActionForm action={saveArticle}>
        {article && (
          <>
            <input type="hidden" name="id" value={article.id} />
            <input type="hidden" name="updated_at" value={article.updated_at} />
          </>
        )}
        <fieldset disabled={!isEditor} className="grid items-start gap-6 xl:grid-cols-[1fr_20rem]">
          <div className="grid gap-6">
            {locales.map((locale) => (
              <Card key={locale} title={dictionary[locale].language} text="Leave all four fields empty if the article is not written in this language.">
                <div className="space-y-4" lang={locale}>
                  <label className={fieldLabel}>
                    <span lang="en">Headline</span>
                    <input name={`title_${locale}`} maxLength={200} defaultValue={article?.[`title_${locale}`]} className={`${field} text-lg! font-semibold!`} />
                  </label>
                  <label className={fieldLabel}>
                    <span lang="en">Summary, shown in lists and under the headline</span>
                    <textarea name={`excerpt_${locale}`} rows={3} maxLength={600} defaultValue={article?.[`excerpt_${locale}`]} className={field} />
                  </label>
                  <label className={fieldLabel}>
                    <span lang="en">Text. An empty line starts a new paragraph.</span>
                    <textarea name={`body_${locale}`} rows={14} defaultValue={article?.[`body_${locale}`]} className={`${field} text-base! leading-relaxed`} />
                  </label>
                  <label className={fieldLabel}>
                    <span lang="en">Photo description, read aloud to people who cannot see the photo</span>
                    <input name={`alt_${locale}`} maxLength={300} defaultValue={article?.[`alt_${locale}`]} className={field} />
                  </label>
                </div>
              </Card>
            ))}
          </div>

          <div className="space-y-6 xl:sticky xl:top-22">
            <Card title="Details">
              <div className="space-y-4">
                <PhotoField current={article?.image ? photoUrl(article.image) : undefined} disabled={!isEditor} />
                <label className={fieldLabel}>
                  Category
                  <select name="section" defaultValue={article?.section} className={field}>
                    {categories.map(({ slug, name }) => (
                      <option key={slug} value={slug}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={fieldLabel}>
                  Author
                  <select name="author" defaultValue={article?.author_id} className={field}>
                    {authors.map(({ id, name_en }) => (
                      <option key={id} value={id}>
                        {name_en}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </Card>
            {isEditor && (
              // The first button also answers the Enter key, so it is the one that keeps the status.
              <div className="flex flex-wrap gap-2">
                <ActionButton look={status === "published" ? "primary" : "plain"} name="status" value={status} className="px-4! py-2!">
                  {status === "draft" ? "Save draft" : "Save changes"}
                </ActionButton>
                {status !== "published" && (
                  <ActionButton look="primary" name="status" value="published" className="px-4! py-2!">
                    Publish
                  </ActionButton>
                )}
                {status !== "draft" && (
                  <ActionButton name="status" value="draft" className="px-4! py-2!">
                    Move to drafts
                  </ActionButton>
                )}
                {status !== "archived" && !isNew && (
                  <ActionButton name="status" value="archived" className="px-4! py-2!">
                    Archive
                  </ActionButton>
                )}
              </div>
            )}
          </div>
        </fieldset>
      </ActionForm>

      {article && isEditor && (
        <ActionForm action={deleteArticle}>
          <input type="hidden" name="id" value={article.id} />
          <ActionButton look="danger" question="Delete this article and its photo? This cannot be undone.">
            Delete article
          </ActionButton>
        </ActionForm>
      )}
    </div>
  );
}
