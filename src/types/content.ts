export type ProjectSlug =
  | "autonomous-drone"
  | "capital-01-health"
  | "smart-plant"
  | "onetap";

/**
 * How far a project actually got. Drives the status badge colour and label
 * so a concept can never be styled like shipped work.
 */
export type ProjectStatusKind =
  | "implemented"
  | "hackathon"
  | "prototype"
  | "in-development"
  | "concept";

export interface ProjectStatus {
  kind: ProjectStatusKind;
  label: string;
}

export interface CaseStudySection {
  id: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  /** Short qualifier rendered under the section, e.g. "Conceptual diagram". */
  note?: string;
  /** Renders a project-specific visual registered for this slug + id. */
  visual?: string;
}

/** Explicit split between what exists, what is simulated, and what is proposed. */
export interface StatusBreakdown {
  implemented: string[];
  inProgress?: string[];
  simulated?: string[];
  proposed?: string[];
  unresolved?: string[];
}

export interface Project {
  slug: ProjectSlug;
  name: string;
  shortName: string;
  category: string;
  role: string;
  context?: string;
  status: ProjectStatus;
  summary: string;
  description: string;
  highlights: string[];
  technologies: string[];
  contributions: {
    individual: string[];
    team?: string[];
  };
  breakdown: StatusBreakdown;
  sections: CaseStudySection[];
  /** Plain-text README used by the terminal's simulated filesystem. */
  readme: string;
  seoDescription: string;
}

export interface Experience {
  company: string;
  title: string;
  start: string;
  end: string;
  credential?: string;
  technologies: string[];
  bullets: string[];
}

export interface Education {
  school: string;
  degree: string;
  graduation: string;
}

export interface Leadership {
  role: string;
  organization: string;
  bullets: string[];
}

export interface SkillGroup {
  label: string;
  items: string[];
}
