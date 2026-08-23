import { Hero } from "@/components/Hero";
import { ProofBar } from "@/components/ProofBar";
import { Pipeline } from "@/components/pipeline";
import { SelfHealing } from "@/components/SelfHealing";
import { SampleOutput } from "@/components/SampleOutput";
import { TechStack } from "@/components/TechStack";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { AmbientBackground } from "@/components/ambient-background";
import { LiveScrapeProvider } from "@/components/live-scrape";

export default function LandingPage() {
  return (
    <LiveScrapeProvider>
      <div className="relative min-h-screen bg-canvas text-ink overflow-x-hidden">
        <AmbientBackground />
        <Navigation />

        <main id="main-content">
          <Hero />
          <hr className="divider-dashed mx-auto max-w-7xl" />
          <ProofBar />
          <Pipeline />
          <SelfHealing />
          <hr className="divider-dashed mx-auto max-w-7xl" />
          <SampleOutput />
          <hr className="divider-dashed mx-auto max-w-7xl" />
          <TechStack />
        </main>

        <Footer />
      </div>
    </LiveScrapeProvider>
  );
}
