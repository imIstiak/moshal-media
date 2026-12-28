import type { Metadata } from "next";
import { ActionButton, ActionForm, ActionSwitch } from "@/components/shared/ActionForm";
import { Card, field, fieldLabel, Section, Table } from "@/components/shared/AdminUi";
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
      <Card title="Add a role" text="A new role can only look. Then switch on what it may change.">
        <ActionForm action={saveRole} clear className="flex max-w-2xl flex-wrap items-end gap-3">
          <label className={`grow ${fieldLabel}`}>
            Name
            <input name="name" required maxLength={40} className={field} />
          </label>
          <ActionButton look="primary" className="py-2!">
            Add role
          </ActionButton>
        </ActionForm>
      </Card>

      <Section title="Roles">
        <Table head={["Role", "People", "May change", ""]}>
          {roles.map((role) => {
            const names = people.filter(({ role_id }) => role_id === role.id).map(({ name }) => name);
            return (
              <tr key={role.id} className="hover:bg-black/2">
                <td className="min-w-76">
                  {isEditable(role) ? (
                    <ActionForm action={saveRole} className="flex flex-wrap gap-2">
                      <input type="hidden" name="id" value={role.id} />
                      <input name="name" required maxLength={40} defaultValue={role.name} aria-label={`Name of the role ${role.name}`} className={`${field} mt-0! w-44! py-1.5!`} />
                      <ActionButton aria-label={`Rename the role ${role.name}`}>Rename</ActionButton>
                    </ActionForm>
                  ) : (
                    <span className="block py-1.5 font-medium">{role.name}</span>
                  )}
                </td>
                <td className="min-w-40 py-4.5!">{names.join(", ") || <span className="text-muted">Nobody</span>}</td>
                <td className="min-w-56 py-4.5!">
                  {role.is_owner ? "Everything" : all.filter((permission) => can(role, permission)).map((permission) => permissions[permission].name).join(", ") || <span className="text-muted">Nothing, can only look</span>}
                </td>
                <td>
                  {isEditable(role) && (
                    <ActionForm action={removeRole} className="ml-auto flex w-52 flex-wrap justify-end">
                      <input type="hidden" name="id" value={role.id} />
                      <ActionButton look="danger" aria-label={`Delete the role ${role.name}`} question={`Delete the role ${role.name}?`}>
                        Delete
                      </ActionButton>
                    </ActionForm>
                  )}
                </td>
              </tr>
            );
          })}
        </Table>
      </Section>

      <Section title="Permissions" text="Everyone who can log in may look at the news, articles, portals, categories and home page. These switches decide what they may change, and work at once.">
        <Table head={["Permission", ...roles.map(({ name }) => name)]}>
          {all.map((permission) => (
            <tr key={permission} className="hover:bg-black/2">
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
