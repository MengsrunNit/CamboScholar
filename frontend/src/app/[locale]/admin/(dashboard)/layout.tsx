import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { signOut } from "@/features/admin/actions";
import { dashboardPath } from "@/features/admin/links";
import { requireAdmin } from "@/features/admin/session";
import { getLocaleContext } from "@/i18n/server";

export const metadata: Metadata = { robots: { index: false } };

type Props = { params: Promise<{ locale: string }>; children: ReactNode };

export default async function DashboardLayout({ params, children }: Props) {
  const { locale, t } = await getLocaleContext(params);
  const user = await requireAdmin(locale);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 lg:flex-row">
      <aside className="flex flex-col gap-3 lg:w-56 lg:shrink-0">
        <p className="text-sm text-text-muted">
          {t.admin.signedInAs} <span className="font-semibold text-text">{user.full_name}</span>
        </p>
        <nav aria-label={t.admin.navigation}>
          <ul className="flex flex-col gap-1">
            <li>
              <Link href={dashboardPath(locale)} className="flex min-h-11 items-center rounded-control px-3 hover:bg-primary-tint">
                {t.admin.overview}
              </Link>
            </li>
            {[t.admin.resources, t.admin.lookups].map((label) => (
              <li key={label} className="flex min-h-11 flex-wrap items-center gap-x-2 px-3 text-text-muted">
                {label} <span className="text-sm">({t.admin.later})</span>
              </li>
            ))}
          </ul>
        </nav>
        <form action={signOut.bind(null, locale)}>
          <Button type="submit" variant="secondary">
            {t.admin.signOut}
          </Button>
        </form>
      </aside>
      <main className="flex flex-1 flex-col gap-4">{children}</main>
    </div>
  );
}
