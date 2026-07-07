"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { noteHref } from "@/lib/shared";
import { ArrowUpIcon, SparkIcon } from "./icons";

type Hit = {
  slug: string;
  title: string;
  snippet: string;
  tags: string[];
  dateLabel: string;
};

type Sem = {
  slug: string;
  title: string;
  excerpt: string;
  score: number;
};

export default function AskBar() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [hits, setHits] = useState<Hit[]>([]);
  const [sem, setSem] = useState<Sem[] | null>(null);
  const [semErr, setSemErr] = useState(false);
  const [sel, setSel] = useState(0);
  const [miss, setMiss] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const seq = useRef(0);
  const router = useRouter();

  const semShown = (sem ?? []).filter(
    (s) => !hits.some((h) => h.slug === s.slug)
  );
  const combined = [
    ...hits.map((h) => h.slug),
    ...semShown.map((s) => s.slug),
  ];

  useEffect(() => {
    const s = q.trim();
    if (!s) {
      setOpen(false);
      setHits([]);
      setSem(null);
      return;
    }
    const my = ++seq.current;
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(s)}`)
        .then((r) => r.json())
        .then((j) => {
          if (seq.current !== my) return;
          setHits(j.hits ?? []);
          setSel(0);
          setOpen(true);
        })
        .catch(() => {});
      if (s.length >= 2) {
        setSem(null);
        setSemErr(false);
        fetch(`/api/semantic?q=${encodeURIComponent(s)}`)
          .then((r) => r.json())
          .then((j) => {
            if (seq.current !== my) return;
            setSem(j.hits ?? []);
            setSemErr(Boolean(j.error));
          })
          .catch(() => {
            if (seq.current === my) {
              setSem([]);
              setSemErr(true);
            }
          });
      } else {
        setSem([]);
      }
    }, 260);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    function onDown(e: PointerEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, []);

  function openSlug(slug: string) {
    setOpen(false);
    router.push(noteHref(slug));
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!open || combined.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSel((i) => (i + 1) % combined.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSel((i) => (i - 1 + combined.length) % combined.length);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (open && combined.length > 0) {
      openSlug(combined[Math.min(sel, combined.length - 1)]);
    } else if (q.trim()) {
      setMiss(true);
      setTimeout(() => setMiss(false), 1600);
    }
  }

  return (
    <div className="ask-wrap" ref={wrapRef}>
      {open && (
        <div className="ask-panel glass" role="listbox" aria-label="检索结果">
          {hits.length > 0 && (
            <div className="ask-sec label">匹 配 · {hits.length}</div>
          )}
          {hits.map((h, i) => (
            <button
              key={h.slug}
              className={`ask-row${sel === i ? " sel" : ""}`}
              onPointerEnter={() => setSel(i)}
              onClick={() => openSlug(h.slug)}
              role="option"
              aria-selected={sel === i}
            >
              <span className="ask-row-title serif">{h.title}</span>
              <span
                className="ask-row-snippet"
                dangerouslySetInnerHTML={{ __html: h.snippet }}
              />
              <span className="ask-row-meta label">
                {h.tags[0] ?? "笔记"} · {h.dateLabel}
              </span>
            </button>
          ))}
          {hits.length === 0 && (
            <div className="ask-none">没有字面匹配，看看下面的语义结果</div>
          )}
          <div className="ask-sec label">
            相 关{sem === null && <i className="ask-pulse" aria-hidden="true" />}
          </div>
          {sem === null && (
            <div className="ask-none">语义引擎思考中…（首次需加载模型）</div>
          )}
          {sem !== null && semErr && (
            <div className="ask-none">语义引擎暂不可用（首次使用需联网下载模型）</div>
          )}
          {sem !== null && !semErr && semShown.length === 0 && (
            <div className="ask-none">没有更多语义相关的笔记</div>
          )}
          {semShown.map((s, j) => {
            const i = hits.length + j;
            return (
              <button
                key={s.slug}
                className={`ask-row${sel === i ? " sel" : ""}`}
                onPointerEnter={() => setSel(i)}
                onClick={() => openSlug(s.slug)}
                role="option"
                aria-selected={sel === i}
              >
                <span className="ask-row-title serif">{s.title}</span>
                <span className="ask-row-snippet">{s.excerpt}…</span>
                <span className="ask-row-meta label">
                  <span className="ask-score">≈ {Math.round(s.score * 100)}%</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
      <form
        className={`askbar glass--bar${miss ? " askbar--miss" : ""}`}
        onSubmit={submit}
      >
        <SparkIcon />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => {
            if (q.trim() && (hits.length > 0 || sem !== null)) setOpen(true);
          }}
          placeholder="检索你的知识库…（全文 + 语义）"
          aria-label="检索知识库"
          spellCheck={false}
        />
        {miss && <span className="askbar-hint">没有找到相关笔记</span>}
        <button className="orb" type="submit" aria-label="检索">
          <ArrowUpIcon />
        </button>
      </form>
    </div>
  );
}
