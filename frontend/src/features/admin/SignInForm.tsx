"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { TextInput } from "@/components/ui/TextInput";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/en";
import { signIn, type SignInState } from "./actions";

export function SignInForm({ locale, t }: { locale: Locale; t: Dictionary["admin"] }) {
  const [state, action, pending] = useActionState(signIn.bind(null, locale), {} as SignInState);

  return (
    <form action={action} className="flex flex-col gap-4">
      {state.error && (
        <p role="alert" className="rounded-control border border-danger bg-surface px-3 py-2 text-danger">
          {t.errors[state.error]}
        </p>
      )}
      <TextInput label={t.email} name="email" type="email" autoComplete="username" required defaultValue={state.email} />
      <TextInput label={t.password} name="password" type="password" autoComplete="current-password" required />
      <Button type="submit" disabled={pending}>
        {t.signIn}
      </Button>
    </form>
  );
}
