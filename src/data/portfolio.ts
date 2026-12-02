import { contactEmail, githubProfile } from "@/data/projects";

export const portfolioNavigation = [
  { label: "Home", href: "/#home" },
  { label: "Projects", href: "/#projects" },
  { label: "Skills", href: "/#skills" },
  { label: "Career", href: "/#career" },
  { label: "About", href: "/#about" },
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
  eyebrow: "Forward deployed engineer",
  titleLines: ["I ship", "end-to-end", "solutions,"],
  titleAccentLines: ["from messy data", "to production."],
  description:
    "I sit with the people doing the work, find where data and processes break, and build the data, AI and automation tools they actually use. I own it from the first conversation to production.",
  status: "Open to forward deployed roles and pilot projects",
  actions: {
    primary: { label: "See my work", href: "/#projects" },
    secondary: { label: "AtlasOps live demo", href: "https://atlasops-utility-operational-intell.vercel.app" },
  },
} as const;

export const digitalTwinContent = {
  title: "Digital Twin",
  status: "Grounded mode",
  description: "Answers only from curated portfolio sources",
  traits: ["Learns the work", "Ships end to end", "Honest numbers"],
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
    stage: "Shipping with real customers",
    accent: "future",
    level: 240,
  },
] as const;

export const aboutContent = {
  label: "About / Operating principles",
  titleLead: "Learn the work. Ship the fix.",
  titleAccent: "Keep it honest.",
  bio: [
    "I’m Aditya Bholla. I’ve worked in data and analytics roles at Pro Football Focus, CapMetro and PG&E, building reports, data pipelines and an AI analytics assistant. Along the way I learned that a dashboard on its own rarely changes how people work.",
    "So now I work as a forward deployed engineer: I learn how a team really works, build the smallest tool that fixes the biggest headache, and stay until it runs in daily use. My first real deployment is SnapDispatch, a dispatch app in a pilot with a local trucking company. AtlasOps is a demo I built on synthetic data to show the same approach for operations teams.",
  ],
  principles: ["Learn the work first", "Ship small, ship real", "Only honest numbers"],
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
  title: "Got a messy process worth fixing? Let’s talk.",
  description:
    "I’m open to forward deployed engineering roles and to small pilot projects where a team needs software that fits how they actually work. Email is the fastest way to reach me.",
  cta: { label: "Email me", href: portfolioLinks.email },
} as const;

export const fdeSteps = {
  label: "What a forward deployed engineer does",
  steps: [
    { title: "Embed and learn the work", text: "Sit with the team, see how the work really gets done, and find what costs them the most time or money." },
    { title: "Build the smallest useful fix", text: "Pick the one problem worth solving first and build a simple tool people can use right away." },
    { title: "Ship it and keep it running", text: "Put it into daily use, check that it actually helped, and keep it working after launch." },
  ],
} as const;
