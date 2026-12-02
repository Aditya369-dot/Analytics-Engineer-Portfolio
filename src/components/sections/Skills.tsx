import Link from "next/link";
import { fdePostings, fdeSkills } from "@/data/fde-skills";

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
