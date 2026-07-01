import type { SourceRef, Story } from "@/lib/domain";

import { SourceLink } from "@/components/source-link";

interface StoryDeckProps {
  stories: Story[];
  sources: SourceRef[];
}

export function StoryDeck({ stories, sources }: StoryDeckProps) {
  return (
    <div className="story-deck" aria-label="场边情报卡片">
      {stories.map((story, index) => {
        const source = sources.find((candidate) =>
          story.sourceIds.includes(candidate.id),
        );
        return (
          <article
            className={`story-card ${story.spoilerLevel === "current" ? "spoiler-current" : ""}`}
            key={story.id}
          >
            <div className="story-card-topline">
              <span className="story-index">0{index + 1}</span>
              <span className="eyebrow">{story.type}</span>
            </div>
            <h3>{story.headline}</h3>
            <p>{story.summary}</p>
            <footer>
              {source ? <SourceLink source={source} /> : null}
              <time dateTime={story.verifiedAt}>核验 {story.verifiedAt.slice(5)}</time>
            </footer>
          </article>
        );
      })}
    </div>
  );
}
