import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminHeader } from "@/components/layouts/AdminHeader";
import { AdminSidebar } from "@/components/layouts/AdminSidebar";
import { Toaster } from "@/components/shared/Toast";
import { getAdmin } from "@/lib/admins";
import { photoUrl } from "@/lib/content";
import { logOut } from "../login/actions";

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-muted">Loading…</p>}>
      <Panel>{children}</Panel>
    </Suspense>
  );
}

const Panel = async ({ children }: { children: React.ReactNode }) => {
  // Each page checks the login again: this layout is not run when moving between pages.
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");

  return (
    <div className="flex">
      <AdminSidebar role={admin.role} />
      <div className="min-w-0 flex-1">
        <AdminHeader name={admin.name} photo={admin.photo && photoUrl(admin.photo)} role={admin.role.name} logOut={logOut} />
        <main className="mx-auto max-w-7xl rise-each space-y-6 p-4 lg:p-8">{children}</main>
      </div>
      <Toaster />
    </div>
  );
};
