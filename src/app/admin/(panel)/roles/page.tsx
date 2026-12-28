import type { Metadata } from "next";
import { ActionButton, ActionForm, ActionSwitch, FormButtons } from "@/components/shared/ActionForm";
import { DialogButton } from "@/components/shared/AdminDialog";
import { field, fieldLabel, Section, Table } from "@/components/shared/AdminUi";
import { requireAdmin } from "@/lib/admins";
import { db } from "@/lib/db";
import { can, canGrant, permissions, type Permission, type Role } from "@/lib/permissions";
import { removeRole, saveRole, switchPermission } from "./actions";

export const metadata: Metadata = { title: "Roles and permissions" };
// Moves inside this page keep the old view until the new one is ready. For moves from other pages there is loading.tsx.
export const instant = false;

const all = Object.keys(permissions) as Permission[];

export default async function RolesPage() {
  const me = await requireAdmin("users");
  const [{ data: roles }, { data: people }] = await Promise.all([
    db().from("roles").select().order("id").overrideTypes<Role[], { merge: false }>().throwOnError(),
    db().from("admins").select("name, role_id").order("created_at").throwOnError(),
  ]);
  const isEditable = (role: Role) => !role.is_owner && canGrant(me.role, role);

  return (
    <>
      <div className="flex justify-end">
        <DialogButton title="Add a role">
          <ActionForm action={saveRole}>
            <NameField />
            <FormButtons>Add role</FormButtons>
          </ActionForm>
        </DialogButton>
      </div>

      <Section title="Roles">
        <Table head={["Role", "People", "May change", ""]}>
          {roles.map((role) => {
            const names = people.filter(({ role_id }) => role_id === role.id).map(({ name }) => name);
            return (
              <tr key={role.id} className="hover:bg-amber-50">
                <td className="min-w-40 font-medium">{role.name}</td>
                <td className="min-w-40">{names.join(", ") || <span className="text-muted">Nobody</span>}</td>
                <td className="min-w-56">
                  {role.is_owner ? "Everything" : all.filter((permission) => can(role, permission)).map((permission) => permissions[permission].name).join(", ") || <span className="text-muted">Nothing, can only look</span>}
                </td>
                <td>
                  {isEditable(role) && (
                    <div className="ml-auto flex w-52 flex-wrap justify-end gap-2">
                      <DialogButton title={`Edit the role ${role.name}`} name="Edit" look="plain">
                        <ActionForm action={saveRole}>
                          <input type="hidden" name="id" value={role.id} />
                          <NameField value={role.name} />
                          <FormButtons>Save changes</FormButtons>
                        </ActionForm>
                      </DialogButton>
                      <ActionForm action={removeRole} className="contents">
                        <input type="hidden" name="id" value={role.id} />
                        <ActionButton look="danger" aria-label={`Delete the role ${role.name}`} question={`Delete the role ${role.name}? This cannot be undone.`}>
                          Delete
                        </ActionButton>
                      </ActionForm>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </Table>
      </Section>

      <Section title="Permissions">
        <Table head={["Permission", ...roles.map(({ name }) => name)]}>
          {all.map((permission) => (
            <tr key={permission} className="hover:bg-amber-50">
              {/* Stays in view on phones, where the roles scroll sideways. */}
              <td className="max-w-80 min-w-44 max-lg:sticky max-lg:left-0 max-lg:z-1 max-lg:bg-white">
                <span className="font-medium">{permissions[permission].name}</span>
                <span className="block text-muted">{permissions[permission].text}</span>
              </td>
              {roles.map((role) => (
                <td key={role.id} className="min-w-32">
                  {isEditable(role) && can(me.role, permission) ? (
                    <ActionForm action={switchPermission}>
                      <input type="hidden" name="id" value={role.id} />
                      <input type="hidden" name="permission" value={permission} />
                      <input type="hidden" name="on" value={String(!can(role, permission))} />
                      <ActionSwitch
                        on={can(role, permission)}
                        aria-label={`${role.name}: ${permissions[permission].name}`}
                        question={role.id === me.role.id && permission === "users" ? "This closes this page for you as well. Continue?" : undefined}
                        className="px-0!"
                      />
                    </ActionForm>
                  ) : (
                    <span role="img" aria-label={`${role.name}: ${can(role, permission) ? "allowed" : "not allowed"}`} className="inline-block py-1.5">
                      {can(role, permission) ? "✓" : "–"}
                    </span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </Table>
      </Section>
    </>
  );
}

const NameField = ({ value }: { value?: string }) => (
  <label className={fieldLabel}>
    Name
    <input name="name" required maxLength={40} defaultValue={value} className={field} />
  </label>
);
