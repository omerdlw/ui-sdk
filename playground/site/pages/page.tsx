import { Link } from "@omerdlw/core/router";
import type { ReactNode } from "react";

import { type Page, PAGES } from "../catalog";
import { plain } from "../docs/markdown";
import { Words } from "../docs/prose";

export function Neighbours({ page }: { page: Page }) {
  const at = PAGES.indexOf(page);
  const previous = PAGES[at - 1];
  const next = PAGES[at + 1];
  return (
    <nav aria-label="Previous and next" className="pager">
      {previous && (
        <Link className="previous" href={previous.href}>
          <i aria-hidden>←</i>
          <span>
            <small>Previous</small>
            {previous.doc.title}
          </span>
        </Link>
      )}
      {next && (
        <Link className="next" href={next.href}>
          <i aria-hidden>→</i>
          <span>
            <small>Next</small>
            {next.doc.title}
          </span>
        </Link>
      )}
    </nav>
  );
}

export function PageFrame({
  children,
  page,
}: {
  children: ReactNode;
  page: Page;
}) {
  const { doc } = page;
  return (
    <article className="min-w-0">
      <title>{`${doc.title} · @omerdlw/ui-sdk`}</title>
      <meta content={plain(doc.summary)} name="description" />
      <h1>{doc.title}</h1>
      <p className="lead">
        <Words text={doc.summary} />
      </p>
      {children}
      <Neighbours page={page} />
    </article>
  );
}
