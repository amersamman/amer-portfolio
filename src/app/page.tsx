import { Hero } from "@/components/sections/Hero";
import { Work } from "@/components/sections/Work";
import { About, EducationLeadership, ExperienceSection, Skills } from "@/components/sections/Profile";
import { Contact } from "@/components/sections/Contact";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Work />
      <About />
      <ExperienceSection />
      <Skills />
      <EducationLeadership />
      <Contact />
    </>
  );
}
