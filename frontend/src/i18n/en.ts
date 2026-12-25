export const en = {
  meta: {
    description: "Free educational resources for Cambodian students.",
  },
  header: {
    skipToContent: "Skip to content",
    library: "Library",
    language: "Language",
  },
  footer: {
    mission: "Free to read. No account needed.",
    licensing: "Only legally distributable materials.",
  },
  home: {
    title: "Free learning for every student",
    intro: "Free to read. No account needed.",
    searchLabel: "Search resources",
    searchPlaceholder: "Search books, notes and exercises",
    searchButton: "Search",
    subjects: "Subjects",
    categories: "Types of material",
    levels: "Education levels",
    recent: "Recently added",
    browseAll: "Browse all resources",
  },
  resource: {
    sampleData: "Sample data: these resources are examples, not real materials.",
    languages: { km: "Khmer", en: "English", bilingual: "Khmer and English" },
  },
  library: {
    title: "Library",
    filters: "Filters",
    language: "Language",
    apply: "Apply filters",
    clear: "Clear all",
    sort: "Sort by",
    sortApply: "Sort",
    sortOptions: { newest: "Newest", title: "Title" },
    resultOne: "1 result",
    resultMany: "{count} results",
    results: "Results",
    showing: "Showing {shown} of {total} resources",
    year: "Year",
    allYears: "All years",
    emptyTitle: "No resources found",
    emptyDescription: "Try another word or remove a filter.",
    errorTitle: "Something went wrong",
    errorDescription: "We could not load the resources.",
    retry: "Try again",
  },
  notFound: {
    title: "Page not found",
    description: "Check the address, or go back to the homepage.",
    home: "Go to homepage",
  },
  pagination: {
    navigation: "Pages",
    previous: "Previous page",
    next: "Next page",
  },
};

/** English defines the shape. A translation with a missing or extra key fails the type check */
export type Dictionary = typeof en;
