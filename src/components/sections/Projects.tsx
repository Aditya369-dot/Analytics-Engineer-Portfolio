import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { projects, statusLabels, type Project, type ProjectAccent, type ProjectLink, type ProjectStatus } from "@/data/projects";
import { fdeSteps } from "@/data/portfolio";
import { ProjectVideo } from "@/components/ui/ProjectVideo";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";

export const accentStyles: Record<ProjectAccent, { line: string; glow: string; text: string; border: string; stroke: string }> = {
  violet: {
    line: "border-accent-violet/60 bg-accent-violet",
    glow: "bg-accent-violet/15",
    text: "text-violet-300",
    border: "hover:border-accent-violet/60",
    stroke: "var(--color-violet)",
  },
  blue: {
    line: "border-accent-blue/60 bg-accent-blue",
    glow: "bg-accent-blue/15",
    text: "text-blue-300",
    border: "hover:border-accent-blue/60",
    stroke: "var(--color-blue)",
  },
  cyan: {
    line: "border-accent-cyan/60 bg-accent-cyan",
    glow: "bg-accent-cyan/15",
    text: "text-cyan-300",
    border: "hover:border-accent-cyan/60",
    stroke: "var(--color-cyan)",
  },
  magenta: {
    line: "border-fuchsia-400/60 bg-fuchsia-400",
    glow: "bg-fuchsia-400/15",
    text: "text-fuchsia-300",
    border: "hover:border-fuchsia-400/60",
    stroke: "#e879f9",
  },
};

