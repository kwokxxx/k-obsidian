import fs from "node:fs";
import path from "node:path";
import {
  getIndex,
  hashStr,
  plainExcerpt,
  type RawNote,
} from "./notes";

const MODEL = "Xenova/bge-small-zh-v1.5";
const DTYPE = "fp32";
// 任一影响向量的因素变动都要让缓存失效：模型、精度、文本配方。
const EMBED_VERSION = `${MODEL}|${DTYPE}|v2-title2-tags-400`;
const CACHE_FILE = path.join(process.cwd(), ".cache", "embeddings.json");
const MODEL_DIR = path.join(process.cwd(), ".cache", "models");

// huggingface.co 在国内不可达，默认走镜像；可用 HF_ENDPOINT 覆盖。
const HF_ENDPOINT = process.env.HF_ENDPOINT ?? "https://hf-mirror.com";

export type SemanticHit = {
  slug: string;
  title: string;
  excerpt: string;
  score: number;
};

/* eslint-disable @typescript-eslint/no-explicit-any */
let pipePromise: Promise<any> | null = null;

async function getPipe(): Promise<any> {
  if (!pipePromise) {
    pipePromise = (async () => {
      const { pipeline, env } = await import("@huggingface/transformers");
      env.remoteHost = HF_ENDPOINT;
      env.cacheDir = MODEL_DIR;
      return pipeline("feature-extraction", MODEL, { dtype: DTYPE });
    })().catch((err) => {
      pipePromise = null;
      throw err;
    });
  }
  return pipePromise;
}

const vectors = new Map<string, { h: number; v: Float32Array }>();
let cacheLoaded = false;

function loadCache(): void {
  if (cacheLoaded) return;
  cacheLoaded = true;
  try {
    const j = JSON.parse(fs.readFileSync(CACHE_FILE, "utf8"));
    if (j.version !== EMBED_VERSION) return;
    for (const [slug, it] of Object.entries<any>(j.items)) {
      vectors.set(slug, { h: it.h, v: Float32Array.from(it.v) });
    }
  } catch {}
}

function saveCache(): void {
  try {
    fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
    fs.writeFileSync(
      CACHE_FILE,
      JSON.stringify({
        version: EMBED_VERSION,
        items: Object.fromEntries(
          [...vectors].map(([s, x]) => [
            s,
            { h: x.h, v: [...x.v].map((n) => +n.toFixed(6)) },
          ])
        ),
      })
    );
  } catch {}
}

function docBody(body: string): string {
  return body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!?\[\[([^\]|]+?)(?:\|([^\]]+))?\]\]/g, (_m, a, b) => b || a)
    .replace(/[#>*`_~|=[\]-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// 标题重复一次做主题锚定，标签是强主题信号，正文取前 400 字。
function noteText(n: RawNote): string {
  return (
    n.title + "。" + n.title + "。" + n.tags.join(" ") + "。" + docBody(n.body).slice(0, 400)
  );
}

async function embed(texts: string[]): Promise<Float32Array[]> {
  const pipe = await getPipe();
  const out = await pipe(texts, { pooling: "mean", normalize: true });
  const dims: number[] = out.dims;
  const d = dims[dims.length - 1];
  const data: Float32Array = out.data;
  const res: Float32Array[] = [];
  for (let i = 0; i < texts.length; i++) {
    res.push(new Float32Array(data.slice(i * d, (i + 1) * d)));
  }
  return res;
}

export async function searchSemantic(
  q: string,
  limit = 5
): Promise<SemanticHit[]> {
  loadCache();
  const idx = getIndex();

  const need: RawNote[] = [];
  const live = new Set<string>();
  for (const n of idx.notes) {
    live.add(n.slug);
    const h = hashStr(noteText(n));
    const cur = vectors.get(n.slug);
    if (!cur || cur.h !== h) need.push(n);
  }
  for (const k of [...vectors.keys()]) {
    if (!live.has(k)) vectors.delete(k);
  }
  if (need.length > 0) {
    const batch = need.slice(0, 64);
    const vs = await embed(batch.map(noteText));
    batch.forEach((n, i) =>
      vectors.set(n.slug, { h: hashStr(noteText(n)), v: vs[i] })
    );
    saveCache();
  }

  const [qv] = await embed([q]);
  const scored: { n: RawNote; score: number }[] = [];
  for (const n of idx.notes) {
    const e = vectors.get(n.slug);
    if (!e || e.v.length !== qv.length) continue;
    let dot = 0;
    for (let i = 0; i < qv.length; i++) dot += qv[i] * e.v[i];
    scored.push({ n, score: dot });
  }
  scored.sort((a, b) => b.score - a.score);

  return scored
    .slice(0, limit)
    .filter((x) => x.score > 0.36)
    .map((x) => ({
      slug: x.n.slug,
      title: x.n.title,
      excerpt: plainExcerpt(x.n.body).slice(0, 64),
      score: Math.round(x.score * 100) / 100,
    }));
}
