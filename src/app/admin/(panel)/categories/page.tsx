import type { Metadata } from "next";
import { ActionButton, ActionForm, FormButtons } from "@/components/shared/ActionForm";
import { DialogButton } from "@/components/shared/AdminDialog";
import { Badge, field, fieldLabel, Table } from "@/components/shared/AdminUi";
import { requireAdmin } from "@/lib/admins";
import { db } from "@/lib/db";
import { can } from "@/lib/permissions";
import { addCategory, moveCategory, removeCategory, saveCategory } from "./actions";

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
        <div className="flex justify-end">
          <DialogButton title="Add a category">
            <ActionForm action={addCategory}>
              <NameFields />
              <FormButtons>Add category</FormButtons>
            </ActionForm>
          </DialogButton>
        </div>
      )}

      <Table head={["Name, English", "Name, বাংলা", "Address", "In the menus", ""]}>
        {categories.map((category, i) => {
          const { slug, name_en, name_bn, visible } = category;
          return (
            <tr key={slug} className="hover:bg-amber-50">
              <td className="font-medium">{name_en}</td>
              <td lang="bn">{name_bn}</td>
              <td className="text-muted">/category/{slug}</td>
              <td>
                <Badge tone={visible ? "good" : "off"}>{visible ? "Yes" : "No"}</Badge>
              </td>
              <td>
                {isEditor && (
                  <div className="ml-auto flex w-56 flex-wrap justify-end gap-1.5">
                    <ActionForm action={moveCategory} className="contents">
                      <input type="hidden" name="slug" value={slug} />
                      <ActionButton name="do" value="up" disabled={i === 0} aria-label={`Move ${name_en} up`}>
                        ↑
                      </ActionButton>
                      <ActionButton name="do" value="down" disabled={i === categories.length - 1} aria-label={`Move ${name_en} down`}>
                        ↓
                      </ActionButton>
                    </ActionForm>
                    <DialogButton title={`Edit ${name_en}`} name="Edit" look="plain">
                      <ActionForm action={saveCategory}>
                        <input type="hidden" name="slug" value={slug} />
                        <NameFields category={category} />
                        <label className="mt-4 flex items-center gap-2 text-sm">
                          <input type="checkbox" name="visible" defaultChecked={visible} className="tick-box" />
                          Show it in the menus
                        </label>
                        <FormButtons>Save changes</FormButtons>
                      </ActionForm>
                    </DialogButton>
                    {categories.length > 1 && (
                      <DialogButton title={`Delete ${name_en}`} name="Delete" look="danger">
                        <ActionForm action={removeCategory}>
                          <input type="hidden" name="slug" value={slug} />
                          <p className="mb-4 text-sm">Its page stops working. This cannot be undone.</p>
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
                          <FormButtons look="danger">Move and delete</FormButtons>
                        </ActionForm>
                      </DialogButton>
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

const NameFields = ({ category }: { category?: { name_en: string; name_bn: string } }) => (
  <div className="grid gap-4 sm:grid-cols-2">
    <label className={fieldLabel}>
      Name, English
      <input name="name_en" required maxLength={40} defaultValue={category?.name_en} className={field} />
    </label>
    <label className={fieldLabel}>
      Name, বাংলা
      <input name="name_bn" lang="bn" required maxLength={40} defaultValue={category?.name_bn} className={field} />
    </label>
  </div>
);
