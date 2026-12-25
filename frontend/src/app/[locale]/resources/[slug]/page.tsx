import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resourceRepository } from "@/features/resources/repository";
import { ResourceDetail } from "@/features/resources/ResourceDetail";
import { SampleDataNotice } from "@/features/resources/SampleDataNotice";
import { getLocaleContext } from "@/i18n/server";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resource = await resourceRepository.bySlug((await params).slug);
  return resource ? { title: `${resource.title} · CamboScholar`, description: resource.description } : {};
}

export default async function ResourcePage({ params }: Props) {
  const { locale, t } = await getLocaleContext(params);
  const [resource, taxonomy] = await Promise.all([
    resourceRepository.bySlug((await params).slug),
    resourceRepository.taxonomy(),
  ]);
  if (!resource) notFound();

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6">
      <SampleDataNotice text={t.resource.sampleData} />
      <ResourceDetail resource={resource} taxonomy={taxonomy} locale={locale} t={t.resource} />
    </main>
  );
}
