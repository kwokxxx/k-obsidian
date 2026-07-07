import { marked } from "marked";

marked.setOptions({ gfm: true, breaks: false });

const IMG_RE = /\.(png|jpe?g|webp|gif|svg|avif)$/i;

export type MdContext = {
  resolveNote: (name: string) => string | null;
  resolveAsset: (name: string) => string | null;
};

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function renderMarkdown(body: string, ctx: MdContext): string {
  let src = body;

  src = src.replace(
    /!\[\[([^\]|]+?)(?:\|([^\]]+))?\]\]/g,
    (_m, target: string, alias?: string) => {
      const t = target.trim();
      if (IMG_RE.test(t)) {
        const url = ctx.resolveAsset(t);
        return url
          ? `<img src="${url}" alt="${esc(alias || t)}" loading="lazy" />`
          : `<span class="wl wl--missing">${esc(alias || t)}</span>`;
      }
      const href = ctx.resolveNote(t.replace(/#.*$/, "").trim());
      const label = esc(alias || t);
      return href
        ? `<a class="wl" href="${href}">${label}</a>`
        : `<span class="wl wl--missing">${label}</span>`;
    }
  );

  src = src.replace(
    /(?<!!)\[\[([^\]|]+?)(?:\|([^\]]+))?\]\]/g,
    (_m, target: string, alias?: string) => {
      const clean = target.replace(/#.*$/, "").trim();
      const label = esc(alias || target.trim());
      const href = ctx.resolveNote(clean);
      return href
        ? `<a class="wl" href="${href}">${label}</a>`
        : `<span class="wl wl--missing">${label}</span>`;
    }
  );

  src = src.replace(/==([^=\n]+)==/g, "<mark>$1</mark>");

  return String(marked.parse(src));
}
