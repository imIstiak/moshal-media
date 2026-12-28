"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/admins";
import { db } from "@/lib/db";
import { text, type Answer } from "@/lib/form";
import { canGrant, permissions, type Permission, type Role } from "@/lib/permissions";

const readRole = async (form: FormData) =>
  (await db().from("roles").select("id, name, permissions, is_owner").eq("id", Number(text(form, "id"))).maybeSingle().overrideTypes<Role, { merge: false }>().throwOnError()).data;

/** Adds a role without permissions, or renames the one whose id is in the form. */
export async function saveRole(form: FormData): Promise<Answer> {
  const me = await requireAdmin("users");
  const old = form.has("id") ? await readRole(form) : null;
  if (form.has("id") && (!old || old.is_owner || !canGrant(me.role, old))) return { error: "You cannot change this role." };
  const name = text(form, "name");
  if (!name) return { error: "Give the role a name." };

  const { error } = old ? await db().from("roles").update({ name }).eq("id", old.id) : await db().from("roles").insert({ name });
  if (error?.code === "23505") return { error: "There is already a role with this name." };
  if (error) throw error;
  refresh();
  return { message: old ? `${name} was saved.` : `${name} was added. Switch on below what it may change.` };
}

/** Gives one permission to a role, or takes it away. It works at once for everyone with this role. */
export async function switchPermission(form: FormData): Promise<Answer> {
  const me = await requireAdmin("users");
  const role = await readRole(form);
  const permission = text(form, "permission") as Permission;
  if (!role || role.is_owner || !Object.hasOwn(permissions, permission) || ![role.permissions, [permission]].every((permissions) => canGrant(me.role, { permissions, is_owner: false })))
    return { error: "You can only give or change permissions that you have yourself." };

  const others = role.permissions.filter((other) => other !== permission);
  const { data: saved } = await db()
    .from("roles")
    .update({ permissions: text(form, "on") === "true" ? [...others, permission] : others })
    .eq("id", role.id)
    // Only if nobody else changed the role since it was read, or their change would be lost.
    .eq("permissions", `{${role.permissions.join()}}`)
    .select("id")
    .throwOnError();
  refresh();
  if (!saved.length) return { error: "Someone else changed this role just now. Try again." };
}

export async function removeRole(form: FormData): Promise<Answer> {
  const me = await requireAdmin("users");
  const role = await readRole(form);
  if (!role || role.is_owner || !canGrant(me.role, role)) return { error: "You cannot delete this role." };
  const { error } = await db().from("roles").delete().eq("id", role.id);
  if (error?.code === "23503") return { error: "Someone still has this role. Give them another one first." };
  if (error) throw error;
  refresh();
  return { message: `${role.name} was deleted.` };
}
