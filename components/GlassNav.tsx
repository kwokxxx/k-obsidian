"use client";

import Link from "next/link";
import { GraphIcon } from "./icons";

export default function GlassNav({
  tags,
  active,
  onSelect,
  count,
  sample,
}: {
  tags: string[];
  active: string | null;
  onSelect: (tag: string | null) => void;
  count: number;
  sample: boolean;
}) {
  return (
    <header className="nav glass--bar">
      <span className="wordmark serif">Lumina</span>
      <span className="nav-sep" aria-hidden="true" />
      <nav style={{ display: "flex", gap: 2 }} aria-label="标签筛选">
        <button
          className={`tab${active === null ? " on" : ""}`}
          onClick={() => onSelect(null)}
        >
          全部
        </button>
        {tags.map((t) => (
          <button
            key={t}
            className={`tab${active === t ? " on" : ""}`}
            onClick={() => onSelect(active === t ? null : t)}
          >
            {t}
          </button>
        ))}
      </nav>
      <span className="nav-count serif">
        {count} 篇
        {sample && <em className="nav-sample">示例</em>}
      </span>
      <Link href="/graph" className="nav-graph" aria-label="关系图谱">
        <GraphIcon />
      </Link>
    </header>
  );
}
