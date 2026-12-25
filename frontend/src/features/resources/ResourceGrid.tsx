import type { ComponentProps } from "react";
import { ResourceCard } from "./ResourceCard";
import type { Resource } from "./types";

type Props = Omit<ComponentProps<typeof ResourceCard>, "resource"> & { resources: Resource[] };

export function ResourceGrid({ resources, ...card }: Props) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {resources.map((resource) => (
        <li key={resource.slug}>
          <ResourceCard resource={resource} {...card} />
        </li>
      ))}
    </ul>
  );
}
