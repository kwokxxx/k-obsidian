import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Ambient from "@/components/Ambient";
import ReaderChrome from "@/components/ReaderChrome";
import { getNotePage } from "@/lib/notes";

export const dynamic = "force-dynamic";

function relFromParams(slug: string[]): string {
  return slug
    .map((s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    })
    .join("/");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = getNotePage(relFromParams(slug));
  return { title: data ? `${data.title} · Lumina` : "Lumina" };
}

export default async function NotePage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const data = getNotePage(relFromParams(slug));
  if (!data) notFound();

  return (
    <main className="reading">
      <Ambient dim />
      <ReaderChrome obsidianUri={data.obsidianUri} />
      <article className="r-panel glass">
        <div className="r-meta label">
          {data.tags.length > 0 && (
            <span className="brass">{data.tags.join(" · ")}</span>
          )}
          <span>{data.dateLabel}</span>
          <span>约 {data.readMin} 分钟</span>
        </div>
        <h1 className="r-title serif">{data.title}</h1>
        <hr className="hairline-hr" />
        <div
          className="prose"
          dangerouslySetInnerHTML={{ __html: data.html }}
        />
        {data.backlinks.length > 0 && (
          <footer className="r-backlinks">
            <div className="label">被引用于</div>
            <div className="r-bl-list">
              {data.backlinks.map((b) => (
                <Link
                  key={b.slug}
                  className="bl-pill"
                  href={
                    "/note/" +
                    b.slug.split("/").map(encodeURIComponent).join("/")
                  }
                >
                  {b.title}
                </Link>
              ))}
            </div>
          </footer>
        )}
      </article>
    </main>
  );
}
