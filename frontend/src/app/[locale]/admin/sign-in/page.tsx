import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { dashboardPath } from "@/features/admin/links";
import { currentAdmin } from "@/features/admin/session";
import { SignInForm } from "@/features/admin/SignInForm";
import { getLocaleContext } from "@/i18n/server";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await getLocaleContext(params);
  return { title: `${t.admin.signInTitle} · CamboScholar`, robots: { index: false } };
}

export default async function SignInPage({ params }: Props) {
  const { locale, t } = await getLocaleContext(params);
  if (await currentAdmin()) redirect(dashboardPath(locale));

  return (
    <main className="mx-auto flex max-w-sm flex-col gap-4 px-4 py-10">
      <h1 className="text-2xl font-semibold text-primary">{t.admin.signInTitle}</h1>
      <SignInForm locale={locale} t={t.admin} />
    </main>
  );
}
