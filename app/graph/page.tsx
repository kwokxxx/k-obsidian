import type { Metadata } from "next";
import Ambient from "@/components/Ambient";
import GraphView from "@/components/GraphView";
import ReaderChrome from "@/components/ReaderChrome";
import { getGraphData } from "@/lib/notes";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "关系图谱 · Lumina" };

export default async function GraphPage() {
  const { nodes, edges } = getGraphData();
  return (
    <main className="graph-page">
      <Ambient dim />
      <ReaderChrome obsidianUri={null} />
      <GraphView nodes={nodes} edges={edges} />
      {edges.length === 0 && (
        <div className="g-empty">笔记之间还没有双链</div>
      )}
      <div className="graph-meta">
        <span className="label">
          {nodes.length} 篇 · {edges.length} 条双链
        </span>
        <span className="g-hintline">拖动节点 · 滚轮缩放 · 点击打开笔记</span>
      </div>
    </main>
  );
}
