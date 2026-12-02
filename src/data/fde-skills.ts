/**
 * Skills that forward deployed engineering (FDE) teams hire for, ranked by how
 * many of the postings below mention them, mapped to evidence on this site.
 *
 * Counted by hand from the posting text on 1 Dec 2026. A skill counts once per
 * posting. "Growing" means the portfolio does not yet show strong evidence; do
 * not change a skill to "shown" without adding real evidence.
 */

export type FdePosting = { company: string; title: string; href: string };

export const fdePostings: readonly FdePosting[] = [
  { company: "OpenAI", title: "Forward Deployed Engineer (FDE), SF", href: "https://openai.com/careers/forward-deployed-engineer-(fde)-sf-san-francisco/" },
  { company: "Anthropic", title: "Forward Deployed Engineer", href: "https://job-boards.greenhouse.io/anthropic/jobs/5423029008" },
  { company: "Palantir", title: "Forward Deployed Software Engineer", href: "https://jobs.lever.co/palantir/5168e8fd-fec1-4fea-b7a1-81bdaea65850" },
  { company: "Scale AI", title: "Frontier Agents Engineer (Forward Deployed Engineering)", href: "https://scale.com/careers/4694861005" },
  { company: "Ramp", title: "Software Engineer, Forward Deployed, AI Solutions", href: "https://jobs.ashbyhq.com/ramp/b614563f-3ce6-4dca-b5ba-0e5a6c8bda27" },
  { company: "Databricks", title: "Forward Deployed Engineer", href: "https://databricks.com/company/careers/open-positions/job?gh_jid=8921476002" },
  { company: "AWS", title: "Forward Deployed Engineer, AWS Forward Deployed Engineering", href: "https://amazon.jobs/en/jobs/10576495/forward-deployed-engineer-aws-forward-deployed-engineering" },
  { company: "SpaceX", title: "Forward Deployed Engineer", href: "https://boards.greenhouse.io/spacex/jobs/8946141002" },
  { company: "Together AI", title: "Forward Deployed Engineer, Applied AI", href: "https://job-boards.greenhouse.io/togetherai/jobs/5302781007" },
  { company: "Cohere", title: "Forward Deployed Engineer, Agentic Platform", href: "https://jobs.ashbyhq.com/Cohere/b0bcef37-1d20-414f-aade-c54942d63df9" },
];

export type SkillEvidence = { label: string; href: string; external?: boolean };

export type FdeSkill = {
  skill: string;
  plain: string;
  postings: number;
  status: "shown" | "growing";
  evidence: readonly SkillEvidence[];
  note: string;
};

const atlasRepo = "https://github.com/Aditya369-dot/-Atlasops-Utility-Operational-Intelligence-";

export const fdeSkills: readonly FdeSkill[] = [
  {
    skill: "Talking with customers and explaining clearly",
    plain: "Run discovery with users and explain tradeoffs to technical and non-technical people.",
    postings: 10,
    status: "shown",
    evidence: [{ label: "SnapDispatch: the customer and problem", href: "/projects/snapdispatch#problem" }],
    note: "Working directly with a trucking owner and drivers in the SnapDispatch pilot, from first conversation through rollout.",
  },
  {
    skill: "Shipping to production, end to end",
    plain: "Take a project from first prototype to something people use every day.",
    postings: 10,
    status: "shown",
    evidence: [
      { label: "SnapDispatch: what is live", href: "/projects/snapdispatch#deployed" },
      { label: "AtlasOps: what is live", href: "/projects/atlasops#deployed" },
    ],
    note: "SnapDispatch runs in a live pilot with separate staging and production. AtlasOps is a live demo.",
  },
  {
    skill: "Python",
    plain: "Write production code, usually in Python.",
    postings: 10,
    status: "shown",
    evidence: [{ label: "AtlasOps repo (FastAPI, ML, evals)", href: atlasRepo, external: true }],
    note: "FastAPI service, scikit-learn model and eval harness in AtlasOps.",
  },
  {
    skill: "Building with LLMs and agents",
    plain: "Build apps on top of AI models, including tools, retrieval and prompts.",
    postings: 10,
    status: "shown",
    evidence: [{ label: "AtlasOps: AI investigation architecture", href: "/projects/atlasops#architecture" }],
    note: "Grounded AI investigations with retrieval and citations plus a read-only MCP server in AtlasOps; an enterprise AI analytics agent at PG&E. Multi-step agents in production are still growing.",
  },
  {
    skill: "Turning vague problems into a scoped plan",
    plain: "Find the real problem and decide what to build first, and what not to build.",
    postings: 8,
    status: "shown",
    evidence: [{ label: "SnapDispatch: decisions and tradeoffs", href: "/projects/snapdispatch#decisions" }],
    note: "Each case study lists what I shipped and what I deliberately left out.",
  },
  {
    skill: "Evals and AI quality checks",
    plain: "Test AI output against a set of cases before and after changes.",
    postings: 8,
    status: "shown",
    evidence: [{ label: "AtlasOps: eval results", href: "/projects/atlasops#results" }],
    note: "12 offline and 3 live eval cases on synthetic data. Small scale, so this is a starting point.",
  },
  {
    skill: "Full-stack web apps (TypeScript, React)",
    plain: "Build both the screens people use and the code behind them.",
    postings: 8,
    status: "shown",
    evidence: [
      { label: "SnapDispatch architecture", href: "/projects/snapdispatch#architecture" },
      { label: "This site's code", href: "https://github.com/Aditya369-dot/Analytics-Engineer-Portfolio", external: true },
    ],
    note: "Next.js and TypeScript for SnapDispatch, AtlasOps and this portfolio.",
  },
  {
    skill: "Connecting to customer systems and data",
    plain: "Wire a solution into the customer's existing data, APIs and tools.",
    postings: 8,
    status: "shown",
    evidence: [{ label: "Career: data pipelines at PG&E and CapMetro", href: "/#career" }],
    note: "ETL/ELT pipelines into Microsoft Fabric at PG&E and Azure Data Factory to Snowflake at CapMetro. Integrations inside an outside customer's systems are still growing.",
  },
  {
    skill: "Measuring real outcomes",
    plain: "Show the fix made a measurable difference: time, cost or errors.",
    postings: 7,
    status: "growing",
    evidence: [{ label: "SnapDispatch: what will be measured", href: "/projects/snapdispatch#results" }],
    note: "Not measured yet. The pilot will track time to assign a load, acknowledgement time and paperwork completeness.",
  },
  {
    skill: "Writing it down: playbooks and docs",
    plain: "Leave clear docs, runbooks and reusable patterns behind.",
    postings: 7,
    status: "shown",
    evidence: [{ label: "AtlasOps: outage postmortem", href: "/projects/atlasops#postmortem" }],
    note: "Blameless postmortem and decision write-ups. A full runbook is still on the to-do list.",
  },
  {
    skill: "Security, permissions and audit trails",
    plain: "Make sure people only see and do what they should, and actions are recorded.",
    postings: 6,
    status: "shown",
    evidence: [{ label: "SnapDispatch: constraints", href: "/projects/snapdispatch#constraints" }],
    note: "Company data isolation and server-enforced rules in SnapDispatch; a least-privilege database role and audited approvals in AtlasOps.",
  },
  {
    skill: "Monitoring and keeping it running",
    plain: "Notice when something breaks, find out why, and fix it.",
    postings: 5,
    status: "growing",
    evidence: [{ label: "AtlasOps: how I traced the outage", href: "/projects/atlasops#postmortem" }],
    note: "A readiness check pinpointed the December 2026 outage. Alerts and dashboards are not set up yet.",
  },
];
