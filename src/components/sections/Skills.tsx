import Link from "next/link";
import { fdePostings, fdeSkills } from "@/data/fde-skills";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";

function StatusPill({ status }: { status: "shown" | "growing" }) {
  return status === "shown" ? (
    <span className="rounded-full border border-status/50 bg-status/10 px-2 py-0.5 font-display text-[0.5625rem] font-semibold uppercase tracking-[0.14em] text-emerald-300">Shown</span>
  ) : (
    <span className="rounded-full border border-amber-300/40 bg-amber-300/10 px-2 py-0.5 font-display text-[0.5625rem] font-semibold uppercase tracking-[0.14em] text-amber-200">Growing</span>
  );
}

export function SkillsList({ detailed = false }: { detailed?: boolean }) {
  return (
    <ol className="grid gap-3 md:grid-cols-2">
      {fdeSkills.map((item, index) => (
        <li key={item.skill} className="flex min-w-0 flex-col rounded-xl border border-panel-border bg-panel p-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-sm font-semibold leading-snug text-foreground">
              <span className="mr-2 text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
              {item.skill}
            </h3>
            <StatusPill status={item.status} />
          </div>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {item.plain} <span className="text-foreground/70">In {item.postings} of {fdePostings.length} postings.</span>
          </p>
          {detailed && <p className="mt-2 text-xs leading-5 text-muted-foreground">{item.note}</p>}
          <ul className="mt-auto flex flex-wrap gap-x-4 pt-2">
            {item.evidence.map((evidence) => (
              <li key={evidence.href}>
                {evidence.external ? (
                  <a href={evidence.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center text-xs font-medium text-accent-cyan hover:underline">
                    {evidence.label} <span className="ml-1" aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <Link href={evidence.href} className="inline-flex min-h-9 items-center text-xs font-medium text-accent-cyan hover:underline">
                    {evidence.label} →
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-heading" className="scroll-mt-24 border-t border-panel-border/50 py-16 sm:py-20">
      <Container>
        <div className="flex flex-col justify-between gap-4 border-b border-panel-border pb-7 sm:flex-row sm:items-end">
          <div>
            <SectionLabel>Skills FDE teams hire for</SectionLabel>
            <h2 id="skills-heading" className="mt-3 font-display text-3xl font-semibold uppercase tracking-[-0.04em] text-foreground sm:text-4xl">
              Skills, with proof
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-muted-foreground sm:text-right">
            The 12 skills that come up most in {fdePostings.length} current forward deployed engineer postings, each linked to where this site shows it. Gaps are marked as growing.
          </p>
        </div>
        <div className="mt-8">
          <SkillsList />
        </div>
        <p className="mt-6 text-sm text-muted-foreground">
          <Link href="/skills" className="text-accent-cyan hover:underline">See the full mapping and the job postings it comes from →</Link>
          <span className="mx-2" aria-hidden="true">·</span>
          <Link href="/#tech-stack" className="text-accent-cyan hover:underline">Tech stack →</Link>
        </p>
      </Container>
    </section>
  );
}
