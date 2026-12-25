"use client";

import { useParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { defaultLocale, isLocale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  const param = useParams<{ locale: string }>().locale;
  const t = dictionaries[isLocale(param) ? param : defaultLocale];

  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <ErrorState title={t.library.errorTitle} description={t.admin.errors.unavailable} action={<Button onClick={reset}>{t.library.retry}</Button>} />
    </main>
  );
}
