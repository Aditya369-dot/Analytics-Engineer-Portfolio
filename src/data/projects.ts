/**
 * Single source of truth for the four project slots on the home page and the
 * case-study pages at /projects/[slug].
 *
 * Honesty rules (see AGENTS.md):
 * - Every claim must be backed by the project's repository or deployment.
 * - Never invent metrics, clients, employers or testimonials.
 * - Label synthetic data as synthetic. If something is not measured, say so.
 *
 * To fill in project 03 (GTM) or project 04: edit the entry with that slug at
 * the bottom of this file. Change `status` from "in-build" to "live" or
 * "pilot", replace the title and summary, and fill the `caseStudy` fields.
 * Pages with `draft: true` render as a labeled scaffold and are kept out of
 * search engines.
 */

export const contactEmail = "bhollaadi7@gmail.com";
export const githubProfile = "https://github.com/Aditya369-dot";

export type ProjectStatus = "live" | "pilot" | "in-build";
export type ProjectAccent = "violet" | "blue" | "cyan" | "magenta";
export type ProjectVisual = "construction" | "dispatch" | "gtm" | "tbd";

export type ProjectLink = {
  label: string;
  /** Omit href for a label that is intentionally not a link, e.g. a private repo. */
  href?: string;
  external?: boolean;
};

export type ArchitectureNode = {
  title: string;
  detail: string;
  /** "human" marks a step where a person approves or decides. */
  tone?: "default" | "human" | "data" | "ai";
};

export type ArchitectureStage = {
  label: string;
  nodes: readonly ArchitectureNode[];
};

export type Decision = {
  decision: string;
  rejected: string;
  why: string;
};

export type ResultStat = {
  value: string;
  label: string;
  note: string;
  synthetic?: boolean;
};

export type GalleryImage = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
};

export type Incident = {
  title: string;
  summary: string;
  timeline: readonly { step: string; detail: string }[];
  lessons: readonly string[];
  caveat: string;
};

export type CaseStudy = {
  /** true = scaffold page, not yet written. */
  draft?: boolean;
  headline: string;
  intro: string;
  facts: readonly { label: string; value: string }[];
  problem: { customer: string; problem: string; baseline: string };
  constraints: readonly string[];
  deployed: { shipped: readonly string[]; notBuilt: readonly string[] };
  architecture: { stages: readonly ArchitectureStage[]; note: string };
  decisions: readonly Decision[];
  results: { stats: readonly ResultStat[]; note: string };
  incident?: Incident;
  gallery: readonly GalleryImage[];
  nextSteps: readonly string[];
};

export type Project = {
  slug: string;
  number: string;
  title: string;
  status: ProjectStatus;
  accent: ProjectAccent;
  visual: ProjectVisual;
  /** One or two sentences for the home-page card. */
  summary: string;
  /** Home-page showcase: short name, one-line outcome, 2-3 short facts. */
  showcase: {
    name: string;
    kind: string;
    outcome: string;
    points: readonly string[];
    image?: { src: string; alt: string; frameLabel: string };
    /**
     * Optional looping clip. Files live in public/videos as <name>.mp4, <name>.webm
     * and <name>-poster.jpg (see public/videos/README.md). Without it, `image` is used.
     */
    video?: { name: string; alt: string; frameLabel: string };
    primary?: ProjectLink;
    /**
     * Optional breakdown shown instead of `points`: use case, goal, how it works and outcomes.
     * Only projects that set it change layout; the rest keep the plain bullet list.
     */
    breakdown?: {
      sections: readonly { label: string; text: string }[];
      stack: readonly { label: string; items: readonly string[]; note?: string }[];
      outcomes: readonly { value: string; label: string }[];
      outcomesNote?: string;
    };
  };
  tags: readonly string[];
  /** Links shown on the card and on the case-study page. */
  links: readonly ProjectLink[];
  caseStudy: CaseStudy;
};

