import { useState, useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { About } from "./components/About";
import { WhatIDo } from "./components/WhatIDo";
import { Skills } from "./components/Skills";
import { Projects } from "./components/Projects";
import { Experience } from "./components/Experience";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { SmokeCursor } from "./components/SmokeCursor";
import { EdgeGlow } from "./components/EdgeGlow";
import { JarvisBackground } from "./components/JarvisBackground";

export default function App() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouse = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouse);
    return () => window.removeEventListener("mousemove", handleMouse);
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden relative" style={{ background: "#050510" }}>
      {/* Cursor glow — subtle blue light following the mouse */}
      <div
        className="pointer-events-none fixed inset-0 z-[100] transition-opacity duration-300"
        style={{
          background: `radial-gradient(600px circle at ${mousePos.x}px ${mousePos.y}px, rgba(79, 195, 247, 0.035), transparent 40%)`,
        }}
      />
      {/* JARVIS HUD background */}
      <JarvisBackground />
      {/* Edge glow — AOE border light */}
      <EdgeGlow />
      {/* Smoke cursor follower */}
      <SmokeCursor />
      <Navbar />
      <Hero />
      <About />
      <WhatIDo />
      <Skills />
      <Projects />
      <Experience />
      <Contact />
      <Footer />
    </div>
  );
}
