import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Locale } from "@/i18n/config";
import { fetchUser } from "./api";
import { signInPath } from "./links";

export const sessionCookie = "admin_session";

/** The same lifetime as the API's token (ACCESS_TOKEN_EXPIRE_MINUTES) */
export const sessionSeconds = 30 * 60;

/** Asks the API once per request */
export const currentAdmin = cache(async () => {
  const token = (await cookies()).get(sessionCookie)?.value;
  const user = token ? await fetchUser(token) : null;
  return user?.role === "admin" ? user : null;
});

/** Call in every admin page. A layout alone is not enough: it is not run again on navigation */
export async function requireAdmin(locale: Locale) {
  return (await currentAdmin()) ?? redirect(signInPath(locale));
}
