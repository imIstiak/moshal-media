import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ActionButton, ActionForm } from "@/components/shared/ActionForm";
import { DialogButton } from "@/components/shared/AdminDialog";
import { Courtesy } from "@/components/shared/Courtesy";
import { dictionary } from "@/data/dictionary";
import { getAdmin, MIN_PASSWORD } from "@/lib/admins";
import { isDatabaseSet } from "@/lib/db";
import { hasOwner } from "@/lib/setup";
import { createOwner, logIn } from "./actions";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh text-ink max-lg:grid-rows-[14rem_1fr] lg:grid-cols-2">
      <div className="relative">
        <Image
          src="https://images.unsplash.com/photo-1534269534037-06642af041d7?w=1600&q=60&auto=format"
          alt=""
          fill
          preload
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover object-[50%_45%]"
        />
        <Courtesy>{dictionary.en.courtesy("Javardh, Unsplash")}</Courtesy>
      </div>
      <div className="flex flex-col p-6 sm:p-10">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- a tiny file that needs no resizing */}
            <img src="/brand/torch.png" alt="" className="h-9 w-auto" />
            <span className="font-display text-2xl font-bold">MOŞAAL</span>
          </span>
          <Link href="/" className="text-sm tracking-wide uppercase underline-offset-6 hover:underline">
            ← Go to home
          </Link>
        </div>
        <div className="m-auto w-full max-w-md py-12">
          <Suspense fallback={<Welcome />}>
            <Content />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

const Welcome = ({ isFirst }: { isFirst?: boolean }) => (
  <>
    <p className="label text-muted">{isFirst ? "First set-up" : "Your account"}</p>
    <h1 className="mt-4 font-display text-5xl leading-tight sm:text-6xl">{isFirst ? "Welcome" : "Welcome back"}</h1>
    <p className="mt-4 tracking-wide text-muted">{isFirst ? "Create the first owner of the dashboard." : "Log in to manage the news, portals and home page."}</p>
  </>
);

const Line = ({ label, ...props }: React.ComponentProps<"input"> & { label: string }) => (
  <label className="block text-xs tracking-[0.18em] text-muted uppercase">
    {label}
    <input
      required
      {...props}
      // The inner shadow covers the blue that browsers give to saved logins.
      className="mt-1 block w-full border-b border-bronze/60 bg-transparent py-3 text-base tracking-normal text-ink normal-case outline-hidden transition duration-300 placeholder:text-muted/70 autofill:shadow-[inset_0_0_0_5rem_var(--color-amber-50)] focus:border-ink"
    />
  </label>
);

const Content = async () => {
  if (!isDatabaseSet()) return <p>Not set up yet. The site needs SUPABASE_URL, SUPABASE_SECRET_KEY and ADMIN_PASSWORD. The README explains how.</p>;
  if (await getAdmin()) redirect("/admin");

  const isFirst = !(await hasOwner());

  return (
    <>
      <Welcome isFirst={isFirst} />
      <ActionForm action={isFirst ? createOwner : logIn} className="mt-10 space-y-7">
        {isFirst && (
          <>
            <Line label="Setup password" type="password" name="setup" autoComplete="off" placeholder="The ADMIN_PASSWORD of this site" />
            <Line label="Your name" name="name" maxLength={80} autoComplete="name" placeholder="Your name" />
          </>
        )}
        <Line label="Email" type="email" name="email" autoComplete="username" placeholder="you@example.com" />
        <Line
          label={isFirst ? "New password" : "Password"}
          type="password"
          name="password"
          minLength={isFirst ? MIN_PASSWORD : undefined}
          autoComplete={isFirst ? "new-password" : "current-password"}
          placeholder={isFirst ? `At least ${MIN_PASSWORD} characters` : "Your password"}
        />
        <ActionButton look="dark" className="w-full py-4! tracking-wide uppercase">
          {isFirst ? "Create owner" : "Log in"}
        </ActionButton>
      </ActionForm>
      {!isFirst && (
        <div className="text-right">
          <DialogButton title="Forgot password" look="link">
            <p className="text-sm">Ask an owner of the dashboard. On the page “Users”, they can give you a new password.</p>
          </DialogButton>
        </div>
      )}
    </>
  );
};
