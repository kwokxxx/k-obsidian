"use client";

import { useEffect, useRef, useState } from "react";
import type { NoteMeta } from "@/lib/shared";
import AskBar from "./AskBar";
import Gallery from "./Gallery";
import GlassNav from "./GlassNav";
import Splash from "./Splash";

export default function HomeShell({
  notes,
  tags,
  sample,
}: {
  notes: NoteMeta[];
  tags: string[];
  sample: boolean;
}) {
  const [tag, setTag] = useState<string | null>(null);
  const [phase, setPhase] = useState<"splash" | "enter">("splash");
  const [showSplash, setShowSplash] = useState(true);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("enter");
      setShowSplash(false);
      return;
    }
    timers.current = [
      window.setTimeout(() => setPhase("enter"), 2950),
      window.setTimeout(() => setShowSplash(false), 3700),
    ];
    return () => timers.current.forEach(clearTimeout);
  }, []);

  function skip() {
    timers.current.forEach(clearTimeout);
    setPhase("enter");
    setShowSplash(false);
  }

  const filtered = tag ? notes.filter((n) => n.tags.includes(tag)) : notes;

  return (
    <div
      className={phase === "splash" ? "is-splash" : "is-enter"}
      style={{ display: "contents" }}
    >
      <GlassNav
        tags={tags}
        active={tag}
        onSelect={setTag}
        count={notes.length}
        sample={sample}
      />
      <Gallery
        key={tag ?? "全部"}
        notes={filtered}
        hold={phase === "splash"}
      />
      <AskBar />
      {showSplash && <Splash onSkip={skip} />}
    </div>
  );
}
