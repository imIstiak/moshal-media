import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionButton, ActionForm, ActionSwitch, FormButtons } from "@/components/shared/ActionForm";
import { DialogButton } from "@/components/shared/AdminDialog";
import { Avatar, Badge, Card, field, fieldLabel, ProfileTop, Table, Tabs, time } from "@/components/shared/AdminUi";
import { dictionary } from "@/data/dictionary";
import { getAdmin, getAdmins, MIN_PASSWORD, rolesToGive, type Admin } from "@/lib/admins";
import { photoUrl } from "@/lib/content";
import { db } from "@/lib/db";
import { can, canGrant } from "@/lib/permissions";
import { scopes } from "@/lib/topics";
import { switchPortals } from "../portals/actions";
import { switchAutomatic } from "../topics/actions";
import { AddUser, EditAccount, EditUser } from "../users/UserForms";
import { changePassword, setAutoPublish } from "./actions";



export const metadata: Metadata = { title: "Settings" };
// Moves inside this page keep the old view until the new one is ready. For moves from other pages there is loading.tsx.
export const instant = false;

export default async function SettingsPage({ searchParams }: PageProps<"/admin/settings">) {
  // Not requireAdmin(), which sends people with a temporary password here.
  const [me, { tab }] = await Promise.all([getAdmin(), searchParams]);
  if (!me) redirect("/admin/login");

  // Not in a modal: nothing else can be done before this.
  if (me.must_change_password)
    return (
      <div className="max-w-lg">
        <Card title="Change password" text="You logged in with a temporary password. Choose your own to go on.">
          <ActionForm action={changePassword}>
            <PasswordFields email={me.email} />
            <ActionButton look="primary" className="mt-4">
              Change password
            </ActionButton>
          </ActionForm>
        </Card>
      </div>
    );

  const tabs = [
    { key: "account", name: "My account", Content: Account, isAllowed: true },
    { key: "automation", name: "Automation", Content: Automation, isAllowed: (["settings", "home", "portals"] as const).some((permission) => can(me.role, permission)) },
    { key: "admins", name: "Admins", Content: Admins, isAllowed: can(me.role, "users") },
  ].filter(({ isAllowed }) => isAllowed);
  const open = tabs.find(({ key }) => key === tab) ?? tabs[0];

  return (
    <>
      <Tabs label="Settings" tabs={tabs.map(({ key, name }) => ({ name, href: `/admin/settings?tab=${key}`, isOpen: key === open.key }))} />
      <open.Content key={open.key} me={me} />
    </>
  );
}

const Account = ({ me }: { me: Admin }) => (
  <section className="rise border border-t-0 border-amber-200 bg-white">
    <ProfileTop
      photo={<Avatar name={me.name} photo={me.photo && photoUrl(me.photo)} isLarge />}
      name={me.name}
      email={me.email}
      role={me.role.name}
      added={time(me.created_at)}
    >
      <EditAccount me={me} />
    </ProfileTop>
    <dl className="divide-y divide-amber-200 px-5 text-sm sm:px-6 *:grid *:min-h-14 *:grid-cols-[5rem_1fr_auto] *:items-center *:gap-4 *:py-2.5 sm:*:grid-cols-[10rem_1fr_auto] [&_dd]:wrap-anywhere [&_dt]:text-muted">
      <div>
        <dt>Phone</dt>
        <dd>{me.phone || "–"}</dd>
      </div>
      <div>
        <dt>Address</dt>
        <dd>{me.address || "–"}</dd>
      </div>
      <div>
        <dt>Password</dt>
        <dd aria-label="Hidden">••••••••</dd>
        <dd>
          <DialogButton title="Change password" name="Change" look="plain">
            <ActionForm action={changePassword}>
              <PasswordFields email={me.email} />
              <FormButtons>Change password</FormButtons>
            </ActionForm>
          </DialogButton>
        </dd>
      </div>
    </dl>
  </section>
);

