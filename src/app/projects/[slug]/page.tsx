import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ArchitectureDiagram } from "@/components/case-study/ArchitectureDiagram";
import { ProjectLinkList } from "@/components/case-study/ProjectLinkList";
import { StatusBadge, accentStyles } from "@/components/sections/Projects";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { contactEmail, projects, projectsBySlug, type Project } from "@/data/projects";

type CaseStudyPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projectsBySlug[slug];
  if (!project) return {};
  const title = `${project.title} case study | Aditya Bholla`;
  const description = project.summary;
  return {
    title,
    description,
    alternates: { canonical: `/projects/${project.slug}` },
    robots: project.caseStudy.draft ? { index: false, follow: true } : undefined,
    openGraph: { type: "article", title, description, url: `/projects/${project.slug}` },
    twitter: { card: "summary_large_image", title, description },
  };
}

const templateSections = [
  "Customer and problem",
  "Constraints",
  "What I deployed",
  "Architecture",
  "Decisions and tradeoffs",
  "Results",
  "What I'd do next",
] as const;

function Block({ id, label, title, children }: { id: string; label: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24 border-t border-panel-border/70 py-10 sm:py-12">
      <SectionLabel>{label}</SectionLabel>
      <h2 id={`${id}-heading`} className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-3xl">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function BulletList({ items, marker = "•" }: { items: readonly string[]; marker?: string }) {
  return (
    <ul className="grid gap-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-sm leading-6 text-muted-foreground sm:text-base">
          <span className="mt-0.5 text-accent-cyan" aria-hidden="true">{marker}</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function DraftScaffold({ project }: { project: Project }) {
  return (
    <section aria-labelledby="draft-heading" className="border-t border-panel-border/70 py-10">
      <div className="rounded-[var(--radius-panel)] border border-dashed border-panel-border bg-panel p-6 sm:p-8">
        <SectionLabel>In build</SectionLabel>
        <h2 id="draft-heading" className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em] text-foreground">
          This case study is not written yet
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          It will follow the same structure as the published case studies. Nothing here is a claim about results.
        </p>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2">
          {templateSections.map((section, index) => (
            <li key={section} className="flex items-center justify-between gap-4 rounded-lg border border-panel-border bg-panel-muted px-4 py-3 text-sm text-foreground">
              <span>
                <span className="mr-2 font-display text-xs text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
                {section}
              </span>
              <span className="font-display text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground">To come</span>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-muted-foreground">
          Want to hear about {project.title} early?{" "}
          <a className="text-accent-cyan underline-offset-4 hover:underline" href={`mailto:${contactEmail}?subject=${encodeURIComponent(project.title)}`}>
            Email me
          </a>
          .
        </p>
      </div>
    </section>
  );
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  const project = projectsBySlug[slug];
  if (!project) notFound();

  const study = project.caseStudy;
  const accent = accentStyles[project.accent];
  const index = projects.findIndex((item) => item.slug === project.slug);
  const nextProject = projects[(index + 1) % projects.length];
  const isPhoneGallery = study.gallery.some((image) => image.height > image.width);

  return (
    <>
      <Header />
      <main id="main-content" className="relative">
        <div className="hero-ambient pointer-events-none absolute inset-x-0 top-0 h-[32rem]" aria-hidden="true" />
        <Container className="relative max-w-[64rem] pb-10 pt-10 sm:pt-14">
          <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
            <Link href="/#projects" className="hover:text-accent-cyan">← All case studies</Link>
          </nav>

          <header className="mt-6 pb-10">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`font-display text-xs font-semibold tracking-[0.18em] ${accent.text}`}>/{project.number}</span>
              <StatusBadge status={project.status} />
            </div>
            <h1 className="mt-4 font-display text-[clamp(2.1rem,6vw,3.75rem)] font-semibold leading-[0.98] tracking-[-0.05em] text-foreground">
              {project.title}
            </h1>
            <p className="mt-4 font-display text-lg text-violet-200 sm:text-xl">{study.headline}</p>
            <p className="mt-5 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">{study.intro}</p>

            <dl className="mt-8 grid gap-px overflow-hidden rounded-[var(--radius-panel)] border border-panel-border bg-panel-border sm:grid-cols-2">
              {study.facts.map((fact) => (
                <div key={fact.label} className="bg-panel px-4 py-3">
                  <dt className="font-display text-[0.625rem] uppercase tracking-[0.16em] text-muted-foreground">{fact.label}</dt>
                  <dd className="mt-1 text-sm text-foreground">{fact.value}</dd>
                </div>
              ))}
            </dl>

            {project.links.length > 0 && (
              <div className="mt-6">
                <ProjectLinkList links={project.links} />
              </div>
            )}
          </header>

          {study.draft ? (
            <DraftScaffold project={project} />
          ) : (
            <>
              <Block id="problem" label="01 / Customer and problem" title="Who had the problem">
                <dl className="grid gap-4 md:grid-cols-3">
                  {[
                    ["Customer", study.problem.customer],
                    ["Problem", study.problem.problem],
                    ["Baseline", study.problem.baseline],
                  ].map(([label, text]) => (
                    <div key={label} className="rounded-xl border border-panel-border bg-panel p-4">
                      <dt className="font-display text-[0.625rem] uppercase tracking-[0.16em] text-accent-cyan">{label}</dt>
                      <dd className="mt-2 text-sm leading-6 text-muted-foreground">{text}</dd>
                    </div>
                  ))}
                </dl>
              </Block>

              <Block id="constraints" label="02 / Constraints" title="What shaped the design">
                <BulletList items={study.constraints} />
              </Block>

              <Block id="deployed" label="03 / What I deployed" title="What is live, and what I chose not to build">
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <h3 className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-foreground">Shipped</h3>
                    <div className="mt-4"><BulletList items={study.deployed.shipped} marker="✓" /></div>
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-foreground">Deliberately not built (yet)</h3>
                    <div className="mt-4"><BulletList items={study.deployed.notBuilt} marker="–" /></div>
                  </div>
                </div>
              </Block>

              <Block id="architecture" label="04 / Architecture" title="How it fits together">
                <ArchitectureDiagram stages={study.architecture.stages} note={study.architecture.note} />
              </Block>

              {study.gallery.length > 0 && (
                <section aria-label="Screenshots" className="border-t border-panel-border/70 py-10">
                  <div className={`grid min-w-0 gap-4 ${isPhoneGallery ? "grid-cols-2 lg:grid-cols-4" : "md:grid-cols-2"}`}>
                    {study.gallery.map((image) => (
                      <figure key={image.src} className="min-w-0 overflow-hidden rounded-xl border border-panel-border bg-panel">
                        <Image
                          src={image.src}
                          alt={image.alt}
                          width={image.width}
                          height={image.height}
                          sizes={isPhoneGallery ? "(min-width: 1024px) 240px, 45vw" : "(min-width: 768px) 480px, 90vw"}
                          className="h-auto w-full"
                        />
                        <figcaption className="border-t border-panel-border px-3 py-2 text-xs leading-5 text-muted-foreground">{image.caption}</figcaption>
                      </figure>
                    ))}
                  </div>
                  {isPhoneGallery && (
                    <p className="mt-3 text-xs text-muted-foreground">
                      Design screens of the mobile flows, shown with a synthetic demo company (SnapTruckin). No customer data.
                    </p>
                  )}
                </section>
              )}

              <Block id="decisions" label="05 / Decisions and tradeoffs" title="What I chose, and what I rejected">
                <div className="grid gap-4">
                  {study.decisions.map((item) => (
                    <article key={item.decision} className="rounded-xl border border-panel-border bg-panel p-4 sm:p-5">
                      <h3 className="font-display text-base font-semibold leading-snug text-foreground">{item.decision}</h3>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        <span className="text-foreground/80">Rejected: </span>{item.rejected}
                      </p>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        <span className="text-foreground/80">Why: </span>{item.why}
                      </p>
                    </article>
                  ))}
                </div>
              </Block>

              <Block id="results" label="06 / Results" title="Honest numbers">
                {study.results.stats.length > 0 ? (
                  <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {study.results.stats.map((stat) => (
                      <div key={stat.label} className="rounded-xl border border-panel-border bg-panel p-4">
                        <dt className="flex items-center justify-between gap-2 font-display text-[0.625rem] uppercase tracking-[0.16em] text-muted-foreground">
                          {stat.label}
                          {stat.synthetic && (
                            <span className="rounded border border-amber-300/40 px-1.5 py-0.5 text-[0.5625rem] text-amber-200">Synthetic</span>
                          )}
                        </dt>
                        <dd>
                          <span className="mt-2 block font-display text-3xl font-semibold tracking-[-0.04em] text-foreground">{stat.value}</span>
                          <span className="mt-2 block text-xs leading-5 text-muted-foreground">{stat.note}</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <div className="rounded-xl border border-dashed border-panel-border bg-panel p-5">
                    <p className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-foreground">Not measured yet</p>
                  </div>
                )}
                <p className="mt-4 text-sm leading-6 text-muted-foreground">{study.results.note}</p>
              </Block>

              {study.incident && (
                <Block id="postmortem" label="What went wrong" title={study.incident.title}>
                  <p className="text-sm leading-6 text-muted-foreground sm:text-base">{study.incident.summary}</p>
                  <ol className="mt-6 grid gap-0 border-l border-panel-border pl-5">
                    {study.incident.timeline.map((entry) => (
                      <li key={entry.step} className="relative pb-5">
                        <span className="absolute -left-[1.6rem] top-1.5 size-2.5 rounded-full border border-accent-violet bg-background" aria-hidden="true" />
                        <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-violet-200">{entry.step}</p>
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">{entry.detail}</p>
                      </li>
                    ))}
                  </ol>
                  <h3 className="mt-2 font-display text-sm font-semibold uppercase tracking-[0.12em] text-foreground">Lessons</h3>
                  <div className="mt-3"><BulletList items={study.incident.lessons} /></div>
                  <p className="mt-5 rounded-lg border border-amber-300/30 bg-amber-300/[0.06] px-4 py-3 text-xs leading-5 text-amber-100">
                    {study.incident.caveat}
                  </p>
                </Block>
              )}

              <Block id="next" label="07 / What I'd do next" title="Next steps">
                <BulletList items={study.nextSteps} marker="→" />
              </Block>
            </>
          )}

          <nav aria-label="More case studies" className="mt-4 flex flex-col gap-4 border-t border-panel-border/70 pt-8 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/#projects" className="text-sm text-muted-foreground hover:text-accent-cyan">← All case studies</Link>
            <Link href={`/projects/${nextProject.slug}`} className="font-display text-sm font-semibold uppercase tracking-[0.1em] text-accent-cyan">
              Next: {nextProject.title} →
            </Link>
          </nav>
        </Container>
      </main>
      <Footer />
    </>
  );
}
