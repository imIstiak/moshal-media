import type { Metadata } from "next";
import { ActionButton, ActionForm, ActionSwitch, FormButtons } from "@/components/shared/ActionForm";
import { DialogButton, ViewButton } from "@/components/shared/AdminDialog";
import { Avatar, Badge, Table, time } from "@/components/shared/AdminUi";
import { getAdmins, requireAdmin, rolesToGive } from "@/lib/admins";
import { photoUrl } from "@/lib/content";
import { canGrant } from "@/lib/permissions";
import { changeUser } from "./actions";
import { AddUser, EditAccount, EditUser } from "./UserForms";

export const metadata: Metadata = { title: "Users" };
// Moves inside this page keep the old view until the new one is ready. For moves from other pages there is loading.tsx.
export const instant = false;

export default async function UsersPage() {
  const me = await requireAdmin("users");
  const [users, roles] = await Promise.all([getAdmins(), rolesToGive(me)]);

  return (
    <>
      <div className="flex justify-end">
        <AddUser title="Add user" roles={roles} />
      </div>

      <Table head={["User", "Role", "Can log in & Created At", ""]}>
        {users.map((user) => {
          const isEditable = user.id !== me.id && canGrant(me.role, user.role);
          return (
            <tr key={user.id} className="hover:bg-amber-50">
              <td>
                <span className="flex items-start gap-3">
                  <Avatar name={user.name} photo={user.photo && photoUrl(user.photo)} isOff={!user.active} />
                  <span>
                    <span className="font-medium">{user.name}</span> {user.id === me.id && <span className="text-muted">(you)</span>}
                    <span className="block text-muted">{user.email}</span>
                    {!user.active ? <Badge tone="bad">Blocked</Badge> : user.must_change_password && <Badge tone="wait">Has not chosen a password yet</Badge>}
                  </span>
                </span>
              </td>
              <td>
                <span className="block py-1.5">{user.role.name}</span>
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
                {user.id === me.id && (
                  <div className="flex justify-end">
                    <EditAccount me={me} />
                  </div>
                )}
                {user.id !== me.id && !isEditable && (
                  <div className="flex justify-end">
                    <ViewButton name={user.name} rows={[["Email", user.email], ["Phone", user.phone], ["Address", user.address], ["Added", time(user.created_at)]]} />
                  </div>
                )}
                {isEditable && (
                  <div className="ml-auto flex w-80 flex-wrap justify-end gap-2">
                    <EditUser user={user} roles={roles} />
                    <DialogButton title={`New password for ${user.name}`} name="New password" look="plain">
                      <ActionForm action={changeUser}>
                        <input type="hidden" name="id" value={user.id} />
                        <p className="text-sm">This makes a new temporary password. {user.name} is logged out everywhere.</p>
                        <FormButtons name="do" value="password">
                          Make new password
                        </FormButtons>
                      </ActionForm>
                    </DialogButton>
                    <ActionForm action={changeUser} className="contents">
                      <input type="hidden" name="id" value={user.id} />
                      <ActionButton look="danger" name="do" value="remove" aria-label={`Remove ${user.name}`} question={`Remove ${user.name}? Their articles stay. This cannot be undone.`}>
                        Remove
                      </ActionButton>
                    </ActionForm>
                  </div>
                )}
              </td>
            </tr>
          );
        })}
      </Table>
    </>
  );
}


// ll 