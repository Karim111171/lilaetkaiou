import { notFound } from "next/navigation";
import { STORIES } from "../../../lib/stories";
import Reader from "./Reader";

export const dynamicParams = false;

export function generateStaticParams() {
  return STORIES.map((story) => ({ id: story.id }));
}

export default function StoryPage({ params }: { params: { id: string } }) {
  const story = STORIES.find((s) => s.id === params.id);
  if (!story) notFound();

  return <Reader story={story} />;
}
