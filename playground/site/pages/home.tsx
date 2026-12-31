import { GROUPED, GUIDES } from "../catalog";
import { Copy } from "../docs/code";
import { plain } from "../docs/markdown";
import { flatten, Prose, Words } from "../docs/prose";
import { Card } from "./overview";
import { Neighbours } from "./page";

const INSTALL = "npm install @omerdlw/ui-sdk @omerdlw/core @omerdlw/motion";

export function Home() {
  const page = GUIDES[0];
  const { intro, sections, summary, title } = page.doc;
  return (
    <article className="min-w-0">
      <title>{`${title} · @omerdlw/ui-sdk`}</title>
      <meta content={plain(summary)} name="description" />
      <h1>{title}</h1>
      <p className="lead">
        <Words text={summary} />
      </p>
      <div className="install">
        <span>
          $ npm install <b>@omerdlw/ui-sdk</b> @omerdlw/core @omerdlw/motion
        </span>
        <Copy code={INSTALL} />
      </div>
      {GROUPED.map(({ pages, title: group }) => (
        <section key={group}>
          <h2 className="group">{group}</h2>
          <ul className="grid-tiles">
            {pages.map((each) => (
              <Card key={each.slug} page={each} />
            ))}
          </ul>
        </section>
      ))}
      <Prose blocks={flatten(intro, sections)} />
      <Neighbours page={page} />
    </article>
  );
}
