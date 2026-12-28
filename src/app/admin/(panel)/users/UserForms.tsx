import { ActionForm, FormButtons } from "@/components/shared/ActionForm";
import { DialogButton } from "@/components/shared/AdminDialog";
import { time } from "@/components/shared/AdminUi";
import type { Admin } from "@/lib/admins";
import { photoUrl } from "@/lib/content";
import type { Role } from "@/lib/permissions";
import { changeAccount } from "../settings/actions";
import { addUser, changeUser } from "./actions";
import { ProfileFields, type Person } from "./ProfileFields";

const toPerson = ({ name, email, phone, address, role, photo, created_at }: Admin): Person => ({
  name,
  email,
  phone,
  address,
  role,
  photo: photo ? photoUrl(photo) : undefined,
  added: time(created_at),
});

/** The button that gives someone access to the dashboard. */
export const AddUser = ({ title, roles }: { title: string; roles: Role[] }) => (
  <DialogButton title={title}>
    <ActionForm action={addUser}>
      <ProfileFields roles={roles} />
      <FormButtons>{title}</FormButtons>
    </ActionForm>
  </DialogButton>
);

export const EditUser = ({ user, roles }: { user: Admin; roles: Role[] }) => (
  <DialogButton title={`Edit ${user.name}`} name="Edit" look="plain">
    <ActionForm action={changeUser}>
      <input type="hidden" name="id" value={user.id} />
      <ProfileFields person={toPerson(user)} roles={roles} />
      <FormButtons name="do" value="save">
        Save changes
      </FormButtons>
    </ActionForm>
  </DialogButton>
);

/** For the person who is logged in. Nobody can change their own role. */
export const EditAccount = ({ me }: { me: Admin }) => (
  <DialogButton title="Edit your account" name="Edit" look="plain">
    <ActionForm action={changeAccount}>
      <ProfileFields person={toPerson(me)} />
      <FormButtons>Save changes</FormButtons>
    </ActionForm>
  </DialogButton>
);
