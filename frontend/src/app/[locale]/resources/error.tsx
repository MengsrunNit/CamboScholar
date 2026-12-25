"use client";

import { useParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { defaultLocale, isLocale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";

export default function LibraryError({ reset }: { error: Error; reset: () => void }) {
  const param = useParams<{ locale: string }>().locale;
  const t = dictionaries[isLocale(param) ? param : defaultLocale].library;

  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <ErrorState title={t.errorTitle} description={t.errorDescription} action={<Button onClick={reset}>{t.retry}</Button>} />
    </main>
  );
}
