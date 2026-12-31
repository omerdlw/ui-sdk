import { Link } from "@omerdlw/core/router";
import { Input, Select } from "@omerdlw/ui-sdk";
import { useState } from "react";

import { type ComponentPage, COMPONENTS, search } from "../catalog";
import { initialOf } from "../demo/controls";
import { GROUPS } from "../entry";

const ALL = "All components";
const KINDS = [ALL, ...GROUPS].map((kind) => ({ label: kind, value: kind }));

export function Card({ page }: { page: ComponentPage }) {
  const { card, demo, doc, href } = page;
  return (
    <li className="tile relative">
      <div aria-hidden className="preview p-6 text-ui-md" inert>
        {card ?? demo.render(initialOf(demo.controls))}
      </div>
      <Link className="name after:absolute after:inset-0" href={href}>
        {doc.title}
      </Link>
    </li>
  );
}

export function Overview() {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState(ALL);
  const matches = new Set(search(query).map(({ href }) => href));
  const shown = COMPONENTS.filter(
    ({ group, href }) => matches.has(href) && (kind === ALL || group === kind),
  );
  return (
    <>
      <title>Components · @omerdlw/ui-sdk</title>
      <h1>Components</h1>
      <p className="lead" role="status">
        {shown.length === 1 ? "1 component" : `${shown.length} components`}
      </p>
      <div className="flex flex-wrap gap-3">
        <Input
          aria-label="Filter components"
          className="min-w-56 flex-1"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Filter components"
          type="search"
          value={query}
        />
        <Select
          aria-label="Category"
          items={KINDS}
          onChange={setKind}
          value={kind}
        />
      </div>
      <ul className="grid-tiles mt-6">
        {shown.map((page) => (
          <Card key={page.slug} page={page} />
        ))}
      </ul>
      {shown.length === 0 && (
        <p className="py-20 text-center text-ui-foreground-muted">
          Nothing matches. Try another word or category.
        </p>
      )}
    </>
  );
}
