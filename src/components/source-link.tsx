import type { SourceRef } from "@/lib/domain";

export function SourceLink({ source }: { source: SourceRef }) {
  return (
    <a
      className="source-link"
      href={source.url}
      target="_blank"
      rel="noreferrer"
    >
      <span className="source-grade">{source.grade}</span>
      {source.publisher}
      <span aria-hidden="true">↗</span>
    </a>
  );
}
