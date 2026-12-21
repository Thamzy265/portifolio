import Contact from '@/components/Contact';
import Hero from '@/components/Hero';
import { About, Featured, MoreWork, Skills } from '@/components/HomeSections';
import LegacyAnchors from '@/components/LegacyAnchors';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { bio, featuredProjects, moreProjects, projects } from '@/lib/data';

export default function Home() {
  return (
    <>
      <LegacyAnchors />
      <SiteHeader home name={bio.name} avatar={bio.avatar} />
      <main id="main">
        <Hero
          bio={{ name: bio.name, role: bio.role, scenes: bio.scenes, facts: bio.facts, heroSkills: bio.heroSkills, email: bio.email, linkedin: bio.linkedin, github: bio.github, cv: bio.cv, avatar: bio.avatar }}
          projects={projects.map(({ id, title, status, avatarLine, placement }) => ({ id, title, status, avatarLine, placement }))}
        />
        <About bio={bio} />
        <Featured bio={bio} projects={featuredProjects} />
        <Skills bio={bio} />
        <MoreWork bio={bio} projects={moreProjects} />
        <Contact bio={bio} />
      </main>
      <SiteFooter />
    </>
  );
}
