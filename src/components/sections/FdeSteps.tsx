import { fdeSteps } from "@/data/portfolio";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";

export function FdeSteps() {
  return (
    <section aria-labelledby="fde-steps-heading" className="border-b border-panel-border/50 py-8 sm:py-10">
      <Container>
        <SectionLabel id="fde-steps-heading">{fdeSteps.label}</SectionLabel>
        <ol className="mt-5 grid gap-3 md:grid-cols-3">
          {fdeSteps.steps.map((step, index) => (
            <li key={step.title} className="flex gap-4 rounded-xl border border-panel-border bg-panel/70 p-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-full border border-accent-violet/60 bg-accent-violet/10 font-display text-sm font-semibold text-violet-200" aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <h3 className="font-display text-base font-semibold text-foreground">{step.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
