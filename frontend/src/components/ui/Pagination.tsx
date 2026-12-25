import Link from "next/link";
import { cn } from "@/lib/cn";
import { pageItems } from "./pageItems";

type PaginationProps = {
  current: number;
  total: number;
  hrefFor: (page: number) => string;
  labels: { navigation: string; previous: string; next: string };
};

const item = "inline-flex size-11 items-center justify-center rounded-control border";

export function Pagination({ current, total, hrefFor, labels }: PaginationProps) {
  if (total <= 1) return null;

  const arrow = (page: number, label: string, symbol: string) =>
    page >= 1 && page <= total ? (
      <Link href={hrefFor(page)} aria-label={label} className={cn(item, "border-border-control bg-surface")}>
        {symbol}
      </Link>
    ) : (
      <span aria-hidden="true" className={cn(item, "border-border opacity-40")}>
        {symbol}
      </span>
    );

  return (
    <nav aria-label={labels.navigation}>
      <ul className="flex flex-wrap items-center justify-center gap-2">
        <li>{arrow(current - 1, labels.previous, "‹")}</li>
        {pageItems(current, total).map((page, i) => (
          <li
            key={page === "gap" ? `gap-${i}` : page}
            // Phones show only the first, current and last page, so the row does not wrap
            className={cn(page !== "gap" && ![1, current, total].includes(page) && "max-sm:hidden")}
          >
            {page === "gap" ? (
              <span className="px-1 text-text-muted">…</span>
            ) : (
              <Link
                href={hrefFor(page)}
                aria-current={page === current ? "page" : undefined}
                className={cn(
                  item,
                  page === current
                    ? "border-primary bg-primary font-semibold text-surface"
                    : "border-border-control bg-surface",
                )}
              >
                {page}
              </Link>
            )}
          </li>
        ))}
        <li>{arrow(current + 1, labels.next, "›")}</li>
      </ul>
    </nav>
  );
}
