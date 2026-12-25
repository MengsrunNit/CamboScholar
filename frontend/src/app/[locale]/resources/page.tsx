import type { Metadata } from "next";
import { LibraryView } from "@/features/resources/LibraryView";
import { parseQuery, type SearchParams } from "@/features/resources/query";
import { resourceRepository } from "@/features/resources/repository";
import { SampleDataNotice } from "@/features/resources/SampleDataNotice";
import { getLocaleContext } from "@/i18n/server";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await getLocaleContext(params);
  return { title: `${t.library.title} · CamboScholar` };
}

export default async function LibraryPage({ params, searchParams }: Props) {
  const { locale, t } = await getLocaleContext(params);
  const taxonomy = await resourceRepository.taxonomy();
  const query = parseQuery(await searchParams, taxonomy);
  const [result, summary] = await Promise.all([
    resourceRepository.search(query),
    resourceRepository.summary(),
  ]);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6">
      <SampleDataNotice text={t.resource.sampleData} />
      <h1 className="text-2xl font-semibold text-primary">{t.library.title}</h1>
      <LibraryView locale={locale} t={t} taxonomy={taxonomy} query={query} result={result} summary={summary} />
    </main>
  );
}
