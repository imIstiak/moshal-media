import type { Metadata } from "next";
import { ActionButton, ActionForm } from "@/components/shared/ActionForm";
import { Card, field, fieldLabel, Table } from "@/components/shared/AdminUi";
import { requireAdmin } from "@/lib/admins";
import { db } from "@/lib/db";
import { can } from "@/lib/permissions";
import { addCategory, removeCategory, saveCategory } from "./actions";

export const metadata: Metadata = { title: "Categories" };
// Moves inside this page keep the old view until the new one is ready. For moves from other pages there is loading.tsx.
export const instant = false;

export default async function CategoriesPage() {
  const { role } = await requireAdmin();
  const { data: categories } = await db().from("categories").select("slug, name_en, name_bn, visible").order("position").order("slug").throwOnError();
  const isEditor = can(role, "categories");

  return (
    <>
      {isEditor && (
        <Card title="Add a category">
          <ActionForm action={addCategory} clear className="flex flex-wrap items-end gap-3">
            <label className={`min-w-48 flex-1 ${fieldLabel}`}>
              Name, English
              <input name="name_en" required maxLength={40} className={field} />
            </label>
            <label className={`min-w-48 flex-1 ${fieldLabel}`}>
              Name, বাংলা
              <input name="name_bn" lang="bn" required maxLength={40} className={field} />
            </label>
            <ActionButton look="primary" className="py-2!">
              Add category
            </ActionButton>
          </ActionForm>
        </Card>
      )}

      <p className="max-w-2xl text-sm text-muted">
        The site&apos;s menus list the categories in this order. The first nine also stand in the bar at the top of the site on wide screens. A category that is left out of the menus keeps its page and its news. The address does not change with the name, so old links keep working.
      </p>

      <Table head={["Name, English", "Name, বাংলা", "Address", "In the menus", ""]}>
        {categories.map((category, i) => {
          const { slug, name_en, name_bn, visible } = category;
          const [form, dialog] = [`save-${slug}`, `delete-${slug}`];
          return (
            <tr key={slug} className="hover:bg-black/2">
              {isEditor ? (
                <>
                  <td className="min-w-44">
                    <input form={form} name="name_en" aria-label={`English name of ${name_en}`} required maxLength={40} defaultValue={name_en} className={`${field} mt-0! py-1.5!`} />
                  </td>
                  <td className="min-w-44">
                    <input form={form} name="name_bn" lang="bn" aria-label={`Bangla name of ${name_en}`} required maxLength={40} defaultValue={name_bn} className={`${field} mt-0! py-1.5!`} />
                  </td>
                </>
              ) : (
                <>
                  <td>{name_en}</td>
                  <td lang="bn">{name_bn}</td>
                </>
              )}
              <td className={`text-muted ${isEditor ? "py-4.5!" : ""}`}>/category/{slug}</td>
              <td className={isEditor ? "py-5!" : ""}>
                {isEditor ? <input form={form} type="checkbox" name="visible" aria-label={`${name_en} in the menus`} defaultChecked={visible} className="block tick-box" /> : visible ? "Yes" : "No"}
              </td>
              <td>
                {isEditor && (
                  <div className="ml-auto flex w-56 flex-wrap justify-end gap-1.5">
                    <ActionForm id={form} action={saveCategory} className="contents">
                      <input type="hidden" name="slug" value={slug} />
                      <ActionButton aria-label={`Save ${name_en}`}>Save</ActionButton>
                      <ActionButton name="do" value="up" disabled={i === 0} aria-label={`Move ${name_en} up`}>
                        ↑
                      </ActionButton>
                      <ActionButton name="do" value="down" disabled={i === categories.length - 1} aria-label={`Move ${name_en} down`}>
                        ↓
                      </ActionButton>
                    </ActionForm>
                    {categories.length > 1 && (
                      <>
                        <ActionButton type="button" look="danger" popoverTarget={dialog} aria-label={`Delete ${name_en}`}>
                          Delete
                        </ActionButton>
                        <div id={dialog} popover="auto" role="dialog" aria-label={`Delete ${name_en}`} className="m-auto w-full max-w-md slide-in border border-black/30 bg-white p-5 text-ink [--from:0_12px] backdrop:bg-black/50">
                          <h2 className="mb-4 text-lg font-semibold">Delete {name_en}</h2>
                          <ActionForm action={removeCategory}>
                            <input type="hidden" name="slug" value={slug} />
                            <label className={fieldLabel}>
                              Move its news, articles and portals to
                              <select name="target" required defaultValue="" className={field}>
                                <option value="" disabled>
                                  Choose a category
                                </option>
                                {categories
                                  .filter((other) => other !== category)
                                  .map(({ slug, name_en }) => (
                                    <option key={slug} value={slug}>
                                      {name_en}
                                    </option>
                                  ))}
                              </select>
                            </label>
                            <div className="mt-5 flex gap-2">
                              <ActionButton look="danger" question={`Delete ${name_en}? Its page stops working. This cannot be undone.`}>
                                Move and delete
                              </ActionButton>
                              <ActionButton type="button" popoverTarget={dialog} popoverTargetAction="hide">
                                Cancel
                              </ActionButton>
                            </div>
                          </ActionForm>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </td>
            </tr>
          );
        })}
      </Table>
    </>
  );
}
