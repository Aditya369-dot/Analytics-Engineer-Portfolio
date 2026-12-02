import Link from "next/link";
import { aboutContent, careerMilestones, portfolioLinks, techStack } from "@/data/portfolio";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";

const stack = techStack.flatMap((group) => group.items);

export function About() {
  return (
    <section id="about" className="scroll-mt-24 border-t border-panel-border/50 py-16 sm:py-20">
      <Container>
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionLabel>{aboutContent.label}</SectionLabel>
            <h2 className="mt-4 font-display text-[clamp(2rem,4.5vw,3.25rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-foreground">
              {aboutContent.title}
            </h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">{aboutContent.bio}</p>
            <div id="tech-stack" className="mt-8 scroll-mt-24">
              <h3 className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-accent-cyan">Tech stack</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {stack.map((item) => (
                  <li key={item} className="rounded-md border border-panel-border bg-panel-muted px-2.5 py-1 text-xs text-foreground">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <Link href="/skills" className="text-accent-cyan hover:underline">Skills FDE teams hire for →</Link>
              <a href={portfolioLinks.cv} className="text-accent-cyan hover:underline">Download CV ↓</a>
            </p>
          </div>

          <div id="career" className="scroll-mt-24">
            <h3 className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-accent-cyan">Career</h3>
            <ol className="mt-3 divide-y divide-panel-border/70 rounded-[var(--radius-panel)] border border-panel-border bg-panel">
              {[...careerMilestones].reverse().map((milestone) => (
                <li key={milestone.year + milestone.employer} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 px-4 py-3.5 sm:grid-cols-[7.5rem_minmax(0,1fr)]">
                  <span className="font-display text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{milestone.year}</span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-foreground">{milestone.role}</span>
                    <span className="block text-xs text-muted-foreground">{milestone.employer}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}
