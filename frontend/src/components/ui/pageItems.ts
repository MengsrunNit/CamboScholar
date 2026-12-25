/** Page numbers to show: first, last, current and its neighbours. "gap" marks skipped pages. */
export function pageItems(current: number, total: number): (number | "gap")[] {
  const wanted = [1, current - 1, current, current + 1, total];
  const pages = [...new Set(wanted)].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);

  return pages.flatMap((page, i) => {
    const skipped = i === 0 ? 0 : page - pages[i - 1] - 1;
    if (skipped === 0) return [page];
    // A gap of one page shows the number, which takes no more room than a mark
    return skipped === 1 ? [page - 1, page] : ["gap" as const, page];
  });
}
