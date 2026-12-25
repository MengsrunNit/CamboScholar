"use client";

import { useParams } from "next/navigation";
import { Skeleton } from "@/components/ui/Skeleton";
import { defaultLocale, isLocale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";

export default function Loading() {
  const param = useParams<{ locale: string }>().locale;
  const t = dictionaries[isLocale(param) ? param : defaultLocale].library;

  return (
    <div role="status" className="mx-auto grid max-w-5xl gap-4 px-4 py-6 sm:grid-cols-2 lg:grid-cols-3">
      <span className="sr-only">{t.loading}</span>
      {[1, 2, 3].map((n) => (
        <Skeleton key={n} className="h-56" />
      ))}
    </div>
  );
}
