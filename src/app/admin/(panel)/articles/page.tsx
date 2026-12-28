import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Badge, buttonLooks, buttonShape, Empty, statuses, Table, time } from "@/components/shared/AdminUi";
import { dictionary, locales } from "@/data/dictionary";
import { requireAdmin } from "@/lib/admins";
import { getCategories, photoUrl } from "@/lib/content";
import { db, type Status } from "@/lib/db";
import { can } from "@/lib/permissions";
import { ArticleEditor } from "./ArticleEditor";

export const metadata: Metadata = { title: "Articles" };
// Moves inside this page keep the old view until the new one is ready. For moves from other pages there is loading.tsx.
export const instant = false;

export default async function ArticlesPage({ searchParams }: PageProps<"/admin/articles">) {
  const [{ role }, search] = await Promise.all([requireAdmin(), searchParams]);
  const status: Status = search.status === "draft" || search.status === "archived" ? search.status : "published";
  const [{ data: articles }, categories] = await Promise.all([
    // shortcut: the newest 200 of each kind, add pages once there are more.
    db()
      .from("articles")
      .select("id, slug, image, title_en, title_bn, ready_en, ready_bn, section, updated_at, published_at, author:authors!inner(name_en)")
      .eq("status", status)
      .order("published_at", { ascending: false, nullsFirst: true })
      .order("updated_at", { ascending: false })
      .limit(200)
      .overrideTypes<{ author: { name_en: string } }[]>()
      .throwOnError(),
    getCategories("en"),
  ]);

  const isEditor = can(role, "articles");
  const path = `/admin/articles?status=${status}`;

  return (
    <>
      {typeof search.edit === "string" && <ArticleEditor key={search.edit} id={search.edit} back={path} isEditor={isEditor} />}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav aria-label="Status" className="flex gap-1 border border-black/10 bg-white p-1 text-sm">
          {(Object.keys(statuses) as Status[]).map((other) => (
            <Link key={other} href={`/admin/articles?status=${other}`} aria-current={other === status ? "page" : undefined} className="px-3 py-1.5 hover:bg-black/5 aria-[current=page]:bg-brand aria-[current=page]:font-medium">
              {statuses[other].name}
            </Link>
          ))}
        </nav>
        {isEditor && (
          <Link href={`${path}&edit=new`} scroll={false} className={`${buttonShape} ${buttonLooks.primary} px-4! py-2!`}>
            Write an article
          </Link>
        )}
      </div>

      {articles.length === 0 ? (
        <Empty>Nothing here.</Empty>
      ) : (
        <Table head={["Article", "Languages", "Category", "Author", status === "draft" ? "Last change" : "Published"]}>
          {articles.map((article) => (
            <tr key={article.id} className="hover:bg-black/2">
              <td className="min-w-72">
                <Link href={`${path}&edit=${article.id}`} scroll={false} className="flex items-center gap-4 font-medium hover:underline">
                  {article.image ? (
                    <Image src={photoUrl(article.image)} alt="" width={96} height={64} className="aspect-3/2 w-18 shrink-0 object-cover" />
                  ) : (
                    <span className="aspect-3/2 w-18 shrink-0 bg-black/10" />
                  )}
                  {article.title_en || <span lang="bn">{article.title_bn}</span>}
                </Link>
              </td>
              <td>
                <span className="flex gap-1.5">
                  {locales.map((locale) => (article[`ready_${locale}`] ? <Badge key={locale} tone="off">{dictionary[locale].language}</Badge> : null))}
                </span>
              </td>
              <td>{categories.find(({ slug }) => slug === article.section)?.name}</td>
              <td>{article.author.name_en}</td>
              <td className="whitespace-nowrap">{time(status === "draft" ? article.updated_at : article.published_at ?? article.updated_at)}</td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
