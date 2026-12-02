import { Fragment } from "react";
import type { ArchitectureNode, ArchitectureStage } from "@/data/projects";

const toneStyles: Record<NonNullable<ArchitectureNode["tone"]>, { box: string; tag: string | null }> = {
  default: { box: "border-panel-border bg-panel", tag: null },
  data: { box: "border-accent-blue/40 bg-accent-blue/[0.06]", tag: "Data" },
  ai: { box: "border-accent-violet/50 bg-accent-violet/[0.08]", tag: "Model / AI" },
  human: { box: "border-status/50 bg-status/[0.07]", tag: "Human" },
};

function Arrow() {
  return (
    <div className="flex items-center justify-center text-accent-cyan/70 lg:px-1" aria-hidden="true">
      <svg viewBox="0 0 24 24" className="size-5 rotate-90 lg:rotate-0" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M4 12h15M13 6l6 6-6 6" />
      </svg>
    </div>
  );
}

export function ArchitectureDiagram({ stages, note }: { stages: readonly ArchitectureStage[]; note: string }) {
  return (
    <figure className="rounded-[var(--radius-panel)] border border-panel-border bg-background-elevated p-4 sm:p-6">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-stretch" role="list" aria-label="Architecture, in data-flow order">
        {stages.map((stage, index) => (
          <Fragment key={stage.label}>
            {index > 0 && <Arrow />}
            <div role="listitem" className="flex min-w-0 flex-1 flex-col gap-2 rounded-xl border border-panel-border/70 bg-panel-muted p-3">
              <p className="font-display text-[0.625rem] font-semibold uppercase tracking-[0.2em] text-accent-cyan">
                {index + 1}. {stage.label}
              </p>
              {stage.nodes.map((node) => {
                const tone = toneStyles[node.tone ?? "default"];
                return (
                  <div key={node.title} className={`rounded-lg border p-3 ${tone.box}`}>
                    <p className="font-display text-sm font-semibold leading-tight text-foreground">{node.title}</p>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{node.detail}</p>
                    {tone.tag && (
                      <p className="mt-2 font-display text-[0.5625rem] uppercase tracking-[0.16em] text-muted-foreground">{tone.tag}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </Fragment>
        ))}
      </div>
      <figcaption className="mt-4 text-xs leading-5 text-muted-foreground">{note}</figcaption>
    </figure>
  );
}
