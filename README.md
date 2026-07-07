# Lumina

Lumina is a read-only web layer over an Obsidian vault. It indexes your markdown
notes and adds full-text and local semantic search. All editing stays in
Obsidian — Lumina never writes to the vault.

Built with Next.js 15, React 19, and TypeScript.

## Run

```bash
npm install
npm run dev   # http://localhost:3210
```

## Data source

By default Lumina reads the adjacent `../obsidian` directory as the vault.
Frontmatter, `[[wikilinks]]`, and `![[embeds]]` are all supported. If the vault
contains no `.md` files, it falls back to the sample notes in `content/samples/`.

Point it at another vault with an environment variable:

```bash
VAULT_PATH=/path/to/your/vault npm run dev
```

## Search

The search bar runs two engines as you type:

- **Full-text** (`/api/search`) — a lightweight CJK-aware scorer that weights
  title, tags, and body, with matched terms highlighted. No dependencies.
- **Semantic** (`/api/semantic`) — runs `bge-small-zh-v1.5` locally via
  transformers.js; note vectors never leave your machine. The model (~130 MB) is
  downloaded on first use.
  - Downloads go through the `hf-mirror.com` mirror, since `huggingface.co` is
    unreachable in mainland China. Set `HF_ENDPOINT=https://huggingface.co` to
    use Hugging Face directly.
  - Vectors and the model are cached in `.cache/` (gitignored); embeddings are
    recomputed incrementally by content hash.

## Features

- Card gallery, reading view, and tag filtering
- Backlink graph at `/graph` (d3-force layout, Canvas rendering)
- Full-text and local semantic search

## Roadmap

- [ ] Claude API integration — RAG Q&A (the search bar becomes a conversation),
      automatic summaries and tags
- [ ] WebGL transmissive glass (react-three-fiber)
