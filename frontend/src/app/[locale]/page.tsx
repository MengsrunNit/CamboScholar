import { getLocaleContext } from "@/i18n/server";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { t } = await getLocaleContext(params);

  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-3xl font-semibold text-primary">{t.home.title}</h1>
      <p className="mt-3">{t.home.comingSoon}</p>
    </main>
  );
}
