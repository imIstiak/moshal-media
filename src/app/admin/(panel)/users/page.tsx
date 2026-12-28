import type { Metadata } from "next";
import { ActionButton, ActionForm, ActionSwitch } from "@/components/shared/ActionForm";
import { AddDialog } from "@/components/shared/AdminDialog";
import { Badge, field, fieldLabel, Table, time } from "@/components/shared/AdminUi";
import { adminColumns, requireAdmin, type Admin } from "@/lib/admins";
import { db } from "@/lib/db";
import { canGrant, type Role } from "@/lib/permissions";
import { addUser, changeUser } from "./actions";

export const metadata: Metadata = { title: "Users" };
// Moves inside this page keep the old view until the new one is ready. For moves from other pages there is loading.tsx.
export const instant = false;

export default async function UsersPage() {
  const me = await requireAdmin("users");
  const [{ data: users }, { data: roles }] = await Promise.all([
    db().from("admins").select(adminColumns).order("created_at").overrideTypes<Admin[], { merge: false }>().throwOnError(),
    db().from("roles").select().order("id").overrideTypes<Role[], { merge: false }>().throwOnError(),
  ]);

  const options = roles
    .filter((role) => canGrant(me.role, role))
    .map(({ id, name }) => (
      <option key={id} value={id}>
        {name}
      </option>
    ));

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <p className="max-w-2xl text-sm text-muted">New users get a temporary password from you, and choose their own when they first log in. What each role may change is set under Roles and permissions.</p>
        <AddDialog title="Add user">
          <ActionForm action={addUser} clear>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={fieldLabel}>
                Name
                <input name="name" required maxLength={80} autoComplete="off" className={field} />
              </label>
              <label className={fieldLabel}>
                Role
                <select name="role" defaultValue={roles.find(({ name }) => name === "Editor")?.id} className={field}>
                  {options}
                </select>
              </label>
              <label className={`sm:col-span-2 ${fieldLabel}`}>
                Email
                <input type="email" name="email" required autoComplete="off" className={field} />
              </label>
            </div>
            <div className="mt-5 flex items-center gap-4">
              <ActionButton look="primary">Add user</ActionButton>
              <button type="button" data-close className="cursor-pointer text-sm underline underline-offset-4">
                Close
              </button>
            </div>
          </ActionForm>
        </AddDialog>
      </div>

      <Table head={["User", "Role", "Can log in", ""]}>
        {users.map((user) => {
          const isEditable = user.id !== me.id && canGrant(me.role, user.role);
          return (
            <tr key={user.id} className="hover:bg-black/2">
              <td>
                <span className="flex items-start gap-3">
                  <span aria-hidden className={`grid size-9 shrink-0 place-content-center rounded-full font-semibold transition-colors ${user.active ? "bg-brand" : "bg-black/10"}`}>
                    {[...user.name][0]}
                  </span>
                  <span>
                    <span className="font-medium">{user.name}</span> {user.id === me.id && <span className="text-muted">(you)</span>}
                    <span className="block text-muted">{user.email}</span>
                    <span className="block text-muted">Added {time(user.created_at)}</span>
                    {!user.active ? <Badge tone="bad">Blocked</Badge> : user.must_change_password && <Badge tone="wait">Has not chosen a password yet</Badge>}
                  </span>
                </span>
              </td>
              <td className="min-w-52">
                {isEditable ? (
                  <ActionForm action={changeUser} className="flex flex-wrap gap-2">
                    <input type="hidden" name="id" value={user.id} />
                    <select name="role" aria-label={`Role of ${user.name}`} defaultValue={user.role.id} className={`${field} mt-0! w-auto! py-1.5!`}>
                      {options}
                    </select>
                    <ActionButton name="do" value="role" aria-label={`Save the role of ${user.name}`}>
                      Save
                    </ActionButton>
                  </ActionForm>
                ) : (
                  <span className="block py-1.5">{user.role.name}</span>
                )}
              </td>
              <td className="min-w-32">
                {isEditable ? (
                  <ActionForm action={changeUser}>
                    <input type="hidden" name="id" value={user.id} />
                    <ActionSwitch on={user.active} name="do" value={user.active ? "block" : "unblock"} aria-label={`${user.name} can log in`} className="px-0!" />
                  </ActionForm>
                ) : (
                  <span className="block py-1.5">{user.active ? "Yes" : "No"}</span>
                )}
              </td>
              <td>
                {isEditable && (
                  <ActionForm action={changeUser} className="ml-auto flex w-72 flex-wrap justify-end gap-2">
                    <input type="hidden" name="id" value={user.id} />
                    <ActionButton name="do" value="password" aria-label={`New password for ${user.name}`} question={`Make a new temporary password for ${user.name}? They are logged out everywhere.`}>
                      New password
                    </ActionButton>
                    <ActionButton look="danger" name="do" value="remove" aria-label={`Remove ${user.name}`} question={`Remove ${user.name}? Their articles stay. This cannot be undone.`}>
                      Remove
                    </ActionButton>
                  </ActionForm>
                )}
              </td>
            </tr>
          );
        })}
      </Table>
    </>
  );
}
