import { useRef } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useCountUp } from "@/lib/smoothScroll";
import { useHeadingReveals } from "@/lib/headings";
import { stories } from "@/stories";
import { StoryBody, headingsOf } from "@/components/StoryBody";
import { StoryIndex } from "@/components/StoryIndex";

export default function Story() {
  const { id } = useParams();
  const ref = useRef(null);
  const articleRef = useRef(null);
  useCountUp(ref);
  useHeadingReveals(ref);
  const story = stories[Number(id) - 1];
  const headings = story ? headingsOf(story.body) : [];
  if (!story) return <Navigate to="/" replace />;
  const PREFIX = "Museum of Failures:";
  const kicker = story.title.startsWith(PREFIX) ? PREFIX : "";
  const heading = kicker ? story.title.slice(PREFIX.length).trim() : story.title;
  return (
    <main ref={ref} data-testid={`story-page-${id}`} className="section story-page">
      <aside className="story-aside"><StoryIndex headings={headings} articleRef={articleRef} /></aside>
      <article ref={articleRef} className="story-article">
        <span className="mono section-index" data-testid="story-exhibit-no">Exhibit {String(id).padStart(2, "0")}</span>
        <h1 data-testid="story-title" className="section-title story-title">
          {kicker && <span className="story-kicker">{kicker}</span>}
          {heading}
        </h1>
        <div data-testid="story-role" className="role-box mt-12">
          <strong>My role:</strong> {story.role}
        </div>
        <StoryBody body={story.body} />
      </article>
    </main>
  );
}