const PasswordFields = ({ email }: { email: string }) => (
  <div className="space-y-4">
    <input type="email" name="email" value={email} readOnly hidden autoComplete="username" />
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

/** Everything that runs by itself, in one place. The pages of the topics and portals have the same switches. */
const Automation = async ({ me: { role } }: { me: Admin }) => {
  const [{ data: settings }, { data: portals }] = await Promise.all([
    db().from("settings").select("auto_publish, auto_bangladesh, auto_world").single().throwOnError(),
    db().from("portals").select("active").overrideTypes<{ active: boolean }[], { merge: false }>().throwOnError(),
  ]);
  const { lists } = dictionary.en.hotTopics;
  const active = portals.filter(({ active }) => active).length;
  const isAnyOff = active < portals.length;

  return (
    <div className="rise">
      <Table head={["What runs automatically", "State", ""]}>
        {can(role, "settings") && (
          <tr className="*:align-middle!">
            <td className="font-medium">Publish fetched news</td>
            <State isOn={settings.auto_publish} />
            <td>
              <ActionForm action={setAutoPublish} className="flex justify-end">
                <input type="hidden" name="on" value={String(!settings.auto_publish)} />
                <ActionSwitch on={settings.auto_publish} aria-label="Publish fetched news" />
              </ActionForm>
            </td>
          </tr>
        )}
        {can(role, "portals") && (
          <tr className="*:align-middle!">
            <td className="font-medium">
              <Link href="/admin/portals" className="hover:underline">
                Fetch news from the portals
              </Link>
            </td>
            <State isOn={active > 0}>
              {active} of {portals.length} feeds on
            </State>
            <td>
              <ActionForm action={switchPortals} className="flex justify-end">
                <input type="hidden" name="active" value={String(isAnyOff)} />
                <ActionSwitch
                  on={!isAnyOff}
                  aria-label="Fetch news from all portals"
                  question={isAnyOff ? "Turn every portal on? Did you check that the terms of use of every outlet allow showing its headlines with a link?" : "Stop fetching from every portal?"}
                />
              </ActionForm>
            </td>
          </tr>
        )}
        {can(role, "home") &&
          scopes.map((scope) => {
            const isOn = settings[`auto_${scope}`];
            return (
              <tr key={scope} className="*:align-middle!">
                <td className="font-medium">
                  <Link href="/admin/topics" className="hover:underline">
                    Find hot topics: {lists[scope]}
                  </Link>
                </td>
                <State isOn={isOn} />
                <td>
                  <ActionForm action={switchAutomatic} className="flex justify-end">
                    <input type="hidden" name="scope" value={scope} />
                    <input type="hidden" name="on" value={String(!isOn)} />
                    <ActionSwitch on={isOn} aria-label={`Find hot topics: ${lists[scope]}`} />
                  </ActionForm>
                </td>
              </tr>
            );
          })}
      </Table>
    </div>
  );
};

const State = ({ isOn, children }: { isOn: boolean; children?: React.ReactNode }) => (
  <td>
    <Badge tone={isOn ? "good" : "off"}>{children ?? (isOn ? "On" : "Off")}</Badge>
  </td>
);

const Admins = async ({ me }: { me: Admin }) => {
  const [admins, roles] = await Promise.all([getAdmins(), rolesToGive(me)]);

  return (
    <div className="rise space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link href="/admin/users" className="text-sm underline underline-offset-4">
          Block or remove admins
        </Link>
        <AddUser title="Add admin" roles={roles} />
      </div>
      <Table head={["Name", "Email", "Role", ""]}>
        {admins.map((admin) => (
          <tr key={admin.id} className="*:align-middle!">
            <td className="font-medium">{admin.name}</td>
            <td>{admin.email}</td>
            <td>
              {admin.role.name} {!admin.active && <Badge tone="bad">Blocked</Badge>}
            </td>
            <td className="text-right">{admin.id === me.id ? <EditAccount me={me} /> : canGrant(me.role, admin.role) && <EditUser user={admin} roles={roles} />}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
};
