"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { defaultLocale, isLocale } from "@/i18n/config";
import { authenticate, type SignInError } from "./api";
import { dashboardPath, signInPath } from "./links";
import { sessionCookie, sessionSeconds } from "./session";

export type SignInState = { error?: SignInError; email?: string };

// The language comes from the browser, so it is checked before it is put in an address
const safeLocale = (value: string) => (isLocale(value) ? value : defaultLocale);

export async function signIn(locale: string, _: SignInState, form: FormData): Promise<SignInState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const result = await authenticate(email, password);
  if ("error" in result) return { error: result.error, email };

  (await cookies()).set(sessionCookie, result.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: sessionSeconds,
  });
  redirect(dashboardPath(safeLocale(locale)));
}

/** Removes the cookie. The API cannot revoke a token, so it stays valid until it expires */
export async function signOut(locale: string) {
  (await cookies()).delete(sessionCookie);
  redirect(signInPath(safeLocale(locale)));
}
