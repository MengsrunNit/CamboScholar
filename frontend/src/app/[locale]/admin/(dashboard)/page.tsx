import type { Metadata } from "next";
import { requireAdmin } from "@/features/admin/session";
import { getLocaleContext } from "@/i18n/server";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await getLocaleContext(params);
  return { title: `${t.admin.dashboard} · CamboScholar` };
}

export default async function DashboardPage({ params }: Props) {
  const { locale, t } = await getLocaleContext(params);
  await requireAdmin(locale);

  return (
    <>
      <h1 className="text-2xl font-semibold text-primary">{t.admin.dashboard}</h1>
      <p>{t.admin.intro}</p>
    </>
  );
}
