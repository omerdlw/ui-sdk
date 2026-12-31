import { Button } from "@omerdlw/ui-sdk";
import { useEffect, useState } from "react";

import { useGlass } from "../liquid";
import { LOOKS } from "../looks";

const TOKENS =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("[^"\n]*"|`[^`]*`)|(<\/?[A-Za-z][\w.]*|(?<=[\w"}/\s])\/?>)|\b(import|from|export|default|function|return|const|as|type|true|false|null|await)\b/g;

const KINDS = ["k", "s", "n", "k"] as const;

function highlight(code: string) {
  const parts = [];
  let from = 0;
  for (const match of code.matchAll(TOKENS)) {
    parts.push(code.slice(from, match.index));
    from = match.index + match[0].length;
    const kind = match.slice(1).findIndex((group) => group !== undefined);
    parts.push(
      <span className={KINDS[kind]} key={match.index}>
        {match[0]}
      </span>,
    );
  }
  parts.push(code.slice(from));
  return parts;
}

export function Copy({ code }: { code: string }) {
  const [glass] = useGlass();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1400);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <Button
      look={glass ? undefined : LOOKS.button}
      onClick={() => {
        navigator.clipboard.writeText(code).then(
          () => setCopied(true),
          () => setCopied(false),
        );
      }}
      size="xs"
    >
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}

const NAMES: Record<string, string> = { bash: "Terminal", css: "CSS" };

export function Code({
  bare = false,
  code,
  lang = "tsx",
}: {
  /** Without a frame, for a place that already has one. */
  bare?: boolean;
  code: string;
  lang?: string;
}) {
  const source = (
    <pre aria-label="Code" role="region" tabIndex={0}>
      <code>{lang === "bash" ? code : highlight(code)}</code>
    </pre>
  );
  if (bare)
    return (
      <div className="flex items-start justify-between gap-2 pr-2.5">
        <div className="min-w-0 flex-1">{source}</div>
        <div className="pt-2.5">
          <Copy code={code} />
        </div>
      </div>
    );
  return (
    <div className="code">
      <header>
        <span className="only">{NAMES[lang] ?? "React"}</span>
        <Copy code={code} />
      </header>
      {source}
    </div>
  );
}
