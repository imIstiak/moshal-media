import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ActionButton, ActionForm } from "@/components/shared/ActionForm";
import { field, fieldLabel } from "@/components/shared/AdminUi";
import { getAdmin, MIN_PASSWORD } from "@/lib/admins";
import { isDatabaseSet } from "@/lib/db";
import { hasOwner } from "@/lib/setup";
import { createOwner, logIn } from "./actions";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-night p-4 paper">
      <div className="w-full max-w-sm bg-white p-8 text-ink">
        {/* eslint-disable-next-line @next/next/no-img-element -- a tiny file that needs no resizing */}
        <img src="/brand/torch.png" alt="" className="mx-auto h-16 w-auto" />
        <h1 className="mt-3 text-center font-display text-3xl font-bold">MOŞAAL</h1>
        <Suspense fallback={<p className="mt-6 text-center text-sm text-muted">Loading…</p>}>
          <Content />
        </Suspense>
      </div>
    </main>
  );
}

const Content = async () => {
  if (!isDatabaseSet())
    return <p className="mt-6 text-sm">Not set up yet. The site needs SUPABASE_URL, SUPABASE_SECRET_KEY and ADMIN_PASSWORD. The README explains how.</p>;
  if (await getAdmin()) redirect("/admin");

  const isFirst = !(await hasOwner());

  return (
    <>
      <p className="mt-1 mb-6 text-center text-sm text-muted">{isFirst ? "Create the first owner" : "Log in to the dashboard"}</p>
      <ActionForm action={isFirst ? createOwner : logIn} className="space-y-4">
        {isFirst && (
          <>
            <label className={fieldLabel}>
              Setup password (the ADMIN_PASSWORD of this site)
              <input type="password" name="setup" required autoComplete="off" className={field} />
            </label>
            <label className={fieldLabel}>
              Your name
              <input name="name" required maxLength={80} autoComplete="name" className={field} />
            </label>
          </>
        )}
        <label className={fieldLabel}>
          Email
          <input type="email" name="email" required autoComplete="username" className={field} />
        </label>
        <label className={fieldLabel}>
          {isFirst ? `Your new password (at least ${MIN_PASSWORD} characters)` : "Password"}
          <input type="password" name="password" required minLength={isFirst ? MIN_PASSWORD : undefined} autoComplete={isFirst ? "new-password" : "current-password"} className={field} />
        </label>
        <ActionButton look="primary" className="w-full py-2.5!">
          {isFirst ? "Create owner" : "Log in"}
        </ActionButton>
      </ActionForm>
    </>
  );
};
