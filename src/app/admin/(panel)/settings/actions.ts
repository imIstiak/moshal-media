"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, getAdmin, MIN_PASSWORD, requireAdmin, setPassword, startSession, updateAdmin } from "@/lib/admins";
import { db } from "@/lib/db";
import { text, type Answer } from "@/lib/form";

export async function setAutoPublish(form: FormData): Promise<Answer> {
  await requireAdmin("settings");
  const auto_publish = text(form, "on") === "true";
  await db().from("settings").update({ auto_publish }).eq("id", true).throwOnError();
  refresh();
  return { message: `Automatic publishing is ${auto_publish ? "on" : "off"}.` };
}

export async function changeAccount(form: FormData): Promise<Answer> {
  const admin = await requireAdmin();
  // The email is half of the login, so someone who finds this page open cannot change it.
  if (text(form, "email") !== admin.email) {
    const checked = await checkPassword(admin.email, String(form.get("current")));
    if ("error" in checked) return { error: form.get("current") ? checked.error.replace("email or password", "current password") : "To change your email, fill in your current password." };
  }
  const failed = await updateAdmin(admin, form);
  if (failed) return failed;
  refresh();
  return { message: "Your account was saved." };
}

export async function changePassword(form: FormData): Promise<Answer> {
  // Not requireAdmin(), which sends people with a temporary password here.
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");

  const [current, next] = [String(form.get("current")), String(form.get("next"))];
  if (next.length < MIN_PASSWORD) return { error: `The new password needs at least ${MIN_PASSWORD} characters.` };
  if (next === current) return { error: "Choose a password that is different from the current one." };
  const checked = await checkPassword(admin.email, current);
  if ("error" in checked) return { error: checked.error.replace("email or password", "current password") };

  await setPassword(admin.id, next);
  // Ends the logins on other devices, and goes on with a new one here.
  const session_version = admin.session_version + 1;
  await db().from("admins").update({ must_change_password: false, session_version }).eq("id", admin.id).throwOnError();
  await startSession({ id: admin.id, session_version });
  return admin.must_change_password ? { open: "/admin" } : { message: "Your password was changed. Other devices are logged out." };
}
