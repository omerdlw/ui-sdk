import { Button } from "@omerdlw/ui-sdk";
import { type ComponentType, useId, useState } from "react";

import { Code } from "../docs/code";
import { slugOf } from "../docs/markdown";

export interface ExampleEntry {
  readonly title: string;
  readonly about: string;
  /** Its file beside the entry, whose source is shown. */
  readonly file: string;
  readonly Show: ComponentType;
}

/** An example over its own source, opened on request. */
export function Example({ code, Show }: { code: string; Show: ComponentType }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="overflow-hidden rounded-[20px] border border-ui-border">
      <div className="grid min-h-44 items-center justify-items-center bg-site-stage px-5 py-10 text-ui-md text-ui-foreground *:min-w-0 sm:px-10">
        <Show />
      </div>
      <div className="flex justify-end border-t border-ui-border bg-site-surface px-2 py-1.5">
        <Button
          aria-controls={id}
          aria-expanded={open}
          intent="ghost"
          onClick={() => setOpen(!open)}
          size="sm"
        >
          {open ? "Hide code" : "Show code"}
        </Button>
      </div>
      <div
        className="border-t border-ui-border bg-site-surface"
        hidden={!open}
        id={id}
      >
        {open && <Code bare code={code} />}
      </div>
    </div>
  );
}

export function TitledExample({
  about,
  code,
  Show,
  title,
}: ExampleEntry & { code: string }) {
  return (
    <section aria-labelledby={slugOf(title)} className="min-w-0">
      <h3 className="font-semibold" id={slugOf(title)}>
        {title}
      </h3>
      <p className="mt-1 mb-4 max-w-[70ch] text-[0.9375rem] leading-6 text-pretty text-ui-foreground-muted">
        {about}
      </p>
      <Example code={code} Show={Show} />
    </section>
  );
}
