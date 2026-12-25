import Link from "next/link";
import { Hero } from "@/features/home/Hero";
import { Shortcuts } from "@/features/home/Shortcuts";
import { libraryPath } from "@/features/resources/links";
import { resourceRepository } from "@/features/resources/repository";
import { ResourceGrid } from "@/features/resources/ResourceGrid";
import { SampleDataNotice } from "@/features/resources/SampleDataNotice";
import { getLocaleContext } from "@/i18n/server";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, t } = await getLocaleContext(params);
  const [taxonomy, recent] = await Promise.all([
    resourceRepository.taxonomy(),
    resourceRepository.recent(3),
  ]);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-6">
      <SampleDataNotice text={t.resource.sampleData} />
      <Hero locale={locale} t={t.home} />
      <Shortcuts title={t.home.subjects} filter="subject" terms={taxonomy.subjects} locale={locale} />
      <Shortcuts title={t.home.categories} filter="category" terms={taxonomy.categories} locale={locale} />
      <Shortcuts title={t.home.levels} filter="level" terms={taxonomy.levels} locale={locale} />
      <section aria-labelledby="recent-heading" className="flex flex-col gap-3">
        <h2 id="recent-heading" className="text-xl font-semibold">
          {t.home.recent}
        </h2>
        <ResourceGrid resources={recent} taxonomy={taxonomy} locale={locale} t={t.resource} />
        <Link href={libraryPath(locale)} className="inline-flex min-h-11 items-center self-start text-primary underline underline-offset-4">
          {t.home.browseAll}
        </Link>
      </section>
    </main>
  );
}
