import type { Metadata } from "next";
import { ActionButton, ActionForm } from "@/components/shared/ActionForm";
import { Badge, Card } from "@/components/shared/AdminUi";
import { requireAdmin } from "@/lib/admins";
import { db } from "@/lib/db";
import { setAutoPublish } from "./actions";

export const metadata: Metadata = { title: "Settings" };
// Moves inside this page keep the old view until the new one is ready. For moves from other pages there is loading.tsx.
export const instant = false;

export default async function SettingsPage() {
  await requireAdmin("settings");
  const { data } = await db().from("settings").select("auto_publish").single().throwOnError();
  const isOn = data.auto_publish;

  return (
    <Card
      title="Automatic publishing"
      text={
        isOn
          ? "New headlines from the news portals appear on the site as soon as they are fetched, every 15 minutes."
          : "New headlines from the news portals wait in Drafts until someone publishes them."
      }
      side={<Badge tone={isOn ? "good" : "off"}>{isOn ? "On" : "Off"}</Badge>}
    >
      <ActionForm action={setAutoPublish}>
        <input type="hidden" name="on" value={String(!isOn)} />
        <ActionButton look={isOn ? "plain" : "primary"}>{isOn ? "Turn off" : "Turn on"}</ActionButton>
      </ActionForm>
      <p className="mt-4 text-sm text-muted">Changing this does not touch headlines that are already published or waiting. To stop fetching from an outlet, turn it off under News portals.</p>
    </Card>
  );
}
