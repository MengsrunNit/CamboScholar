import type { Dictionary } from "@/i18n/en";

export function Footer({ t }: { t: Dictionary["footer"] }) {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-5xl px-4 py-6 text-sm text-text-muted">
        <p>{t.mission}</p>
        <p>{t.licensing}</p>
      </div>
    </footer>
  );
}
