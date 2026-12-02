import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { SkillsList } from "@/components/sections/Skills";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { fdePostings } from "@/data/fde-skills";

const title = "Skills FDE teams hire for | Aditya Bholla";
const description = "The most common skills in current forward deployed engineer job postings, each mapped to evidence in Aditya Bholla's portfolio, with gaps marked honestly.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/skills" },
  openGraph: { type: "article", title, description, url: "/skills" },
};

export default function SkillsPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="relative">
        <Container className="max-w-[64rem] py-10 sm:py-14">
          <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
            <Link href="/#skills" className="hover:text-accent-cyan">← Back to home</Link>
          </nav>
          <SectionLabel className="mt-6">Skills FDE teams hire for</SectionLabel>
          <h1 className="mt-3 font-display text-[clamp(2rem,5vw,3.25rem)] font-semibold leading-[1] tracking-[-0.045em] text-foreground">
            What forward deployed engineer job posts ask for, and where I show it
          </h1>
          <p className="mt-5 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
            I read {fdePostings.length} current forward deployed engineer postings and counted how many mention each skill. Each skill links to the part of this site that shows it. Where my evidence is thin, it says growing.
          </p>
          <div className="mt-8">
            <SkillsList detailed />
          </div>
          <section aria-labelledby="sources-heading" className="mt-12 border-t border-panel-border/70 pt-8">
            <h2 id="sources-heading" className="font-display text-xl font-semibold text-foreground">Postings counted</h2>
            <p className="mt-2 text-xs text-muted-foreground">Read on 1 December 2026. A skill counts once per posting. Postings change, so treat the counts as a snapshot.</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {fdePostings.map((posting) => (
                <li key={posting.href}>
                  <a href={posting.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center text-sm text-muted-foreground hover:text-accent-cyan">
                    <span className="mr-2 font-semibold text-foreground">{posting.company}</span> {posting.title}
                    <span className="ml-1" aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </Container>
      </main>
      <Footer />
    </>
  );
}
