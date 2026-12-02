import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";

const base = "https://www.snapbiz.ai";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: base, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/skills`, changeFrequency: "monthly", priority: 0.7 },
    ...projects
      .filter((project) => !project.caseStudy.draft)
      .map((project) => ({ url: `${base}/projects/${project.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
