import { type ComponentPage, exampleCode } from "../catalog";
import { TitledExample } from "../demo/example";
import { Stage } from "../demo/stage";
import { Code } from "../docs/code";
import { flatten, Heading, Prose } from "../docs/prose";
import { PageFrame } from "./page";

export function Component({ page }: { page: ComponentPage }) {
  const { also = [], bare = false, demo, doc, examples, slug } = page;
  /** The first snippet shows what the preview already does. */
  const props = doc.intro[0]?.kind === "code" ? doc.intro.slice(1) : doc.intro;
  return (
    <PageFrame page={page}>
      <Stage bare={bare} demo={demo} name={slug} />
      <div className="prose">
        <Heading>Import</Heading>
      </div>
      <Code
        code={`import { ${[...also, doc.title].join(", ")} } from "@omerdlw/ui-sdk";`}
      />
      <div className="prose">
        <Heading>Examples</Heading>
      </div>
      <div className="grid gap-12">
        {examples.map((example) => (
          <TitledExample
            {...example}
            code={exampleCode(slug, example.file)}
            key={example.file}
          />
        ))}
      </div>
      <Prose
        blocks={flatten(
          [],
          [{ blocks: props, title: "Props" }, ...doc.sections],
        )}
      />
    </PageFrame>
  );
}
