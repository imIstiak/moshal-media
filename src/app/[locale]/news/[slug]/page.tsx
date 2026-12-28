import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { NewsList } from "@/components/shared/NewsList";
import { StoryView } from "@/components/shared/StoryView";
import { hasLocale } from "@/data/dictionary";
import { newsHref, newsSlug, storyId } from "@/lib/article-text";
import { getCategories, getStory } from "@/lib/content";

// The whole page depends on its address, so a click waits for it instead of flashing an empty page.
export const instant = false;
// Kept after the first visit. This also gives unknown addresses a real 404 status.
export const ensureStatic = "navigation";

// Stories come and go all day, so none is built ahead of time. The build needs at least one address.
export const generateStaticParams = () => [{ slug: "none" }];

const load = async (params: PageProps<"/[locale]/news/[slug]">["params"]) => {
  const { locale, slug: encoded } = await params;
  if (!hasLocale(locale)) notFound();
  const slug = decodeURIComponent(encoded);
  const story = await getStory(storyId(slug));
  if (!story) notFound();
  // The outlet reworded its headline, or someone wrote their own words before the number.
  if (slug !== newsSlug(story)) redirect(newsHref(story));
  return { locale, story };
};

export async function generateMetadata({ params }: PageProps<"/[locale]/news/[slug]">): Promise<Metadata> {
  const { story } = await load(params);
  return { title: story.title, description: story.summary.replace(/\s+/g, " ").slice(0, 200) || undefined };
}

export default async function StoryPage({ params }: PageProps<"/[locale]/news/[slug]">) {
  const { locale, story } = await load(params);
  const category = (await getCategories(locale)).find(({ slug }) => slug === story.section);

  return (
    <div className="wrap">
      <StoryView
        locale={locale}
        story={story}
        category={
          category && (
            <Link href={`/category/${category.slug}`} className="label highlight">
              {category.name}
            </Link>
          )
        }
      />
      <NewsList locale={locale} section={story.section} count={6} skip={[story.id]} />
    </div>
  );
}
