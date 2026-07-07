"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftIcon } from "./icons";

export default function ReaderChrome({
  obsidianUri,
}: {
  obsidianUri: string | null;
}) {
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.push("/");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  return (
    <div className="r-chrome">
      <Link href="/" className="back-pill glass--bar" aria-label="返回画廊">
        <ArrowLeftIcon />
        <span>画 廊</span>
      </Link>
      {obsidianUri && (
        <a className="obs-pill glass--bar" href={obsidianUri}>
          在 OBSIDIAN 打开
        </a>
      )}
    </div>
  );
}
