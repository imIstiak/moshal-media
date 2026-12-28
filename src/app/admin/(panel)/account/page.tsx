import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ActionButton, ActionForm } from "@/components/shared/ActionForm";
import { Card, field, fieldLabel } from "@/components/shared/AdminUi";
import { getAdmin, MIN_PASSWORD } from "@/lib/admins";
import { changeName, changePassword } from "./actions";

export const metadata: Metadata = { title: "My account" };
// Moves inside this page keep the old view until the new one is ready. For moves from other pages there is loading.tsx.
export const instant = false;

export default async function AccountPage() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");

  return (
    <div className="max-w-lg space-y-6">
      {!admin.must_change_password && (
        <Card title="Your name" text={admin.email}>
          <ActionForm action={changeName} className="flex flex-wrap items-end gap-3">
            <label className={`flex-1 ${fieldLabel}`}>
              Name
              <input name="name" required maxLength={80} defaultValue={admin.name} autoComplete="name" className={field} />
            </label>
            <ActionButton className="py-2!">Save</ActionButton>
          </ActionForm>
        </Card>
      )}
      <Card title="Change password" text={admin.must_change_password ? "You logged in with a temporary password. Choose your own to go on." : "This logs you out on your other devices."}>
        <ActionForm action={changePassword} className="space-y-4">
          <input type="email" name="email" value={admin.email} readOnly hidden autoComplete="username" />
          <label className={fieldLabel}>
            Current password
            <input type="password" name="current" required autoComplete="current-password" className={field} />
          </label>
          <label className={fieldLabel}>
            New password (at least {MIN_PASSWORD} characters)
            <input type="password" name="next" required minLength={MIN_PASSWORD} autoComplete="new-password" className={field} />
          </label>
          <ActionButton look="primary">Change password</ActionButton>
        </ActionForm>
      </Card>
    </div>
  );
}
