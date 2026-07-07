import { NextRequest } from "next/server";
import { searchSemantic } from "@/lib/semantic";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim();
  if (!q) return Response.json({ hits: [] });
  try {
    const hits = await searchSemantic(q);
    return Response.json({ hits });
  } catch {
    return Response.json({ hits: [], error: "model-unavailable" });
  }
}
