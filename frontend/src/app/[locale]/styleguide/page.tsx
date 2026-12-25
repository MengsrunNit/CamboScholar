import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CheckboxGroup } from "@/components/ui/CheckboxGroup";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Pagination } from "@/components/ui/Pagination";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextInput } from "@/components/ui/TextInput";
import { getLocaleContext } from "@/i18n/server";

export const metadata: Metadata = { title: "Styleguide", robots: { index: false } };

const colors = [
  "bg-primary",
  "bg-primary-hover",
  "bg-primary-tint",
  "bg-accent",
  "bg-background",
  "bg-surface",
  "bg-text",
  "bg-text-muted",
  "bg-border",
  "bg-border-control",
  "bg-danger",
];

const sizes = ["text-3xl", "text-2xl", "text-xl", "text-lg", "text-base", "text-sm"];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold text-primary">{title}</h2>
      {children}
    </section>
  );
}

/** Development only: every UI component and its states in one place */
export default async function StyleguidePage({ params }: { params: Promise<{ locale: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { locale, t } = await getLocaleContext(params);
  const self = `/${locale}/styleguide`;

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-8">
      <h1 className="text-3xl font-semibold text-primary">CamboScholar</h1>

      <Section title="Colour">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {colors.map((color) => (
            <li key={color} className="text-sm">
              <div className={`h-12 rounded-control border border-border ${color}`} />
              {color.slice(3)}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Type">
        {sizes.map((size) => (
          <p key={size} className={size}>
            Free learning for every student
          </p>
        ))}
        <p lang="km" className="text-lg">
          ការសិក្សាដោយឥតគិតថ្លៃសម្រាប់សិស្សគ្រប់រូប
        </p>
      </Section>

      <Section title="Buttons">
        {[false, true].map((disabled) => (
          <div key={String(disabled)} className="flex flex-wrap gap-3">
            <Button disabled={disabled}>Primary</Button>
            <Button variant="secondary" disabled={disabled}>Secondary</Button>
            <Button variant="text" disabled={disabled}>Text</Button>
          </div>
        ))}
      </Section>

      <Section title="Form controls">
        <SearchInput label="Search resources" placeholder="Search books, notes…" />
        <TextInput label="Email" type="email" />
        <TextInput label="Email with an error" defaultValue="student" error="Enter a valid email address." />
        <Select
          label="Sort"
          options={[{ value: "new", label: "Newest" }, { value: "title", label: "Title" }]}
        />
        <CheckboxGroup
          legend="Subject"
          name="subject"
          defaultSelected={["math"]}
          options={[{ value: "math", label: "Mathematics" }, { value: "science", label: "Science" }]}
        />
      </Section>

      <Section title="Chips and badges">
        <div className="flex flex-wrap gap-2">
          <Chip href={self} selected>Mathematics</Chip>
          <Chip href={self}>Science</Chip>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>English</Badge>
          <Badge>Grade 10</Badge>
        </div>
      </Section>

      <Section title="Card">
        <Card>
          <h3 className="text-lg font-semibold">Sample resource</h3>
          <p className="text-sm text-text-muted">PDF, 2.4 MB</p>
        </Card>
      </Section>

      <Section title="Pagination">
        <Pagination
          current={5}
          total={9}
          hrefFor={(page) => `${self}?page=${page}`}
          labels={t.pagination}
        />
      </Section>

      <Section title="States">
        <EmptyState
          title="No resources found"
          description="Try another word or remove a filter."
          action={<Button variant="secondary">Clear filters</Button>}
        />
        <ErrorState
          title="Something went wrong"
          description="We could not load the resources."
          action={<Button>Try again</Button>}
        />
        <Card className="flex flex-col gap-2">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
        </Card>
      </Section>
    </main>
  );
}
