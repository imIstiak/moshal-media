import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ActionButton, ActionForm, FormButtons } from "@/components/shared/ActionForm";
import { DialogButton } from "@/components/shared/AdminDialog";
import { Card, field, fieldLabel, Table } from "@/components/shared/AdminUi";
import { getAdmin, MIN_PASSWORD } from "@/lib/admins";
import { changeName, changePassword } from "./actions";

export const metadata: Metadata = { title: "My account" };
// Moves inside this page keep the old view until the new one is ready. For moves from other pages there is loading.tsx.
export const instant = false;

export default async function AccountPage() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");

  const passwordFields = (
    <div className="space-y-4">
      <input type="email" name="email" value={admin.email} readOnly hidden autoComplete="username" />
      <label className={fieldLabel}>
        Current password
        <input type="password" name="current" required autoComplete="current-password" className={field} />
      </label>
      <label className={fieldLabel}>
        New password (at least {MIN_PASSWORD} characters)
        <input type="password" name="next" required minLength={MIN_PASSWORD} autoComplete="new-password" className={field} />
      </label>
    </div>
  );

  // Not in a modal: nothing else can be done before this.
  if (admin.must_change_password)
    return (
      <div className="max-w-lg">
        <Card title="Change password" text="You logged in with a temporary password. Choose your own to go on.">
          <ActionForm action={changePassword}>
            {passwordFields}
            <ActionButton look="primary" className="mt-4">
              Change password
            </ActionButton>
          </ActionForm>
        </Card>
      </div>
    );

  return (
    <Table head={["Account", "", ""]}>
      <tr>
        <td>Name</td>
        <td className="font-medium">{admin.name}</td>
        <td className="text-right">
          <DialogButton title="Edit your name" name="Edit" look="plain">
            <ActionForm action={changeName}>
              <label className={fieldLabel}>
                Name
                <input name="name" required maxLength={80} defaultValue={admin.name} autoComplete="name" className={field} />
              </label>
              <FormButtons>Save changes</FormButtons>
            </ActionForm>
          </DialogButton>
        </td>
      </tr>
      <tr>
        <td>Email</td>
        <td className="font-medium">{admin.email}</td>
        <td />
      </tr>
      <tr>
        <td>Password</td>
        <td aria-label="Hidden">••••••••</td>
        <td className="text-right">
          <DialogButton title="Change password" name="Change" look="plain">
            <ActionForm action={changePassword}>
              {passwordFields}
              <FormButtons>Change password</FormButtons>
            </ActionForm>
          </DialogButton>
        </td>
      </tr>
    </Table>
  );
}
