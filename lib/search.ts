import { dateLabel, getIndex, plainExcerpt, type RawNote } from "./notes";

export type SearchHit = {
  slug: string;
  title: string;
  snippet: string;
  tags: string[];
  dateLabel: string;
};

const TERM_RE = /[一-鿿㐀-䶿]+|[a-z0-9]+/g;

export function splitTerms(q: string): string[] {
  const terms: string[] = [];
  for (const m of q.toLowerCase().matchAll(TERM_RE)) terms.push(m[0]);
  return terms.slice(0, 8);
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function cleanFragment(s: string): string {
  return s
    .replace(/```[a-z]*/g, " ")
    .replace(/!?\[\[([^\]|]+?)(?:\|([^\]]+))?\]\]/g, (_m, a, b) => b || a)
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*`_~|=-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function markTerms(escaped: string, terms: string[]): string {
  let out = escaped;
  for (const t of terms) {
    if (!t) continue;
    const re = new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    out = out.replace(re, (m) => `<mark>${m}</mark>`);
  }
  return out;
}

function makeSnippet(n: RawNote, pos: number, terms: string[]): string {
  const source =
    pos >= 0
      ? n.body.slice(Math.max(0, pos - 48), pos + 92)
      : plainExcerpt(n.body);
  const cleaned = cleanFragment(source);
  const windowed =
    cleaned.length > 120 ? cleaned.slice(0, 118) + "…" : cleaned;
  return markTerms(escapeHtml((pos >= 0 && pos > 48 ? "…" : "") + windowed), terms);
}

export function searchFullText(q: string, limit = 8): SearchHit[] {
  const idx = getIndex();
  const terms = splitTerms(q);
  if (terms.length === 0) return [];

  const scored: { n: RawNote; score: number; pos: number }[] = [];
  for (const n of idx.notes) {
    const title = n.title.toLowerCase();
    const body = n.body.toLowerCase();
    const tags = n.tags.map((t) => t.toLowerCase());
    let score = 0;
    let found = 0;
    let firstPos = -1;

    for (const t of terms) {
      let s = 0;
      if (title.includes(t)) s += 50 + t.length * 4;
      if (tags.some((x) => x.includes(t))) s += 26;
      let count = 0;
      let p = body.indexOf(t);
      if (p >= 0 && firstPos < 0) firstPos = p;
      while (p >= 0 && count < 5) {
        count++;
        p = body.indexOf(t, p + t.length);
      }
      s += count * (6 + Math.min(6, t.length));
      if (s > 0) found++;
      score += s;
    }

    if (found === 0) continue;
    if (found === terms.length && terms.length > 1) score *= 1.4;
    scored.push({ n, score, pos: firstPos });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ n, pos }) => ({
    slug: n.slug,
    title: n.title,
    snippet: makeSnippet(n, pos, terms),
    tags: n.tags.slice(0, 2),
    dateLabel: dateLabel(n.date),
  }));
}
