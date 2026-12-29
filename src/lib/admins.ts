import "server-only";
import { randomBytes } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db, isDatabaseSet } from "./db";
import { text } from "./form";
import { can, canGrant, type Permission, type Role } from "./permissions";
import { readPhoto, removePhoto, savePhoto } from "./photos";
import { createSession, readSession, SESSION_COOKIE, SESSION_SECONDS } from "./session";

export type Admin = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  /** The name of an uploaded photo. */
  photo: string;
  active: boolean;
  must_change_password: boolean;
  session_version: number;
  created_at: string;
  role: Role;
};

// "*", so that logging in still works while the live database waits for a new column.
export const adminColumns: string = "*, role:roles!inner(id, name, permissions, is_owner)";

export const getAdmins = async () =>
  (await db().from("admins").select(adminColumns).order("created_at").overrideTypes<Admin[], { merge: false }>().throwOnError()).data;

export const rolesToGive = async (me: Admin) =>
  (await db().from("roles").select().order("id").overrideTypes<Role[], { merge: false }>().throwOnError()).data.filter((role) => canGrant(me.role, role));

/** The person who is logged in. Read from the database each time, so blocking someone or changing a role works at once. */
export const getAdmin = cache(async () => {
  if (!isDatabaseSet()) return null;
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value;
  // Reading a session looks at the clock, which Next.js only allows after this.
  await io();
  const session = readSession(cookie);
  if (!session) return null;
  const { data } = await db()
    .from("admins")
    .select(adminColumns)
    .match({ id: session.id, session_version: session.version, active: true })
    .maybeSingle()
    .overrideTypes<Admin, { merge: false }>()
    .throwOnError();
  return data;
});

/** Every admin page and every action calls this first: actions can be called without their page. */
export const requireAdmin = async (permission?: Permission) => {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  if (admin.must_change_password) redirect("/admin/settings");
  if (permission && !can(admin.role, permission)) redirect("/admin");
  return admin;
};

export const startSession = async ({ id, session_version }: Pick<Admin, "id" | "session_version">) =>
  (await cookies()).set(SESSION_COOKIE, createSession(id, session_version), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: SESSION_SECONDS,
  });

export const MIN_PASSWORD = 12;

/** The person's id, or a message that says why not. */
export const checkPassword = async (email: string, password: string): Promise<{ id: string } | { error: string }> => {
  const { data, error } = await db().auth.signInWithPassword({ email, password });
  if (!error) return { id: data.user.id };
  if (error.status === 429) return { error: "Too many tries. Wait a few minutes and try again." };
  if (error.status === 400) return { error: "The email or password is not right." };
  throw error;
};

type NewAdmin = Pick<Admin, "name" | "email" | "must_change_password"> & Partial<Pick<Admin, "phone" | "address" | "photo">> & { password: string; role_id: number };

/** Adds an account to Supabase Auth, which keeps the password, and to our own list of admins. */
export const createAdmin = async ({ password, ...person }: NewAdmin): Promise<Pick<Admin, "id" | "session_version"> | { error: string }> => {
  const { data, error } = await db().auth.admin.createUser({ email: person.email, password, email_confirm: true });
  if (error?.status && error.status < 500) return { error: error.message };
  if (error) throw error;

  // Without the empty ones, so that an admin can be added while the live database waits for a new column.
  const filled = Object.fromEntries(Object.entries(person).filter(([, value]) => value !== ""));
  const saved = await db().from("admins").insert({ id: data.user.id, ...filled }).select("id, session_version").single();
  if (saved.error) {
    // Without this, the email could not be used again.
    await db().auth.admin.deleteUser(data.user.id);
    throw saved.error;
  }
  return saved.data;
};

const readDetails = (form: FormData) => ({ name: text(form, "name"), email: text(form, "email"), phone: text(form, "phone"), address: text(form, "address") });

/** Tells an admin why something was not saved. On the live site, Next.js hides the reason of an error that is thrown. */
const explain = (error: unknown) => {
  console.error(error);
  const { code, message } = error as { code?: string; message?: string };
  if (code === "PGRST204") return { error: "Phone, address and photo cannot be saved yet, because the database needs an update. Run “npm run db:live” once, or leave them empty." };
  if (code === "23505") return { error: "Someone else already uses this email." };
  return { error: `Not saved: ${message}` };
};

/** Adds the person that the form in UserForms.tsx describes. */
export const addAdmin = async (form: FormData, account: Pick<NewAdmin, "password" | "role_id">) => {
  const [details, upload] = [readDetails(form), await readPhoto(form)];
  if (!details.name || !details.email) return { error: "Fill in the name and email." };
  if (upload && "error" in upload) return upload;

  let photo = "";
  try {
    if (upload) photo = await savePhoto(upload);
    const admin = await createAdmin({ ...details, photo, ...account, must_change_password: true });
    if ("error" in admin) await removePhoto(photo);
    return admin;
  } catch (error) {
    await removePhoto(photo);
    return explain(error);
  }
};

/** Saves what that form changed about a person. Gives a message when it could not. */
export const updateAdmin = async (admin: Admin, form: FormData, role_id = admin.role.id): Promise<{ error: string } | undefined> => {
  const [details, upload] = [readDetails(form), await readPhoto(form)];
  if (!details.name || !details.email) return { error: "Fill in the name and email." };
  if (upload && "error" in upload) return upload;

  const { name, email, phone = "", address = "", photo = "" } = admin;
  const before = { name, email, phone, address, photo, role_id: admin.role.id };
  const after = { ...details, photo, role_id };
  // Only what changed, so that the rest can be saved while the live database waits for a new column.
  const save = async (values: typeof before) => {
    const changed = Object.entries(values).filter(([key]) => after[key as keyof typeof after] !== before[key as keyof typeof before]);
    if (changed.length) await db().from("admins").update(Object.fromEntries(changed)).eq("id", admin.id).throwOnError();
  };
  try {
    if (upload) after.photo = await savePhoto(upload);
    await save(after);
    if (details.email !== email) {
      // Supabase Auth keeps the email for logging in. If it refuses the new one, everything goes back to how it was.
      const { error } = await db().auth.admin.updateUserById(admin.id, { email: details.email, email_confirm: true });
      if (error) {
        await save(before);
        // For an email that is taken, Supabase answers with a server error that does not say so.
        throw error.status && error.status < 500 ? error : new Error("The login service did not accept this email. Another account may already use it.");
      }
    }
  } catch (error) {
    if (upload) await removePhoto(after.photo === photo ? "" : after.photo);
    return explain(error);
  }
  if (upload) await removePhoto(photo);
};

export const setPassword = async (id: string, password: string) => {
  const { error } = await db().auth.admin.updateUserById(id, { password });
  if (error) throw error;
};

export const createPassword = () => randomBytes(12).toString("base64url");
