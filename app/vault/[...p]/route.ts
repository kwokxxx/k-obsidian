import fs from "node:fs";
import path from "node:path";
import { getVaultRoot } from "@/lib/notes";

const TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
};

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ p: string[] }> }
) {
  const { p } = await ctx.params;
  const rel = p
    .map((s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    })
    .join("/");

  const root = getVaultRoot();
  const abs = path.resolve(root, rel);
  if (abs !== root && !abs.startsWith(root + path.sep)) {
    return new Response("forbidden", { status: 403 });
  }

  const type = TYPES[path.extname(abs).toLowerCase()];
  if (!type || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
    return new Response("not found", { status: 404 });
  }

  return new Response(new Uint8Array(fs.readFileSync(abs)), {
    headers: { "content-type": type, "cache-control": "public, max-age=120" },
  });
}
