# Lumina

Lumina is a read-only web layer over an Obsidian vault. It indexes your markdown
notes and adds full-text and local semantic search. All editing stays in
Obsidian — Lumina never writes to the vault, so your notes remain plain markdown
you fully own.

Built with Next.js 15 (App Router), React 19, and TypeScript. The only runtime
dependencies are `marked` and `gray-matter` (markdown), `d3-force` (graph), and
`@huggingface/transformers` (local embeddings).

## Requirements

- Node.js 18.18+ (20+ recommended)
- An Obsidian vault, or none — Lumina ships with sample notes to try it out

## Run

```bash
npm install
npm run dev      # dev server at http://localhost:3210
```

Other scripts:

```bash
npm run build    # production build
npm run start    # serve the production build
```

The port defaults to `3210` and can be overridden with `PORT`.

## Data source

By default Lumina reads the adjacent `../obsidian` directory as the vault. Point
it at any other vault with an environment variable:

```bash
VAULT_PATH=/path/to/your/vault npm run dev
```

If the resolved vault contains no `.md` files, Lumina falls back to the sample
notes in `content/samples/`, so the app is never empty on first run.

The vault is scanned on demand and held in an in-memory index (file walk →
frontmatter parse → backlink graph), cached briefly so repeated requests are
cheap. There is no database and no build step for your content — drop a note in
the vault and refresh.

### Supported markdown

- YAML frontmatter (`title`, `tags`, `date`, …)
- `[[wikilinks]]` and `[[wikilinks|aliases]]`, resolved to notes when they exist
- `![[embeds]]` for images, served from the vault
- Standard markdown via `marked` (headings, lists, code blocks, tables, …)

## Search

The search bar runs two engines as you type and merges the results:

- **Full-text** (`/api/search`) — a lightweight CJK-aware scorer that weights
  title, tags, and body, ranks by term frequency and match location, and
  highlights matched terms. No external dependencies; fast enough to run on every
  keystroke.
- **Semantic** (`/api/semantic`) — runs the `bge-small-zh-v1.5` embedding model
  locally via transformers.js. Your note vectors never leave the machine. The
  model (~130 MB) is downloaded on first use, then cached.
  - Downloads go through the `hf-mirror.com` mirror, since `huggingface.co` is
    unreachable in mainland China. Set `HF_ENDPOINT=https://huggingface.co` to
    use Hugging Face directly.
  - Each note is embedded from its title, tags, and the first part of its body;
    the query is embedded and ranked by cosine similarity.
  - Vectors and the model are cached in `.cache/` (gitignored). Embeddings are
    recomputed incrementally by content hash, and invalidated wholesale when the
    model or embedding recipe changes.

## Routes

| Route            | What it does                                            |
| ---------------- | ------------------------------------------------------- |
| `/`              | Home — card gallery with tag filtering and search       |
| `/note/[...slug]`| Reading view for a single note, with backlinks          |
| `/graph`         | Backlink graph (d3-force layout, Canvas rendering)       |
| `/api/search`    | Full-text search endpoint (`?q=`)                       |
| `/api/semantic`  | Local semantic search endpoint (`?q=`)                  |
| `/vault/[...p]`  | Serves image assets from the vault (path-traversal safe) |

## Project structure

```
app/
  page.tsx              Home
  note/[...slug]/       Reading view
  graph/                Backlink graph
  api/search/           Full-text search
  api/semantic/         Local semantic search
  vault/[...p]/         Vault asset server
components/             UI (gallery, reader, graph, search bar, …)
lib/
  notes.ts              Vault scan, index, backlinks
  md.ts                 Markdown + wikilink rendering
  search.ts             Full-text scorer
  semantic.ts           Local embeddings + cosine search
  shared.ts             Shared types and helpers
content/samples/        Fallback notes used when the vault is empty
```

## Roadmap

- [ ] Claude API integration — RAG Q&A (the search bar becomes a conversation),
      automatic summaries and tags
- [ ] WebGL transmissive glass (react-three-fiber)

## Notes

Lumina is read-only by design. It never modifies the vault; keep editing in
Obsidian and let Lumina be the reading, searching, and (soon) question-answering
layer on top.
