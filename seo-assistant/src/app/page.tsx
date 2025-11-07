import { HomePage } from "@/components/home-page";
import { getChannelInsights } from "@/lib/youtube";

export default async function Home() {
  const insights = await getChannelInsights();

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-100 via-white to-zinc-200">
      <HomePage initialInsights={insights} />
    </div>
  );
}
