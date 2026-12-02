import type { ProjectLink } from "@/data/projects";

type ProjectLinkListProps = {
  links: readonly ProjectLink[];
  compact?: boolean;
};

export function ProjectLinkList({ links, compact = false }: ProjectLinkListProps) {
  const itemClass = compact
    ? "inline-flex min-h-11 items-center text-xs font-medium"
    : "inline-flex min-h-11 items-center rounded-lg border border-panel-border bg-panel px-4 font-display text-xs font-semibold uppercase tracking-[0.1em]";

  return (
    <ul className={`flex flex-wrap ${compact ? "gap-x-4" : "gap-3"}`}>
      {links.map((link) => (
        <li key={link.label}>
          {link.href ? (
            <a
              href={link.href}
              className={`${itemClass} text-muted-foreground transition-colors hover:text-foreground ${compact ? "" : "hover:border-accent-cyan"}`}
              {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {link.label}
              {link.external && (
                <>
                  <span className="ml-1" aria-hidden="true">↗</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </>
              )}
            </a>
          ) : (
            <span className={`${itemClass} text-muted-foreground/70`} title="The source code is private. A demo is available on request.">
              {link.label}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
