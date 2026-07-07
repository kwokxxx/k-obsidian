import { NextRequest } from "next/server";
import { searchFullText } from "@/lib/search";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim();
  return Response.json({ hits: q ? searchFullText(q) : [] });
}
