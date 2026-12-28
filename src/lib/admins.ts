import "server-only";
import { randomBytes } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db, isDatabaseSet } from "./db";
import { can, type Permission, type Role } from "./permissions";
import { createSession, readSession, SESSION_COOKIE, SESSION_SECONDS } from "./session";

export type Admin = {
  id: string;
  name: string;
  email: string;
  active: boolean;
  must_change_password: boolean;
  session_version: number;
  created_at: string;
  role: Role;
};

export const adminColumns = "id, name, email, active, must_change_password, session_version, created_at, role:roles!inner(id, name, permissions, is_owner)";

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
  if (admin.must_change_password) redirect("/admin/account");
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

type NewAdmin = { name: string; email: string; password: string; role_id: number; must_change_password: boolean };

/** Adds an account to Supabase Auth, which keeps the password, and to our own list of admins. */
export const createAdmin = async ({ password, ...person }: NewAdmin): Promise<Pick<Admin, "id" | "session_version"> | { error: string }> => {
  const { data, error } = await db().auth.admin.createUser({ email: person.email, password, email_confirm: true });
  if (error?.status && error.status < 500) return { error: error.message };
  if (error) throw error;

  const saved = await db().from("admins").insert({ id: data.user.id, ...person }).select("id, session_version").single();
  if (saved.error) {
    // Without this, the email could not be used again.
    await db().auth.admin.deleteUser(data.user.id);
    throw saved.error;
  }
  return saved.data;
};

export const setPassword = async (id: string, password: string) => {
  const { error } = await db().auth.admin.updateUserById(id, { password });
  if (error) throw error;
};

export const createPassword = () => randomBytes(12).toString("base64url");
