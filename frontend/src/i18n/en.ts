export const en = {
  meta: {
    description: "Free educational resources for Cambodian students.",
  },
  header: {
    skipToContent: "Skip to content",
    language: "Language",
  },
  footer: {
    mission: "Free to read. No account needed.",
    licensing: "Only legally distributable materials.",
  },
  home: {
    title: "Free learning for every student",
    comingSoon: "The library is coming soon.",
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
