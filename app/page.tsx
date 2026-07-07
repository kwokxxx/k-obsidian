import Ambient from "@/components/Ambient";
import HomeShell from "@/components/HomeShell";
import LiquidDefs from "@/components/LiquidDefs";
import { getHomeData } from "@/lib/notes";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { notes, tags, sample } = getHomeData();
  return (
    <main className="home">
      <Ambient />
      <LiquidDefs />
      <HomeShell notes={notes} tags={tags} sample={sample} />
    </main>
  );
}
