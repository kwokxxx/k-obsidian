"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
} from "d3-force";
import {
  noteHref,
  PALETTES,
  type GraphEdgeDTO,
  type GraphNodeDTO,
} from "@/lib/shared";

type SimNode = GraphNodeDTO & {
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
  r: number;
};

type SimLink = { source: SimNode; target: SimNode };

export default function GraphView({
  nodes,
  edges,
}: {
  nodes: GraphNodeDTO[];
  edges: GraphEdgeDTO[];
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const router = useRouter();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || nodes.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let W = 0;
    let H = 0;
    function resize() {
      if (!canvas) return;
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    }
    resize();
    window.addEventListener("resize", resize);

    const simNodes: SimNode[] = nodes.map((n) => ({
      ...n,
      x: 0,
      y: 0,
      r: 5 + Math.min(9, n.deg * 1.7),
    }));
    const byId = new Map(simNodes.map((n) => [n.slug, n]));
    const simLinks: SimLink[] = edges
      .filter((e) => byId.has(e.s) && byId.has(e.t))
      .map((e) => ({ source: byId.get(e.s)!, target: byId.get(e.t)! }));

    const nb = new Map<string, Set<string>>();
    const nbOf = (s: string) => {
      if (!nb.has(s)) nb.set(s, new Set());
      return nb.get(s)!;
    };
    for (const l of simLinks) {
      nbOf(l.source.slug).add(l.target.slug);
      nbOf(l.target.slug).add(l.source.slug);
    }

    /* eslint-disable @typescript-eslint/no-explicit-any */
    const sim = forceSimulation(simNodes as any)
      .force(
        "link",
        forceLink(simLinks as any)
          .id((d: any) => d.slug)
          .distance(115)
          .strength(0.5)
      )
      .force("charge", forceManyBody().strength(-270))
      .force("center", forceCenter(0, 0))
      .force("collide", forceCollide((d: any) => d.r + 32))
      .alphaDecay(0.028)
      .stop();

    sim.alpha(1);
    for (let i = 0; i < 90; i++) sim.tick();

    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      maxY = -Infinity;
    for (const n of simNodes) {
      minX = Math.min(minX, n.x);
      maxX = Math.max(maxX, n.x);
      minY = Math.min(minY, n.y);
      maxY = Math.max(maxY, n.y);
    }
    const span = Math.max(maxX - minX, maxY - minY) + 260;
    let k = Math.min(1.3, Math.max(0.35, Math.min(W, H) / span));
    let tx = 0;
    let ty = 0;

    const toWorld = (sx: number, sy: number) => ({
      x: (sx - W / 2 - tx) / k,
      y: (sy - H / 2 - ty) / k,
    });

    let hover: SimNode | null = null;
    let dragNode: SimNode | null = null;
    let panning = false;
    let moved = 0;
    let lastX = 0;
    let lastY = 0;

    function hitTest(sx: number, sy: number): SimNode | null {
      const w = toWorld(sx, sy);
      let best: SimNode | null = null;
      let bd = Infinity;
      for (const n of simNodes) {
        const d = Math.hypot(n.x - w.x, n.y - w.y);
        if (d < Math.max(14 / k, n.r + 7) && d < bd) {
          bd = d;
          best = n;
        }
      }
      return best;
    }

    function pos(e: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      return { sx: e.clientX - rect.left, sy: e.clientY - rect.top };
    }

    function onDown(e: PointerEvent) {
      const { sx, sy } = pos(e);
      moved = 0;
      lastX = sx;
      lastY = sy;
      const hit = hitTest(sx, sy);
      if (hit) {
        dragNode = hit;
        hit.fx = hit.x;
        hit.fy = hit.y;
        sim.alphaTarget(0.22).restart();
      } else {
        panning = true;
      }
      try {
        canvas!.setPointerCapture(e.pointerId);
      } catch {}
    }

    function onMove(e: PointerEvent) {
      const { sx, sy } = pos(e);
      moved += Math.abs(sx - lastX) + Math.abs(sy - lastY);
      if (dragNode) {
        const w = toWorld(sx, sy);
        dragNode.fx = w.x;
        dragNode.fy = w.y;
      } else if (panning) {
        tx += sx - lastX;
        ty += sy - lastY;
      } else {
        hover = hitTest(sx, sy);
        canvas!.style.cursor = hover ? "pointer" : "grab";
      }
      lastX = sx;
      lastY = sy;
    }

    function onUp() {
      if (dragNode) {
        const n = dragNode;
        dragNode = null;
        n.fx = null;
        n.fy = null;
        sim.alphaTarget(0);
        if (moved < 6) router.push(noteHref(n.slug));
      }
      panning = false;
    }

    function onLeave() {
      if (!dragNode) hover = null;
      panning = false;
    }

    function onWheel(e: WheelEvent) {
      e.preventDefault();
      const rect = canvas!.getBoundingClientRect();
      const cx = e.clientX - rect.left - W / 2 - tx;
      const cy = e.clientY - rect.top - H / 2 - ty;
      const nk = Math.min(3, Math.max(0.3, k * Math.exp(-e.deltaY * 0.0012)));
      const f = nk / k;
      tx -= cx * (f - 1);
      ty -= cy * (f - 1);
      k = nk;
    }

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    const born = performance.now();
    let raf = 0;

    function draw(now: number) {
      raf = requestAnimationFrame(draw);
      if (!ctx) return;
      if (sim.alpha() > 0.004) sim.tick();

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.setTransform(
        dpr * k,
        0,
        0,
        dpr * k,
        dpr * (W / 2 + tx),
        dpr * (H / 2 + ty)
      );

      const appear = Math.min(1, (now - born) / 900);
      const focus = hover ? (nb.get(hover.slug) ?? new Set()) : null;

      for (const l of simLinks) {
        const on = hover !== null && (l.source === hover || l.target === hover);
        ctx.strokeStyle = on
          ? "rgba(201, 177, 126, 0.55)"
          : hover
            ? "rgba(236, 231, 219, 0.05)"
            : "rgba(236, 231, 219, 0.13)";
        ctx.lineWidth = (on ? 1.4 : 1) / k;
        ctx.globalAlpha = appear;
        ctx.beginPath();
        ctx.moveTo(l.source.x, l.source.y);
        ctx.lineTo(l.target.x, l.target.y);
        ctx.stroke();
      }

      for (let i = 0; i < simNodes.length; i++) {
        const n = simNodes[i];
        const isHover = n === hover;
        const dimmed =
          hover !== null && !isHover && !(focus && focus.has(n.slug));
        const a = appear * (dimmed ? 0.22 : 1);
        const breathe = 1 + 0.05 * Math.sin(now / 1400 + i * 1.7);
        const glowR = n.r * 3.4 * breathe * (isHover ? 1.3 : 1);
        const p = PALETTES[n.palette % PALETTES.length];

        ctx.globalAlpha = a;
        const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, glowR);
        g.addColorStop(0, p.glow);
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(n.x, n.y, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = isHover ? "#f6efdd" : "rgba(240, 234, 222, 0.92)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * (isHover ? 1.12 : 1), 0, Math.PI * 2);
        ctx.fill();

        if (isHover) {
          ctx.strokeStyle = "rgba(201, 177, 126, 0.9)";
          ctx.lineWidth = 1.2 / k;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r + 6 / k, 0, Math.PI * 2);
          ctx.stroke();
        }

        if (k > 0.5 || isHover) {
          ctx.font = `${(11.5 / k).toFixed(2)}px -apple-system, "PingFang SC", sans-serif`;
          ctx.textAlign = "center";
          ctx.fillStyle = isHover
            ? "rgba(240, 234, 222, 0.95)"
            : `rgba(236, 231, 219, ${(0.52 * (dimmed ? 0.4 : 1)).toFixed(2)})`;
          const label =
            n.title.length > 14 ? n.title.slice(0, 13) + "…" : n.title;
          ctx.fillText(label, n.x, n.y + n.r + 17 / k);
        }
      }
      ctx.globalAlpha = 1;
    }
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      sim.stop();
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("wheel", onWheel);
    };
  }, [nodes, edges, router]);

  return <canvas ref={ref} className="graph-canvas" aria-label="双链关系图谱" />;
}
