export type NoteMeta = {
  slug: string;
  title: string;
  tags: string[];
  dateLabel: string;
  excerpt: string;
  links: number;
  palette: number;
};

export function noteHref(slug: string): string {
  return "/note/" + slug.split("/").map(encodeURIComponent).join("/");
}

export type GraphNodeDTO = {
  slug: string;
  title: string;
  palette: number;
  deg: number;
};

export type GraphEdgeDTO = {
  s: string;
  t: string;
};

export const PALETTES = [
  { a: "#20262f", b: "#55617c", glow: "rgba(124,140,176,0.36)" },
  { a: "#2a2317", b: "#8a7248", glow: "rgba(200,168,106,0.36)" },
  { a: "#262330", b: "#6a6386", glow: "rgba(138,130,166,0.34)" },
  { a: "#202823", b: "#5f7264", glow: "rgba(122,150,132,0.32)" },
  { a: "#2b2226", b: "#7d6068", glow: "rgba(164,126,138,0.32)" },
];

export function coverBg(p: (typeof PALETTES)[number]): string {
  return [
    `radial-gradient(115% 90% at 74% 14%, ${p.glow}, transparent 60%)`,
    `radial-gradient(80% 65% at 18% 92%, ${p.b}2e, transparent 65%)`,
    `linear-gradient(180deg, ${p.a}, #121110)`,
  ].join(", ");
}
