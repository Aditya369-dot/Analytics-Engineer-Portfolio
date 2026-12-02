import { contactEmail, githubProfile } from "@/data/projects";

export const portfolioNavigation = [
  { label: "Home", href: "/#home" },
  { label: "Projects", href: "/#projects" },
  { label: "Career", href: "/#career" },
  { label: "About", href: "/#about" },
  { label: "Tech Stack", href: "/#tech-stack" },
  { label: "Contact", href: "/#contact" },
] as const;

export const portfolioLinks = {
  cv: "/assets/cv/aditya-bholla-resume.pdf",
  // Source: links embedded in public/assets/cv/aditya-bholla-resume.pdf.
  linkedin: "https://www.linkedin.com/in/aditya-b-231a0a194/",
  github: githubProfile,
  email: `mailto:${contactEmail}`,
} as const;

export const heroContent = {
  eyebrow: "Forward deployed engineer · Data × AI",
  titleLines: ["I embed with", "operators"],
  titleAccentLines: ["and ship AI", "to production."],
  description:
    "Analytics engineer turned forward deployed engineer. I sit with trucking and utility operators, wire up their messy data, and deploy data, AI and automation they actually use.",
  status: "Open to forward deployed roles and pilot engagements",
  actions: {
    primary: { label: "Read the case studies", href: "/#projects" },
    secondary: { label: "AtlasOps live demo", href: "https://atlasops-utility-operational-intell.vercel.app" },
  },
} as const;

export const digitalTwinContent = {
  title: "Digital Twin",
  status: "Grounded mode",
  description: "Answers only from curated portfolio sources",
  traits: ["Embeds with operators", "Ships to production", "Measures honestly"],
} as const;

export const socialLinks = [
  { label: "LinkedIn", href: portfolioLinks.linkedin, icon: "linkedin", external: true },
  { label: "GitHub", href: portfolioLinks.github, icon: "github", external: true },
  { label: "Email", href: portfolioLinks.email, icon: "email", external: false },
] as const;

export const careerMilestones = [
  {
    year: "2020",
    role: "BI Analyst",
    employer: "Pro Football Focus",
    stage: "Data Analysis",
    accent: "violet",
    level: 38,
  },
  {
    year: "2021–2024",
    role: "BI Analyst",
    employer: "CapMetro",
    stage: "Business Intelligence",
    accent: "blue",
    level: 72,
  },
  {
    year: "2024",
    role: "Analytics Engineer",
    employer: "PG&E · Contract",
    stage: "Analytics Engineering",
    accent: "cyan",
    level: 120,
  },
  {
    year: "2025+",
    role: "Analytics Engineer",
    employer: "PG&E · FTE",
    stage: "Data Systems",
    accent: "cyan",
    level: 180,
  },
  {
    year: "2026+",
    role: "Forward Deployed Engineering",
    employer: "SnapBiz · SnapDispatch pilot",
    stage: "Deployed Data + AI Systems",
    accent: "future",
    level: 240,
  },
] as const;

export const aboutContent = {
  label: "About / Operating principles",
  titleLead: "Embed. Scope. Ship.",
  titleAccent: "Measure honestly.",
  bio: [
    "I’m Aditya Bholla. I started in business intelligence and analytics engineering across sports, transit and utility operations, where I learned that a dashboard is not the finish line.",
    "Now I work the way a forward deployed engineer does: sit with the operator, find the real constraint, ship something small into production, measure it, and write down what I decided and what I left out. SnapDispatch, my dispatch app for local trucking companies, is in a pilot with its first customer.",
  ],
  principles: ["Customer-embedded", "Production-minded", "Evidence over claims"],
} as const;

// Repository-grounded career facts only. Replace with verified impact metrics in task 4.1.
export const impactMetrics = [
  { value: "2020", label: "Career foundation", detail: "First documented BI role" },
  { value: "05", label: "Career milestones", detail: "From BI to future platforms" },
  { value: "04", label: "Discipline stages", detail: "Analysis through applied AI" },
  { value: "03", label: "Career sectors", detail: "Sports · transit · utilities" },
] as const;

export const techStack = [
  { category: "Languages", items: ["Python", "TypeScript", "SQL"] },
  { category: "Data platforms", items: ["PostgreSQL", "Snowflake", "Palantir", "Power BI", "dbt"] },
  { category: "Cloud", items: ["Azure", "AWS"] },
  { category: "Applications", items: ["FastAPI", "React", "Next.js", "Tailwind", "Git"] },
] as const;

export const contactContent = {
  label: "Start a conversation",
  title: "Have an operations problem worth shipping? Let’s talk.",
  description:
    "I’m open to forward deployed engineering roles and to pilot engagements where data, AI or automation needs to reach real operators. Email is the fastest way to reach me.",
  cta: { label: "Email me", href: portfolioLinks.email },
} as const;
