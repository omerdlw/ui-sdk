import { guideExample, type Page } from "../catalog";
import { Example } from "../demo/example";
import { flatten, Prose } from "../docs/prose";
import { PageFrame } from "./page";

const example = (name: string) => <Example {...guideExample(name)} />;

export function Guide({ page }: { page: Page }) {
  const { intro, sections } = page.doc;
  return (
    <PageFrame page={page}>
      <Prose blocks={flatten(intro, sections)} example={example} />
    </PageFrame>
  );
}
