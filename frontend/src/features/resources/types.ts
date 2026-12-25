import type { Locale } from "@/i18n/config";

// Fields follow the database design in docs/MVP_PLAN.md, section 4
export type ResourceLanguage = "km" | "en" | "bilingual";

export type Term = { slug: string; name: Record<Locale, string> };

export type Taxonomy = { subjects: Term[]; categories: Term[]; levels: Term[] };

export type Resource = {
  slug: string;
  title: string;
  /** The language the title and description are written in */
  textLanguage: Locale;
  description: string;
  author: string;
  language: ResourceLanguage;
  category: string;
  subject: string;
  levels: string[];
  /** Where the material came from */
  source: string;
  /** The credit its licence asks readers to see */
  attribution: string;
  licence: string;
  fileSizeBytes: number;
  /** The year the material itself is from, not when it was added here */
  year: number;
  /** ISO date */
  publishedAt: string;
};
