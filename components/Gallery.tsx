"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { coverBg, noteHref, PALETTES, type NoteMeta } from "@/lib/shared";
import { DiamondIcon } from "./icons";

const pad = (n: number) => String(n).padStart(2, "0");

export default function Gallery({
  notes,
  hold = false,
}: {
  notes: NoteMeta[];
  hold?: boolean;
}) {
  const n = notes.length;
  const [idx, setIdx] = useState(() => Math.min(2, Math.max(0, n - 1)));
  const [compact, setCompact] = useState(false);
  const [intro, setIntro] = useState(true);
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; idx: number; moved: boolean } | null>(null);
  const wheelAcc = useRef(0);
  const wheelAt = useRef(0);
  const idxRef = useRef(idx);
  idxRef.current = idx;
  const router = useRouter();

  const clamp = useCallback(
    (v: number) => Math.max(0, Math.min(n - 1, v)),
    [n]
  );

  useEffect(() => {
    if (hold) return;
    const t = setTimeout(() => setIntro(false), 2100);
    return () => clearTimeout(t);
  }, [hold]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 720px)");
    const upd = () => setCompact(mq.matches);
    upd();
    mq.addEventListener("change", upd);
    return () => mq.removeEventListener("change", upd);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (hold) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowLeft") setIdx((i) => Math.max(0, i - 1));
      else if (e.key === "ArrowRight") setIdx((i) => Math.min(n - 1, i + 1));
      else if (e.key === "Enter") {
        const cur = notes[idxRef.current];
        if (cur) router.push(noteHref(cur.slug));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [n, notes, router, hold]);

  function onPointerDown(e: React.PointerEvent) {
    drag.current = { x: e.clientX, idx: idxRef.current, moved: false };
  }

  function onPointerMove(e: React.PointerEvent) {
    const st = stageRef.current;
    if (st) {
      const r = st.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      st.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      st.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      st.style.setProperty("--rx", `${((0.5 - py) * 3).toFixed(2)}deg`);
      st.style.setProperty("--ry", `${((px - 0.5) * 4).toFixed(2)}deg`);
    }
    const d = drag.current;
    if (d) {
      const dx = e.clientX - d.x;
      if (Math.abs(dx) > 8) d.moved = true;
      const next = clamp(d.idx + Math.round(-dx / (compact ? 130 : 175)));
      if (next !== idxRef.current) setIdx(next);
    }
  }

  function endDrag() {
    setTimeout(() => {
      drag.current = null;
    }, 0);
  }

  function onPointerLeave() {
    endDrag();
    const st = stageRef.current;
    if (st) {
      st.style.setProperty("--rx", "0deg");
      st.style.setProperty("--ry", "0deg");
    }
  }

  function onWheel(e: React.WheelEvent) {
    const delta =
      Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.sign(delta) !== Math.sign(wheelAcc.current)) wheelAcc.current = 0;
    wheelAcc.current += delta;
    const now = Date.now();
    if (now - wheelAt.current < 280) return;
    if (Math.abs(wheelAcc.current) > 42) {
      setIdx((i) => clamp(i + (wheelAcc.current > 0 ? 1 : -1)));
      wheelAt.current = now;
      wheelAcc.current = 0;
    }
  }

  if (n === 0) {
    return (
      <div ref={stageRef} className="stage">
        <div className="g-empty">这个标签下还没有笔记</div>
      </div>
    );
  }

  const gap = compact ? 205 : 312;
  const depth = compact ? 165 : 210;

  return (
    <>
      <div
        ref={stageRef}
        className={`stage${hold ? " stage--hold" : intro ? " stage--intro" : ""}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={onPointerLeave}
        onWheel={onWheel}
        role="listbox"
        aria-label="笔记画廊"
      >
        {notes.map((note, i) => {
          const o = i - idx;
          const a = Math.abs(o);
          if (a > 3) return null;
          const p = PALETTES[note.palette % PALETTES.length];
          return (
            <div
              key={note.slug}
              className="slot"
              style={{
                transform: `translate(-50%, -50%) translateX(${o * gap}px) translateZ(${-a * depth}px) rotateY(${o * -17}deg) scale(${o === 0 ? 1 : a === 1 ? 0.94 : 0.88})`,
                zIndex: 20 - a,
                opacity: a > 2 ? 0 : a === 2 ? 0.3 : a === 1 ? 0.8 : 1,
                filter:
                  a >= 2
                    ? "blur(4px) brightness(0.55)"
                    : a === 1
                      ? "brightness(0.72) saturate(0.9)"
                      : "none",
                pointerEvents: a > 2 ? "none" : "auto",
              }}
            >
              <div
                className={`card glass${o === 0 ? " on" : ""}`}
                style={
                  { "--stagger": `${160 + a * 160}ms` } as React.CSSProperties
                }
                role="option"
                aria-selected={o === 0}
                tabIndex={-1}
                onClick={() => {
                  if (drag.current?.moved) return;
                  if (o === 0) router.push(noteHref(note.slug));
                  else setIdx(i);
                }}
              >
                <div className="cover" style={{ background: coverBg(p) }}>
                  <span className="cover-glyph serif" aria-hidden="true">
                    {note.title.slice(0, 1)}
                  </span>
                  <span className="cover-frame" aria-hidden="true" />
                </div>
                <div className="card-meta label">
                  <span>{note.tags[0] ?? "笔记"}</span>
                  <span className="dot" aria-hidden="true" />
                  <span>{note.dateLabel}</span>
                </div>
                <h3 className="card-title serif">{note.title}</h3>
                <p className="card-excerpt">{note.excerpt}</p>
                <div className="card-foot">
                  <span className="card-links">
                    <DiamondIcon />
                    {note.links} 双链
                  </span>
                  <span className="card-open">阅 读</span>
                </div>
                {o === 0 && <span className="lens" aria-hidden="true" />}
                {o === 0 && <span className="spec" aria-hidden="true" />}
                {o === 0 && (
                  <span className="sheen" aria-hidden="true">
                    <i />
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="g-meta">
        <span className="g-count serif">
          {pad(idx + 1)} <i>/</i> {pad(n)}
        </span>
        <span className="g-track" aria-hidden="true">
          <span
            className="g-thumb"
            style={{ left: n > 1 ? `${(idx / (n - 1)) * 100}%` : "0%" }}
          />
        </span>
        <span className="g-hintline">拖动 · 滚轮 · 方向键浏览 — 回车打开</span>
      </div>
    </>
  );
}
