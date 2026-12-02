import Link from "next/link";
import { projects, statusLabels, type Project, type ProjectAccent, type ProjectStatus } from "@/data/projects";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ProjectLinkList } from "@/components/case-study/ProjectLinkList";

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

function ProjectVisual({ project }: { project: Project }) {
  const accent = accentStyles[project.accent];

  return (
    <div className="project-visual relative h-40 overflow-hidden border-b border-panel-border bg-panel-muted" aria-hidden="true">
      <div className={`absolute left-1/2 top-1/2 size-32 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl ${accent.glow}`} />
      <div className="absolute inset-x-5 top-5 font-display text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground">
        Project / {project.number}
      </div>

      {project.visual === "utility" && (
        <div className="absolute inset-x-6 bottom-6 grid grid-cols-5 items-end gap-2">
          {[42, 68, 52, 86, 64].map((height, index) => (
            <span key={height} className="relative block h-20 border-b border-panel-border">
              <span className={`absolute inset-x-0 bottom-0 border-t ${accent.line}`} style={{ height: `${height}%`, opacity: 0.25 + index * 0.12 }} />
            </span>
          ))}
        </div>
      )}

      {project.visual === "dispatch" && (
        <svg className="absolute inset-x-6 bottom-6 h-20 w-[calc(100%-3rem)]" viewBox="0 0 260 80" preserveAspectRatio="none">
          <path d="M8 62 C 70 62, 70 22, 130 22 S 190 58, 252 18" fill="none" stroke={accent.stroke} strokeWidth="2" strokeDasharray="6 6" />
          {[[8, 62], [130, 22], [252, 18]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="5" fill="var(--color-background)" stroke={accent.stroke} strokeWidth="2" />
          ))}
        </svg>
      )}

      {project.visual === "gtm" && (
        <svg className="absolute inset-x-10 bottom-5 h-24 w-[calc(100%-5rem)]" viewBox="0 0 200 96" preserveAspectRatio="none">
          {[0, 1, 2, 3].map((row) => (
            <rect key={row} x={row * 16} y={row * 22 + 4} width={200 - row * 32} height="16" rx="3" fill={accent.stroke} opacity={0.18 + row * 0.14} />
          ))}
        </svg>
      )}

      {project.visual === "tbd" && (
        <div className="absolute inset-x-6 bottom-6 top-12 grid place-items-center rounded-lg border border-dashed border-panel-border">
          <span className="font-display text-3xl font-semibold text-muted-foreground/60">?</span>
        </div>
      )}
    </div>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const accent = accentStyles[project.accent];
  const caseStudyHref = `/projects/${project.slug}`;
  const isDraft = project.caseStudy.draft === true;

  return (
    <article
      className={`group relative flex min-w-0 flex-col overflow-hidden rounded-[var(--radius-panel)] border bg-panel transition-[border-color,transform] duration-200 hover:-translate-y-1 ${isDraft ? "border-dashed border-panel-border" : "border-panel-border"} ${accent.border}`}
      aria-labelledby={`project-${project.slug}-title`}
    >
      <ProjectVisual project={project} />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <p className={`font-display text-xs font-semibold tracking-[0.18em] ${accent.text}`}>/{project.number}</p>
          <StatusBadge status={project.status} />
        </div>
        <h3 id={`project-${project.slug}-title`} className="mt-3 font-display text-xl font-semibold leading-tight tracking-[-0.025em] text-foreground">
          {project.title}
        </h3>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{project.summary}</p>

        <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${project.title} technologies`}>
          {project.tags.map((tag) => (
            <li key={tag} className="rounded-md border border-panel-border bg-panel-muted px-2.5 py-1 font-display text-[0.625rem] uppercase tracking-[0.1em] text-muted-foreground">
              {tag}
            </li>
          ))}
        </ul>

        <div className="mt-auto border-t border-panel-border/70 pt-5">
          {project.links.length > 0 && <ProjectLinkList links={project.links} compact />}
          <Link
            href={caseStudyHref}
            className={`mt-4 flex min-h-11 items-center justify-between font-display text-xs font-semibold uppercase tracking-[0.12em] ${accent.text}`}
          >
            {isDraft ? "Case study outline" : "Read the case study"}
            <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
            <span className="sr-only">: {project.title}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export function Projects() {
  return (
    <section id="projects" className="scroll-mt-24 py-16 sm:py-20 lg:py-24">
      <span id="architecture" className="block scroll-mt-24" aria-hidden="true" />
      <Container>
        <div className="flex flex-col justify-between gap-4 border-b border-panel-border pb-7 sm:flex-row sm:items-end">
          <div>
            <SectionLabel>Projects</SectionLabel>
            <h2 className="mt-3 font-display text-3xl font-semibold uppercase tracking-[-0.04em] text-foreground sm:text-4xl">
              Case Studies
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-muted-foreground sm:text-right">
            What I’ve built, and what’s in progress. Each case study shows the problem, the limits I worked within, what I shipped and honest results.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </Container>
    </section>
  );
}
