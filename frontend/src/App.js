import "@/App.css";
import { Toaster } from "sonner";
import CustomCursor from "@/components/CustomCursor";
import SmoothScroll from "@/components/SmoothScroll";
import HeroScene from "@/components/HeroScene";
import {
  Nav,
  Hero,
  Manifesto,
  Stats,
  MarqueeBand,
  Communities,
  Testimonials,
  Contact,
} from "@/components/Sections";

function App() {
  return (
    <div className="App grain">
      <CustomCursor />
      <Toaster theme="dark" position="bottom-right" richColors />

      {/* Persistent immersive backdrop */}
      <div className="fixed inset-0 z-0">
        <HeroScene />
      </div>
      <div className="pointer-events-none fixed inset-0 z-0 grid-lines opacity-40" />
      <div className="pointer-events-none fixed inset-0 z-0 bg-background/55" />

      <SmoothScroll>
        <Nav />
        <main className="relative z-10">
          <Hero />
          <Manifesto />
          <Stats />
          <MarqueeBand />
          <Communities />
          <Testimonials />
          <Contact />
        </main>
      </SmoothScroll>
    </div>
  );
}

export default App;
