import { Nav } from "@/components/Nav";
import { MotionConfig } from "@/components/MotionConfig";
import { Hero } from "@/components/Hero";
import { Problem } from "@/components/Problem";
import { Solution } from "@/components/Solution";
import { CommandFlow } from "@/components/CommandFlow";
import { Setup } from "@/components/Setup";
import { Compare } from "@/components/Compare";
import { SystemDiagram } from "@/components/SystemDiagram";
import { Showcase } from "@/components/Showcase";
import { Benchmarks } from "@/components/Benchmarks";
import { Pricing } from "@/components/Pricing";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <MotionConfig />
      <Nav />
      <main id="main" className="flex-1">
        <Hero />
        <Problem />
        <Solution />
        <CommandFlow />
        <Setup />
        <Compare />
        <SystemDiagram />
        <Showcase />
        <Benchmarks />
        <Pricing />
      </main>
      <Footer />
    </>
  );
}
