import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { About } from "@/components/sections/About";
import { CareerTrajectory } from "@/components/sections/CareerTrajectory";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { FdeSteps } from "@/components/sections/FdeSteps";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main-content">
        <Hero />
        <FdeSteps />
        <Projects />
        <Skills />
        <CareerTrajectory />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