const statusStyles: Record<ProjectStatus, string> = {
  live: "border-status/50 bg-status/10 text-emerald-300",
  pilot: "border-accent-cyan/50 bg-accent-cyan/10 text-cyan-200",
  "in-build": "border-panel-border bg-panel-muted text-muted-foreground",
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-display text-[0.625rem] font-semibold uppercase tracking-[0.14em] ${statusStyles[status]}`}>
      <span className={`size-1.5 rounded-full ${status === "in-build" ? "bg-muted-foreground" : "bg-current"}`} aria-hidden="true" />
      {statusLabels[status]}
    </span>
  );
}

function BrowserFrame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-panel-border bg-background shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)]">
      <div className="flex items-center gap-3 border-b border-panel-border bg-panel-muted px-3 py-2">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-red-400/80" />
          <span className="size-2.5 rounded-full bg-amber-300/80" />
          <span className="size-2.5 rounded-full bg-emerald-400/80" />
        </span>
        <span className="min-w-0 truncate rounded-md border border-panel-border bg-panel px-2 py-0.5 font-display text-[0.625rem] tracking-[0.08em] text-muted-foreground">
          {label}
        </span>
      </div>
      {children}
    </div>
  );
}

function PlaceholderArt({ project }: { project: Project }) {
  const accent = accentStyles[project.accent];
  return (
    <div className="project-visual relative grid aspect-[16/10] place-items-center overflow-hidden" aria-hidden="true">
      <div className="shimmer absolute inset-0" />
      <div className={`absolute left-1/2 top-1/2 size-64 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl ${accent.glow}`} />
      {project.visual === "gtm" ? (
        <svg className="relative h-1/2 w-2/3" viewBox="0 0 200 96" preserveAspectRatio="none">
          {[0, 1, 2, 3].map((row) => (
            <rect key={row} className="gtm-bar" style={{ animationDelay: `${row * 0.35}s` }} x={row * 16} y={row * 22 + 4} width={200 - row * 32} height="16" rx="3" fill={accent.stroke} opacity={0.18 + row * 0.14} />
          ))}
        </svg>
      ) : (
        <div className="slot-pulse relative grid size-28 place-items-center rounded-2xl border-2 border-dashed border-panel-border font-display text-5xl font-semibold text-muted-foreground/60">
          ?
        </div>
      )}
      <span className="absolute bottom-4 left-4 rounded-full border border-panel-border bg-panel/80 px-3 py-1 font-display text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        In build
      </span>
    </div>
  );
}

function ShowcaseVisual({ project }: { project: Project }) {
  const { image, video } = project.showcase;
  if (image) {
    return (
      <BrowserFrame label={image.frameLabel}>
        <Image src={image.src} alt={image.alt} width={1440} height={900} sizes="(min-width: 1024px) 58vw, 100vw" className="block h-auto w-full" />
      </BrowserFrame>
    );
  }
  if (video) {
    return (
      <BrowserFrame label={video.frameLabel}>
        <ProjectVideo name={video.name} alt={video.alt} width={1200} height={750} />
      </BrowserFrame>
    );
  }
  return (
    <BrowserFrame label={`${project.showcase.name.toLowerCase()} · coming soon`}>
      <PlaceholderArt project={project} />
    </BrowserFrame>
  );
}

function ActionLink({ link, primary }: { link: ProjectLink; primary?: boolean }) {
  const base = "inline-flex min-h-11 items-center justify-center rounded-lg border px-4 font-display text-xs font-semibold uppercase tracking-[0.1em] transition-colors";
  const style = primary
    ? "border-accent-violet bg-accent-violet text-white hover:bg-accent-violet-bright"
    : "border-panel-border bg-panel text-foreground hover:border-accent-cyan hover:text-accent-cyan";
  if (!link.href) return null;
  if (link.href.startsWith("/")) {
    return (
      <Link href={link.href} className={`${base} ${style}`}>
        {link.label} <span className="ml-1.5" aria-hidden="true">→</span>
      </Link>
    );
  }
  return (
    <a href={link.href} className={`${base} ${style}`} {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {link.label}
      {link.external && (
        <>
          <span className="ml-1.5" aria-hidden="true">↗</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </>
      )}
    </a>
  );
}

function Showcase({ project, index }: { project: Project; index: number }) {
  const accent = accentStyles[project.accent];
  const isDraft = project.caseStudy.draft === true;
  const { showcase } = project;
  const github = project.links.find((link) => link.label === "GitHub");
  const caseStudy: ProjectLink = { label: isDraft ? "Case study outline" : "Case study", href: `/projects/${project.slug}` };
  const actions: ProjectLink[] = isDraft
    ? showcase.primary ? [showcase.primary] : [caseStudy]
    : [caseStudy, ...(showcase.primary ? [showcase.primary] : []), ...(github ? [github] : [])];

  return (
    <article
      aria-labelledby={`project-${project.slug}-title`}
      className={`grid min-w-0 gap-6 rounded-[var(--radius-panel)] border bg-panel/60 p-4 sm:p-6 lg:grid-cols-12 lg:gap-10 lg:p-8 ${isDraft ? "border-dashed border-panel-border" : "border-panel-border"} ${showcase.breakdown ? "items-start" : "items-center"}`}
    >
      <div className={`min-w-0 lg:col-span-7 ${index % 2 === 1 ? "lg:order-2" : ""} ${showcase.breakdown ? "lg:sticky lg:top-24" : ""}`}>
        <ShowcaseVisual project={project} />
      </div>
      <div className="min-w-0 lg:col-span-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className={`font-display text-xs font-semibold tracking-[0.18em] ${accent.text}`}>/{project.number}</span>
          <StatusBadge status={project.status} />
          <span className="font-display text-[0.625rem] uppercase tracking-[0.16em] text-muted-foreground">{showcase.kind}</span>
        </div>
        <h3 id={`project-${project.slug}-title`} className="mt-3 font-display text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
          {showcase.name}
        </h3>
        <p className="mt-3 text-lg leading-7 text-foreground/90">{showcase.outcome}</p>
        {showcase.breakdown ? (
          <ShowcaseBreakdown breakdown={showcase.breakdown} accentText={accent.text} />
        ) : (
        <ul className="mt-4 space-y-1.5">
          {showcase.points.map((point) => (
            <li key={point} className="flex gap-2 text-sm leading-6 text-muted-foreground">
              <span className={`mt-2.5 size-1 shrink-0 rounded-full ${accent.line}`} aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
        )}
        {!isDraft && (
          <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${showcase.name} technologies`}>
            {project.tags.map((tag) => (
              <li key={tag} className="rounded-md border border-panel-border bg-panel-muted px-2.5 py-1 font-display text-[0.625rem] uppercase tracking-[0.1em] text-muted-foreground">
                {tag}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          {actions.map((link, i) => (
            <ActionLink key={link.label} link={link} primary={i === 0} />
          ))}
        </div>
      </div>
    </article>
  );
}

function ShowcaseBreakdown({
  breakdown,
  accentText,
}: {
  breakdown: NonNullable<Project["showcase"]["breakdown"]>;
  accentText: string;
}) {
  const label = `font-display text-[0.625rem] font-semibold uppercase tracking-[0.16em] ${accentText}`;
  return (
    <div className="mt-5 space-y-4">
      {breakdown.sections.map((section) => (
        <div key={section.label}>
          <p className={label}>{section.label}</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{section.text}</p>
        </div>
      ))}
      <div>
        <p className={label}>How it works</p>
        <dl className="mt-2 space-y-1.5">
          {breakdown.stack.map((row) => (
            <div key={row.label} className="grid grid-cols-[4.25rem_minmax(0,1fr)] items-start gap-2">
              <dt className="pt-1 font-display text-[0.625rem] uppercase tracking-[0.1em] text-muted-foreground">{row.label}</dt>
              <dd className="flex flex-wrap gap-1.5">
                {row.items.map((item) => (
                  <span key={item} className="rounded-md border border-panel-border bg-panel-muted px-2 py-0.5 text-xs leading-5 text-foreground/85">
                    {item}
                  </span>
                ))}
                {row.note && <span className="self-center text-xs text-muted-foreground">{row.note}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div>
        <p className={label}>Outcomes</p>
        <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
          {breakdown.outcomes.map((o) => (
            <div key={o.label} className="rounded-lg border border-panel-border bg-panel-muted/60 px-3 py-2">
              <dd className="font-display text-xl font-semibold tracking-[-0.02em] text-foreground">{o.value}</dd>
              <dd className="mt-0.5 text-xs leading-4 text-muted-foreground">{o.label}</dd>
            </div>
          ))}
        </dl>
        {breakdown.outcomesNote && <p className="mt-2 text-xs leading-5 text-muted-foreground">{breakdown.outcomesNote}</p>}
      </div>
    </div>
  );
}

export function Projects() {
  return (
    <section id="projects" className="scroll-mt-24 py-16 sm:py-20 lg:py-24">
      <span id="architecture" className="block scroll-mt-24" aria-hidden="true" />
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <SectionLabel>Projects</SectionLabel>
          <h2 className="mt-4 font-display text-[clamp(1.75rem,4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.04em] text-foreground">
            I learn how a team works, then ship the fix end to end. Here are four projects.
          </h2>
          <ol className="mt-6 flex flex-wrap justify-center gap-2" aria-label={fdeSteps.label}>
            {fdeSteps.steps.map((step, index) => (
              <li key={step.title} className="inline-flex items-center gap-2 rounded-full border border-panel-border bg-panel px-3 py-1.5 text-xs text-muted-foreground">
                <span className="grid size-5 place-items-center rounded-full bg-accent-violet/20 font-display text-[0.625rem] font-semibold text-violet-200" aria-hidden="true">{index + 1}</span>
                {step.title}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-12 grid gap-6 lg:gap-8">
          {projects.map((project, index) => (
            <Showcase key={project.slug} project={project} index={index} />
          ))}
        </div>
      </Container>
    </section>
  );
}
