"use server";

import { refresh } from "next/cache";
import { addAdmin, adminColumns, createPassword, requireAdmin, setPassword, updateAdmin, type Admin } from "@/lib/admins";
import { db } from "@/lib/db";
import { text, type Answer } from "@/lib/form";
import { canGrant, type Role } from "@/lib/permissions";
import { removePhoto } from "@/lib/photos";

const TOO_MUCH = { error: "You can only give or change roles that allow no more than your own." };

const readRole = async (form: FormData) =>
  (await db().from("roles").select("id, name, permissions, is_owner").eq("id", Number(text(form, "role"))).maybeSingle().overrideTypes<Role, { merge: false }>().throwOnError()).data;

export async function addUser(form: FormData): Promise<Answer> {
  const me = await requireAdmin("users");
  const role = await readRole(form);
  if (!role) return { error: "Choose a role." };
  if (!canGrant(me.role, role)) return TOO_MUCH;

  const password = createPassword();
  const admin = await addAdmin(form, { password, role_id: role.id });
  if ("error" in admin) return admin;
  refresh();
  return { message: `${text(form, "name")} was added.`, note: `Temporary password: ${password} — send it to them now, because it is not shown again. They choose their own when they first log in.` };
}

/** Everything an owner or manager can do to someone else. Nobody can do it to themselves, so an owner always remains. */
export async function changeUser(form: FormData): Promise<Answer> {
  const me = await requireAdmin("users");
  const { data: user } = await db().from("admins").select(adminColumns).eq("id", text(form, "id")).maybeSingle().overrideTypes<Admin, { merge: false }>().throwOnError();
  if (!user) return { error: "This user no longer exists." };
  if (user.id === me.id) return { error: "You cannot change your own account here." };
  if (!canGrant(me.role, user.role)) return TOO_MUCH;

  const update = (values: object) => db().from("admins").update(values).eq("id", user.id).throwOnError();
  // A new version ends every login the person has.
  const session_version = user.session_version + 1;

  switch (text(form, "do")) {
    case "save": {
      const role = await readRole(form);
      if (!role || !canGrant(me.role, role)) return TOO_MUCH;
      const failed = await updateAdmin(user, form, role.id);
      if (failed) return failed;
      refresh();
      return { message: `${text(form, "name")} was saved.` };
    }
    case "block":
      await update({ active: false, session_version });
      break;
    case "unblock":
      await update({ active: true });
      break;
    case "password": {
      const password = createPassword();
      await setPassword(user.id, password);
      await update({ must_change_password: true, session_version });
      refresh();
      return { message: `${user.name} has a new password.`, note: `Temporary password: ${password} — send it to them now, because it is not shown again.` };
    }
    case "remove": {
      // Our own row goes with the account.
      const { error } = await db().auth.admin.deleteUser(user.id);
      if (error) throw error;
      await removePhoto(user.photo);
      refresh();
      return { message: `${user.name} was removed.` };
    }
  }
  refresh();
}
