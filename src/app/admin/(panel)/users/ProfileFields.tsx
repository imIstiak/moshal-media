"use client";

import { field, fieldLabel, ProfileTop } from "@/components/shared/AdminUi";
import { PhotoField } from "@/components/shared/PhotoField";
import type { Role } from "@/lib/permissions";
import { useState } from "react";

export type Person = { name: string; email: string; phone: string; address: string; role: Role; added: string; /** The address of their photo. */ photo?: string };

/** A profile card to fill in. Its top follows what is typed. Without roles to choose from, it is about the person who is logged in. */
export const ProfileFields = ({ person, roles }: { person?: Person; roles?: Role[] }) => {
  const [name, setName] = useState(person?.name ?? "");
  const [email, setEmail] = useState(person?.email ?? "");
  const [role, setRole] = useState(person?.role ?? roles?.find(({ name }) => name === "Editor") ?? roles?.[0]);

  return (
    <>
      <div className="-mx-5 mb-6 sm:-mx-6">
        <ProfileTop photo={<PhotoField person={name || "+"} current={person?.photo} />} name={name || "New account"} email={email} role={role?.name} added={person?.added} />
      </div>
      {/* The fields keep their own text, not React: the modal compares it with the saved text before it closes. */}
      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <label className={fieldLabel}>
          Name
          <input name="name" required maxLength={80} defaultValue={person?.name} onChange={(event) => setName(event.target.value)} autoComplete="off" className={field} />
        </label>
        <label className={fieldLabel}>
          Email
          <input type="email" name="email" required defaultValue={person?.email} onChange={(event) => setEmail(event.target.value)} autoComplete="off" className={field} />
        </label>
        {!roles && email !== person?.email && (
          <label className={`rise sm:col-span-2 ${fieldLabel}`}>
            Current password, to confirm the new email
            <input type="password" name="current" required autoComplete="current-password" className={field} />
          </label>
        )}
        <label className={fieldLabel}>
          Phone
          <input type="tel" name="phone" maxLength={30} defaultValue={person?.phone} autoComplete="off" className={field} />
        </label>
        {roles && (
          <label className={fieldLabel}>
            Role
            <select name="role" defaultValue={role?.id} onChange={(event) => setRole(roles.find(({ id }) => id === Number(event.target.value)))} className={field}>
              {roles.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className={`${roles ? "sm:col-span-2" : ""} ${fieldLabel}`}>
          Address
          <input name="address" maxLength={300} defaultValue={person?.address} autoComplete="off" className={field} />
        </label>
      </div>
    </>
  );
};
