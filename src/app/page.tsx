import { HeroAbout } from "@/components/hero-about";
import { WorkExperience, Education } from "@/components/experience-education";
import { FeaturedProjects } from "@/components/featured-projects";
import { OpenSourcePRs } from "@/components/open-source-prs";
import { SkillsGrid } from "@/components/skills-grid";
import { GitHubStats } from "@/components/github-stats";
import { Hackathons } from "@/components/hackathons";
import { PencilDivider } from "@/components/pencil-scribble";
import { getGitHubPRs } from "@/lib/github-prs";

// ISR: revalidate the entire page every 60 seconds
export const revalidate = 60;

export default async function Page() {
  const prsData = await getGitHubPRs();

  return (
    <main
      id="portfolio-main"
      className="relative mx-auto max-w-3xl px-3 sm:px-6 pt-3 sm:pt-4 pb-8 sm:pb-12 space-y-7 overflow-hidden"
    >
      {/* 1. Hero: Bio, Highlighter, Social Links & Resume Access */}
      <section data-theme-section="0" className="relative z-10">
        <HeroAbout />
      </section>

      <div className="relative z-10">
        <PencilDivider />
      </div>

      {/* 2. Work Experience: Immediate commercial credibility for recruiters */}
      <section data-theme-section="1" className="relative z-10">
        <WorkExperience />
      </section>

      <div className="relative z-10">
        <PencilDivider />
      </div>

      {/* 3. Open Source Contributions: High-signal merged upstream PRs */}
      <section data-theme-section="2" className="relative z-10">
        <OpenSourcePRs
          initialRepositories={prsData.repositories}
          initialTotalCount={prsData.totalCount}
        />
      </section>

      <div className="relative z-10">
        <PencilDivider />
      </div>

      {/* 4. Featured Projects: Infrastructure & systems builds with case studies */}
      <section data-theme-section="3" className="relative z-10">
        <FeaturedProjects />
      </section>

      <div className="relative z-10">
        <PencilDivider />
      </div>

      {/* 5. Hackathons: OpsRoom at Flip the Switch Hackathon */}
      <section data-theme-section="4" className="relative z-10">
        <Hackathons />
      </section>

      <div className="relative z-10">
        <PencilDivider />
      </div>

      {/* 6. Technical Skills: Scannable DevOps, Cloud, Containers, Linux stack */}
      <section data-theme-section="5" className="relative z-10">
        <SkillsGrid />
      </section>

      <div className="relative z-10">
        <PencilDivider />
      </div>

      {/* 7. GitHub Activity: Consistency & daily engineering habit */}
      <section data-theme-section="6" className="relative z-10">
        <GitHubStats />
      </section>

      <div className="relative z-10">
        <PencilDivider />
      </div>

      {/* 8. Education: Academic baseline (M.C.A. & B.C.A.) */}
      <section data-theme-section="7" className="relative z-10">
        <Education />
      </section>
    </main>
  );
}
