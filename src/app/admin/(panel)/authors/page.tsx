import type { Metadata } from "next";
import Link from "next/link";
import { ActionButton, ActionForm } from "@/components/shared/ActionForm";
import { Card, field, fieldLabel, Table } from "@/components/shared/AdminUi";
import { EditDialog } from "@/components/shared/AdminDialog";
import { dictionary, locales } from "@/data/dictionary";
import { requireAdmin } from "@/lib/admins";
import { db } from "@/lib/db";
import { can } from "@/lib/permissions";
import { removeAuthor, saveAuthor } from "./actions";

export const metadata: Metadata = { title: "Authors" };
// Moves inside this page keep the old view until the new one is ready. For moves from other pages there is loading.tsx.
export const instant = false;

type AuthorRow = { id: number; name_en: string; name_bn: string; bio_en: string; bio_bn: string };

export default async function AuthorsAdminPage({ searchParams }: PageProps<"/admin/authors">) {
  const [{ role }, { edit }] = await Promise.all([requireAdmin(), searchParams]);
  const { data: authors } = await db().from("authors").select().order("id").overrideTypes<AuthorRow[], { merge: false }>().throwOnError();
  const isEditor = can(role, "articles");
  const edited = authors.find(({ id }) => String(id) === edit);

  return (
    <>
      {isEditor && (
        <Card title="Add an author">
          <ActionForm action={saveAuthor} clear>
            <AuthorFields />
            <ActionButton look="primary" className="mt-4">
              Add author
            </ActionButton>
          </ActionForm>
        </Card>
      )}
      {isEditor && edited && (
        <EditDialog key={edited.id} title={`Edit ${edited.name_en}`} back="/admin/authors">
          <ActionForm action={saveAuthor}>
            <input type="hidden" name="id" value={edited.id} />
            <AuthorFields author={edited} />
            <div className="mt-5 flex items-center gap-4">
              <ActionButton look="primary">Save changes</ActionButton>
              <button type="button" data-close className="cursor-pointer text-sm underline underline-offset-4">
                Cancel
              </button>
            </div>
          </ActionForm>
        </EditDialog>
      )}
      <Table head={["Author", "About", ""]}>
        {authors.map(({ id, name_en, name_bn, bio_en, bio_bn }) => (
          <tr key={id} className="hover:bg-black/2">
            <td className="min-w-44">
              <span className="font-medium">{name_en}</span>
              <span lang="bn" className="block text-muted">
                {name_bn}
              </span>
            </td>
            <td className="min-w-72">
              {bio_en}
              <span lang="bn" className="block text-muted">
                {bio_bn}
              </span>
            </td>
            <td>
              {isEditor && (
                <div className="ml-auto flex w-52 flex-wrap justify-end gap-2">
                  <Link href={`/admin/authors?edit=${id}`} scroll={false} aria-label={`Edit ${name_en}`} className="border border-black/20 bg-white px-3 py-1.5 transition-colors hover:bg-black/5">
                    Edit
                  </Link>
                  <ActionForm action={removeAuthor} className="contents">
                    <input type="hidden" name="id" value={id} />
                    <ActionButton look="danger" aria-label={`Delete ${name_en}`} question={`Delete ${name_en}? This cannot be undone.`}>
                      Delete
                    </ActionButton>
                  </ActionForm>
                </div>
              )}
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}

const AuthorFields = ({ author }: { author?: AuthorRow }) => (
  <div className="grid gap-4 sm:grid-cols-2">
    {locales.map((locale) => (
      <label key={locale} className={fieldLabel}>
        Name, {dictionary[locale].language}
        <input name={`name_${locale}`} lang={locale} required maxLength={80} defaultValue={author?.[`name_${locale}`]} className={field} />
      </label>
    ))}
    {locales.map((locale) => (
      <label key={locale} className={fieldLabel}>
        About, {dictionary[locale].language}
        <textarea name={`bio_${locale}`} lang={locale} rows={3} maxLength={400} defaultValue={author?.[`bio_${locale}`]} className={field} />
      </label>
    ))}
  </div>
);
