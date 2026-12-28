"use server";

import { updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { checkPassword, createAdmin, MIN_PASSWORD, startSession } from "@/lib/admins";
import { db, isDatabaseSet } from "@/lib/db";
import { text, type Answer } from "@/lib/form";
import { isSetupPassword, SESSION_COOKIE } from "@/lib/session";
import { addStarterContent, hasOwner } from "@/lib/setup";

export async function logIn(form: FormData): Promise<Answer> {
  const checked = await checkPassword(text(form, "email"), String(form.get("password")));
  if ("error" in checked) return checked;

  const { data: admin } = await db().from("admins").select("id, session_version, must_change_password").eq("id", checked.id).eq("active", true).maybeSingle().throwOnError();
  if (!admin) return { error: "This account may not use the dashboard." };
  await startSession(admin);
  return { open: admin.must_change_password ? "/admin/account" : "/admin" };
}

/** Makes the first owner, with a copy of the example content to work on. Refused as soon as there is an owner. */
export async function createOwner(form: FormData): Promise<Answer> {
  if (!isDatabaseSet() || !isSetupPassword(String(form.get("setup")))) return { error: "The setup password is not right. It is the ADMIN_PASSWORD of this site." };
  if (await hasOwner()) redirect("/admin/login");

  const [name, email, password] = [text(form, "name"), text(form, "email"), String(form.get("password"))];
  if (!name || !email) return { error: "Fill in your name and email." };
  if (password.length < MIN_PASSWORD) return { error: `The password needs at least ${MIN_PASSWORD} characters.` };

  await addStarterContent();
  const { data: role } = await db().from("roles").select("id").eq("is_owner", true).single().throwOnError();
  const admin = await createAdmin({ name, email, password, role_id: role.id, must_change_password: false });
  if ("error" in admin) return admin;

  await startSession(admin);
  updateTag("content");
  return { open: "/admin" };
}

export async function logOut(): Promise<Answer> {
  (await cookies()).delete({ name: SESSION_COOKIE, path: "/admin" });
  return { open: "/admin/login" };
}
