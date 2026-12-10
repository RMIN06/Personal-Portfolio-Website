import { Hero } from "@/components/hero";
import { About } from "@/components/about";
import { ProjectsGallery } from "@/components/projects-gallery";
import { Skills } from "@/components/skills";
import { Connect } from "@/components/connect";

export default function Home() {
  return (
    <main id="main-content" className="relative">
      <Hero />
      <About />
      <ProjectsGallery />

      <Skills />

      <Connect />
    </main>
  );
}
