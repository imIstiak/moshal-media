"use client";

import { ActionButton } from "@/components/shared/ActionForm";

export default function AdminError() {
  return (
    <div role="alert" className="mx-auto max-w-lg p-8 text-center">
      <h2 className="text-lg font-semibold">This page could not be loaded</h2>
      <p className="mt-2 mb-5 text-sm text-muted">The database did not answer. A free Supabase project goes to sleep when it is unused. You can wake it up on supabase.com.</p>
      <form>
        <ActionButton look="primary">Try again</ActionButton>
      </form>
    </div>
  );
}