export const statusLabels: Record<ProjectStatus, string> = {
  live: "Live",
  pilot: "Pilot",
  "in-build": "In build",
};

const atlasOpsApp = "https://atlasops-utility-operational-intell.vercel.app";
const atlasOpsApi = "https://atlasops-api.vercel.app";
const atlasOpsRepo = "https://github.com/Aditya369-dot/-Atlasops-Utility-Operational-Intelligence-";

const demoRequest = `mailto:${contactEmail}?subject=${encodeURIComponent("SnapDispatch demo request")}`;

const emptyCaseStudy = (headline: string, intro: string): CaseStudy => ({
  draft: true,
  headline,
  intro,
  facts: [{ label: "Status", value: "In build" }],
  problem: { customer: "", problem: "", baseline: "" },
  constraints: [],
  deployed: { shipped: [], notBuilt: [] },
  architecture: { stages: [], note: "" },
  decisions: [],
  results: { stats: [], note: "" },
  gallery: [],
  nextSteps: [],
});

export const projects: readonly Project[] = [
  {
    slug: "atlasops",
    number: "01",
    title: "Construction Job Cost Intelligence (AtlasOps)",
    status: "live",
    accent: "violet",
    visual: "construction",
    summary:
      "AtlasOps: a construction operations analytics platform (demo on synthetic data) tracking job costs, change orders, crew labor and equipment, with budget-vs-actual reporting by project. It flags jobs likely to go over budget, shows why, and lets a person approve the next step. No real contractor uses it.",
    showcase: {
      name: "AtlasOps",
      kind: "Construction job-cost demo",
      outcome: "Flags construction jobs likely to go over budget, shows why, and lets a person approve the fix.",
      points: [
        "Live on 5,000 synthetic work orders across 12 fictional projects: job costs, change orders, subcontractors, crew labor and equipment, with budget vs actual by project.",
        "Risk model, cited AI investigations, an audited approval step and a Business Brain map with an ontology.",
        "Synthetic data only. No real contractor uses it.",
      ],
      video: {
        name: "atlasops-loop",
        alt: "AtlasOps walkthrough on synthetic data, recorded from the live demo: the overview flags the construction jobs running over budget, the Projects page compares budget with actual and forecast cost for each of the 12 projects and shows change orders, WO-001776 (structural steel at the Westfield Logistics Hub) opens with a 70% overrun risk and a cost chart showing the model flagged it six weeks before spend passed the estimate, and its approved $17,144 owner-request change order. Approvals has a pending material-shortage review on WO-003904. It then opens the Business Brain, a rotating 3D map of the tables, rules, model and documents behind the app, highlights the overrun rule, and shows the ontology: object types including Project, Change Order and Subcontractor, and WO-001776 read live from the API.",
        frameLabel: "atlasops · live demo",
      },
      primary: { label: "Live demo", href: atlasOpsApp, external: true },
      breakdown: {
        sections: [
          {
            label: "Use case",
            text: "For a general contractor's operations and finance team. Job cost overruns are often found after the money is spent, and change orders and crew labor aren't tied back to the project budget.",
          },
          {
            label: "Goal",
            text: "Catch jobs likely to overrun while there's still time, show budget vs actual and forecast cost for each project, and keep every follow-up behind a person's approval.",
          },
        ],
        stack: [
          { label: "Data", items: ["Python synthetic data generator", "Supabase Postgres", "dbt models"] },
          { label: "ML", items: ["Logistic regression risk model", "Weekly risk scores per work order"] },
          { label: "App", items: ["FastAPI API", "Next.js web app", "three.js Business Brain & Ontology"] },
          { label: "AI", items: ["AI investigation: RAG + OpenAI"], note: "Offline on the public demo, available on request" },
          { label: "Hosting", items: ["Vercel"] },
        ],
        outcomes: [
          { value: "12", label: "Projects with budget vs actual and forecast cost" },
          { value: "2,135", label: "Change orders tracked (1,638 approved)" },
          { value: "16", label: "Subcontractors compared by cost and overrun rate" },
          { value: "0.761", label: "ROC-AUC, risk model on a 1,000-job test set" },
          { value: "70%", label: "Risk on WO-001776, flagged 6 weeks before it went over" },
          { value: "$17,144", label: "Approved change order CO-00727 on WO-001776" },
        ],
        outcomesNote:
          "Demo on synthetic data. The test data deliberately makes change orders more common on jobs that overran, so part of the 0.761 is a planted pattern, not proof of real-world accuracy.",
      },
    },
    tags: ["Next.js", "FastAPI", "Supabase", "dbt", "ML", "RAG"],
    links: [
      { label: "Live demo", href: atlasOpsApp, external: true },
      { label: "Architecture", href: "/projects/atlasops#architecture" },
      { label: "GitHub", href: atlasOpsRepo, external: true },
      { label: "API status", href: `${atlasOpsApi}/ready`, external: true },
    ],
    caseStudy: {
      headline: "Catching over-budget construction jobs before the money is spent",
      intro:
        "AtlasOps is a demo I built end to end to show how I would tackle a common construction problem: jobs that run over budget. It flags the risky work orders, explains why with sources, and lets a person approve or reject the next step. All of the data is synthetic. It contains no employer or customer data, and no real contractor has used it.",
      facts: [
        { label: "Status", value: "Live demo, synthetic data" },
        { label: "Role", value: "Solo: data, ML, API, AI and frontend" },
        { label: "Stack", value: "Next.js · FastAPI · Supabase Postgres · dbt · scikit-learn · pgvector" },
        { label: "Hosting", value: "Vercel (web + API) · Supabase (Postgres)" },
      ],
      problem: {
        customer:
          "No real customer. The user is a fictional general contractor's operations and finance team running several projects, invented so the whole approach could be built and tested end to end.",
        problem:
          "Teams often find out a job went over budget after the money is spent, and change orders and crew labor aren't tied back to the project budget. The demo shows which open work orders are likely to overrun, why, how each project's budget compares with actual and forecast cost, and lets someone record what they decided.",
        baseline:
          "The typical starting point is a periodic report of expensive work orders that someone checks by hand, with no shared record of the decision. This is an assumption for the demo, not a measured baseline.",
      },
      constraints: [
        "Synthetic data only. The generator is reproducible so the whole database can be rebuilt from code.",
        "AI must never act on its own. Recommendations become proposals that a person approves or rejects, and approval performs no operational side effect.",
        "Cost control on AI: investigations run only when a person clicks, with a target of 2,000 tokens or fewer per investigation and a per-hour rate limit.",
        "The core app has to keep working when AI or retrieval is unavailable, and say so plainly.",
        "Low-cost hosting with no paid always-on servers.",
      ],
      deployed: {
        shipped: [
          "A Next.js analyst app on Vercel: overview, projects (budget vs actual by project), work-order queue with change orders, investigations, approvals, analytics with a subcontractor breakdown, and eval pages.",
          "A FastAPI service on Vercel with work-order, summary, risk, change-order, project budget and subcontractor endpoints, plus /health and /ready checks.",
          "Supabase Postgres loaded with 5,000 synthetic work orders, about 30,000 prediction snapshots, 12 projects, 2,135 change orders and 16 subcontractors, behind a least-privilege API database role.",
          "dbt staging, intermediate and mart models with tests, feeding both the API and the ML model.",
          "A scikit-learn logistic-regression model that scores significant cost-overrun risk as decision support.",
          "Grounded AI investigations with retrieval over synthetic notes (pgvector, at most three chunks) and citations, plus a read-only MCP server.",
          "An offline eval harness for structured output, citations, grounding and safety.",
          "One-command database setup: python scripts/seed_supabase.py builds schemas, data, scores, dbt models and security.",
        ],
        notBuilt: [
          "Real authentication. Approvals use a placeholder actor today.",
          "Any write-back to SAP, email or another operational system. All execution is simulated.",
          "AI and retrieval on the public demo. They are built and evaluated, but switched off there to avoid running an API key on an open site.",
        ],
      },
      architecture: {
        stages: [
          {
            label: "Data",
            nodes: [
              { title: "Synthetic generator", detail: "Reproducible projects, job sites, work orders, change orders, subcontractors, crews, equipment, costs", tone: "data" },
              { title: "Supabase Postgres", detail: "Raw schema, least-privilege API role", tone: "data" },
            ],
          },
          {
            label: "Model",
            nodes: [
              { title: "dbt staging → marts", detail: "Tested models, one contract for API and ML", tone: "data" },
              { title: "Risk model", detail: "Logistic regression, cost-overrun probability", tone: "ai" },
            ],
          },
          {
            label: "Serve",
            nodes: [
              { title: "FastAPI on Vercel", detail: "Work-order, risk, investigation APIs; /ready" },
              { title: "RAG + AI investigation", detail: "pgvector, ≤3 chunks, cited, manual trigger", tone: "ai" },
            ],
          },
          {
            label: "Decide",
            nodes: [
              { title: "Next.js analyst app", detail: "Projects, queue, change orders, analytics, Business Brain" },
              { title: "Governed action", detail: "Propose → approve or reject → audited, simulated", tone: "human" },
            ],
          },
        ],
        note: "Data flows left to right. The only path from an AI recommendation to an action goes through a person.",
      },
      decisions: [
        {
          decision: "Make dbt marts the single contract for the API, the ML model and the AI investigator.",
          rejected: "Querying raw tables directly from the API.",
          why: "Business rules live in one tested place, so the dashboard, the model and the AI all see the same definition of cost and overrun.",
        },
        {
          decision: "Run AI investigations only when a person asks for one.",
          rejected: "Automatically summarizing every work order.",
          why: "Keeps token spend predictable and keeps a person in the loop for every AI output.",
        },
        {
          decision: "Record AI recommendations as proposals that need approval and execute nothing.",
          rejected: "Letting the AI write back to downstream systems.",
          why: "In operations, a wrong automated action costs more than a slow one. The audit trail is in place before any real integration.",
        },
        {
          decision: "Ship logistic regression instead of a random forest, and drop committed cost as a feature.",
          rejected: "The more complex model, and a feature that leaks the outcome.",
          why: "On the same test set it had higher ROC-AUC and recall and is easier to explain. Committed cost is partly derived from actual cost in the generator, so it would inflate results.",
        },
        {
          decision: "Keep the deterministic core working without AI, and make /ready name each failing dependency.",
          rejected: "A single up-or-down health check.",
          why: "During the December 2026 outage this check pointed straight at the database instead of the frontend.",
        },
      ],
      results: {
        stats: [
          { value: "5,000", label: "Work orders", note: "Synthetic, with about 30,000 prediction snapshots", synthetic: true },
          { value: "0.761", label: "ROC-AUC, V1 model", note: "1,000-row hold-out. Recall 0.66, precision 0.47. Majority-class baseline accuracy 0.729. Up from 0.745 after adding change orders raised before work started, a pattern the generator plants on purpose", synthetic: true },
          { value: "0.748", label: "ROC-AUC, live snapshots", note: "Shown in the app over historical snapshot predictions", synthetic: true },
          { value: "100%", label: "Offline eval checks", note: "12 synthetic cases: schema, citations, grounding, safety. Avg 924 tokens", synthetic: true },
          { value: "3 / 3", label: "Live eval cases passed", note: "Avg 1,137 tokens, p95 latency 10.2 s. A small sample, not a production guarantee", synthetic: true },
        ],
        note: "All numbers come from synthetic data and describe the system, not a business outcome. Eval checks are rule-based heuristics, not a substitute for human review.",
      },
      incident: {
        title: "Postmortem: the API lost its database (December 2026)",
        summary:
          "Blameless write-up of a real outage on the public demo. The data was synthetic, so no customer data was at risk.",
        timeline: [
          { step: "Symptom", detail: "The site showed a “temporarily unavailable” banner. The frontend itself was healthy." },
          { step: "Detection", detail: "The API's /ready check reported the database as unavailable, so every data request failed the same way." },
          { step: "First hypothesis (wrong)", detail: "A paused Supabase project. Restoring it brought back an empty project with no AtlasOps tables, so that was not the cause." },
          { step: "Root cause (inferred)", detail: "The API pointed at a Render free-tier Postgres database that was no longer there. No Render database remained in the account, which fits a free-tier expiry." },
          { step: "Fix", detail: "Reseeded the synthetic data into Supabase with one command, created a least-privilege API role, moved the API to Vercel, repointed the site and merged the change." },
          { step: "Follow-ups", detail: "Retired the old Render service. Still to do: an alert on /ready and reminders for any free-tier resource that can expire." },
        ],
        lessons: [
          "Know where every dependency lives, and who owns its lifetime.",
          "A readiness check that names the failing dependency cuts diagnosis time.",
          "Reproducible data turned a data loss into a short rebuild.",
        ],
        caveat: "The root cause is inferred from the evidence, not confirmed from Render's logs.",
      },
      gallery: [
        { src: "/projects/atlasops/overview.png", alt: "AtlasOps overview on synthetic construction data: five over-budget jobs ranked by how far they are over, each with scope, crew, spend against estimate and overrun risk, plus totals and model ROC-AUC", caption: "Overview: over-budget construction jobs ranked by overrun (synthetic data)", width: 1440, height: 900 },
        { src: "/projects/atlasops/work-orders.png", alt: "AtlasOps work-order list for construction jobs with scope, crew, risk and variance", caption: "Work-order queue", width: 1440, height: 900 },
        { src: "/projects/atlasops/analytics.png", alt: "AtlasOps analytics page: model quality, what goes with an overrun (material shortage, equipment condition, crew experience) and portfolio cost", caption: "Analytics", width: 1440, height: 900 },
        { src: "/projects/atlasops/evals.png", alt: "AtlasOps AI evaluation summary with offline and live results", caption: "Eval summary: 12 offline cases, 3 live cases", width: 1440, height: 900 },
      ],
      nextSteps: [
        "Publish a model card and a runbook: how to reseed, roll back, and read each degraded state.",
        "Alert on /ready and add reminders for any resource with an expiry date.",
        "Add real sign-in so approvals carry a real identity.",
        "Turn AI investigations on for the public demo behind a hard spend cap.",
        "Serve the app at snapbiz.ai/atlasops with a base path and a rewrite.",
      ],
    },
  },
  {
    slug: "snapdispatch",
    number: "02",
    title: "SnapDispatch",
    status: "pilot",
    accent: "cyan",
    visual: "dispatch",
    summary:
      "A dispatch app for small trucking companies. Owners assign loads, and drivers see their next step and upload paperwork from their phone, in English or Spanish. Live in a pilot with its first customer.",
    showcase: {
      name: "SnapDispatch",
      kind: "Trucking dispatch app",
      outcome: "Owners assign loads. Drivers see their next step and send paperwork from their phone.",
      points: [
        "Live pilot with a local trucking company, its first customer.",
        "Owner and driver apps, in English and Spanish.",
        "Results not measured yet. Tracking starts in the pilot.",
      ],
      video: {
        name: "snapdispatch-loop",
        alt: "AI concept demo on the dark SnapDispatch phone app, with synthetic data: on the owner phone an AI assistant ranks the best loads for Truck 104 and assigns one to Luis Ramirez, who accepts on the driver phone. The step bar runs from red to amber to green, then the AI reads the fuel receipt and delivery paperwork, drafts the invoice and updates weekly profit.",
        frameLabel: "snapdispatch · AI concept demo",
      },
      primary: { label: "Demo on request", href: demoRequest },
    },
    tags: ["Next.js", "Supabase", "Vercel", "Mobile-first", "EN / ES"],
    links: [
      { label: "Demo on request", href: demoRequest },
      { label: "Architecture", href: "/projects/snapdispatch#architecture" },
      { label: "Private repo" },
    ],
    caseStudy: {
      headline: "Building dispatch software with a real trucking company",
      intro:
        "SnapDispatch is a dispatch app for small local trucking companies. The owner assigns loads from the office, drivers see their next step on their phone, and each load's paperwork ends up in one place. It is live in a pilot with its first customer.",
      facts: [
        { label: "Status", value: "Live pilot, first customer" },
        { label: "Role", value: "Everything: talking to the customer, design, build, deploy, support" },
        { label: "Stack", value: "Next.js · TypeScript · Supabase Postgres + private Storage · Vercel" },
        { label: "Environments", value: "Separate staging and production" },
        { label: "Code", value: "Private repo, demo on request" },
      ],
      problem: {
        customer: "A local trucking company with an owner in the office and drivers on the road. The customer is not named here.",
        problem:
          "Dispatch runs on calls and texts. Drivers need one clear next step on their phone, and the owner needs every load's status and paperwork in one place.",
        baseline: "Before-and-after numbers are not measured yet. Measuring them is part of the pilot.",
      },
      constraints: [
        "Drivers work from their phones on the road, so every action needs large touch targets and one obvious next step.",
        "Two languages: drivers can switch between English and Spanish.",
        "Drivers must never see rates or money. This is enforced on the server, not just hidden in the interface.",
        "Every company's data is isolated, and documents are private with authorized upload and download.",
        "Driver pay is agreed by the owner per load. The server never calculates or changes agreed pay.",
        "Times are stored in UTC and shown in the company's own time zone.",
      ],
      deployed: {
        shipped: [
          "Separate owner and driver experiences, with sign-in and role-based access.",
          "A load lifecycle from assignment through acknowledgement, on the road and complete.",
          "Document upload for load paperwork, stored privately.",
          "An English and Spanish switch for drivers.",
          "Separate staging and production deployments on Vercel and Supabase, with CI running tests against Postgres.",
        ],
        notBuilt: [
          "Driver pay calculations. They stay off until the owner confirms the rules.",
          "Self-serve signup. Companies are onboarded by hand during the pilot.",
          "Business KPIs on the owner's home screen before there is enough real data to make them honest.",
        ],
      },
      architecture: {
        stages: [
          {
            label: "People",
            nodes: [
              { title: "Owner (office)", detail: "Assigns loads, reviews documents", tone: "human" },
              { title: "Driver (phone)", detail: "EN / ES, one next action", tone: "human" },
            ],
          },
          {
            label: "App",
            nodes: [
              { title: "Next.js on Vercel", detail: "Owner and driver shells" },
              { title: "API /api/v1", detail: "Server-enforced rules and validation" },
            ],
          },
          {
            label: "Rules",
            nodes: [
              { title: "Load lifecycle", detail: "Assign → acknowledged → on the road → complete" },
              { title: "Access rules", detail: "Company isolation, drivers never see money" },
            ],
          },
          {
            label: "Data",
            nodes: [
              { title: "Supabase Postgres", detail: "Organization on every row, UTC times", tone: "data" },
              { title: "Private Storage", detail: "Authorized document upload and download", tone: "data" },
            ],
          },
        ],
        note: "One modular app, one database, staging and production kept separate. Every write goes through the server.",
      },
      decisions: [
        {
          decision: "Drivers never see rates or money, enforced on the server.",
          rejected: "Hiding the numbers only in the interface.",
          why: "It is a trust and pricing rule the owner set. A hidden field can still leak; a server rule cannot.",
        },
        {
          decision: "Separate owner and driver shells, with a large English and Spanish switch.",
          rejected: "One shared interface with role-based menus.",
          why: "More screens to build, but each role gets one obvious next action on the device they actually use.",
        },
        {
          decision: "One modular monolith on one database for the pilot.",
          rejected: "Separate services from day one.",
          why: "A single carrier with owner and drivers sharing loads does not need the extra failure modes of a distributed system.",
        },
        {
          decision: "Staging runs against the real API and database, with no mock persistence.",
          rejected: "A browser-only demo mode for testing.",
          why: "Slower early demos, but no gap between what is tested and what runs in production.",
        },
        {
          decision: "Show no business KPIs until real data exists.",
          rejected: "Placeholder charts and sample numbers.",
          why: "The screen looks emptier, but it never shows the customer a made-up number.",
        },
      ],
      results: {
        stats: [],
        note: "Outcome metrics are not measured yet. The pilot will track time to assign a load, driver acknowledgement time, loads closed with complete paperwork, and weekly active owners and drivers. Numbers will be published here only after they are measured with the customer.",
      },
      gallery: [
        { src: "/projects/snapdispatch/driver-01-today.png", alt: "Driver phone screen: today's load from Fresno to Dallas with an Accept button", caption: "Driver: today's load", width: 780, height: 1688 },
        { src: "/projects/snapdispatch/driver-03-upload-papers.png", alt: "Driver phone screen for uploading bill of lading, proof of delivery and receipts", caption: "Driver: upload papers", width: 780, height: 1688 },
        { src: "/projects/snapdispatch/owner-02-trucks.png", alt: "Owner phone screen listing trucks with route progress and status", caption: "Owner: trucks on the road", width: 780, height: 1688 },
        { src: "/projects/snapdispatch/owner-04-add-load-pdf.png", alt: "Owner phone screen adding a load from a rate confirmation PDF, with two fields flagged to check", caption: "Owner: add a load from a PDF", width: 780, height: 1688 },
      ],
      nextSteps: [
        "Capture before-and-after numbers with the customer and publish only what is measured.",
        "Add document extraction with a human review step for low-confidence fields, plus a labeled eval set.",
        "Write a runbook and a release-and-rollback note for production.",
        "Ask the customer whether they are willing to be named or quoted.",
      ],
    },
  },
  {
    slug: "gtm-project",
    number: "03",
    title: "GTM Project",
    status: "in-build",
    accent: "blue",
    visual: "gtm",
    summary: "A go-to-market engineering project, in build now. The case study will be published when it ships.",
    showcase: {
      name: "GTM Project",
      kind: "Go-to-market build",
      outcome: "A go-to-market engineering project, being built now.",
      points: ["Scope is being set.", "The case study goes up when it ships, with real results only."],
    },
    tags: ["GTM", "In build"],
    links: [],
    caseStudy: emptyCaseStudy(
      "Go-to-market project",
      "This project is in build. The case study will follow the same format as the others: problem, constraints, what shipped, architecture, decisions, honest results and what comes next.",
    ),
  },
  {
    slug: "project-04",
    number: "04",
    title: "Project 04",
    status: "in-build",
    accent: "magenta",
    visual: "tbd",
    summary: "The next forward deployed project. Details will be published once it is scoped and underway.",
    showcase: {
      name: "Project 04",
      kind: "Next deployment",
      outcome: "An open slot for the next real forward deployed project.",
      points: ["Got a messy process worth fixing?", "This slot could be yours."],
      primary: { label: "Pitch a project", href: `mailto:${contactEmail}?subject=${encodeURIComponent("Project idea")}` },
    },
    tags: ["Coming soon"],
    links: [],
    caseStudy: emptyCaseStudy(
      "Project 04",
      "This slot is reserved for the next forward deployed project. The case study will be published once there is real work to show.",
    ),
  },
];

export const projectsBySlug: Record<string, Project> = Object.fromEntries(
  projects.map((project) => [project.slug, project]),
);
