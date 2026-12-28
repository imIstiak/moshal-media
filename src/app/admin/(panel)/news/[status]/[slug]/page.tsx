import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ActionButton, ActionForm } from "@/components/shared/ActionForm";
import { Badge, statuses } from "@/components/shared/AdminUi";
import { StoryView } from "@/components/shared/StoryView";
import { requireAdmin } from "@/lib/admins";
import { newsHref, storyId } from "@/lib/article-text";
import { getCategories } from "@/lib/content";
import { readStory } from "@/lib/db";
import { can } from "@/lib/permissions";
import { changeStories } from "../../actions";
import { changesFor } from "../../changes";

export const metadata: Metadata = { title: "Preview" };
// Moves inside this page keep the old view until the new one is ready. For moves from other pages there is loading.tsx.
export const instant = false;

export default async function PreviewPage({ params }: PageProps<"/admin/news/[status]/[slug]">) {
  const [{ role }, { status, slug }] = await Promise.all([requireAdmin(), params]);
  const [story, categories] = await Promise.all([readStory(storyId(slug)), getCategories("en")]);
  if (!story) notFound();
  // After a change it belongs to another list, and the menu should mark that one.
  if (story.status !== status) redirect(`/admin${newsHref(story).replace("/news/", `/news/${story.status}/`)}`);
  const { name, tone } = statuses[story.status];

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        {/* Wide screens have this link in the header. */}
        <Link href={`/admin/news/${status}`} className="text-sm underline underline-offset-4 md:hidden">
          ← {name}
        </Link>
        <Badge tone={tone}>{name}</Badge>
        <ActionForm action={changeStories} className="ml-auto flex flex-wrap items-center justify-end gap-2">
          {story.status !== "draft" && (
            <Link href={newsHref(story)} target="_blank" className="mr-2 text-sm underline underline-offset-4">
              Open on the site ↗
            </Link>
          )}
          {can(role, "news") &&
            changesFor(story.status).map(({ status, name }) => (
              <ActionButton key={status} look={status === "published" ? "primary" : "plain"} name="do" value={`${status}:${story.id}`}>
                {name}
              </ActionButton>
            ))}
          {can(role, "home") && story.status === "published" && (
            <>
              <ActionButton name="do" value={`pin-top:${story.id}`}>
                Pin to top stories
              </ActionButton>
              <ActionButton name="do" value={`pin:${story.id}`}>
                Pin to headlines
              </ActionButton>
            </>
          )}
        </ActionForm>
      </div>
      <div className="border border-amber-200 bg-white px-4 sm:px-8">
        <StoryView locale={story.portal.locale} story={story} category={<p className="label text-muted">{categories.find(({ slug }) => slug === story.section)?.name}</p>} />
      </div>
    </>
  );
}
