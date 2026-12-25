import { notFound } from "next/navigation";
import { isLocale } from "./config";
import { dictionaries } from "./dictionaries";

/** For server pages and layouts: reads the [locale] parameter, or shows 404 */
export async function getLocaleContext(params: Promise<{ locale: string }>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return { locale, t: dictionaries[locale] };
}
