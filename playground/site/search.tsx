import { Link, useRouter } from "@omerdlw/core/router";
import { Button, Dialog, Input } from "@omerdlw/ui-sdk";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { search } from "./catalog";
import { useGlass } from "./liquid";
import { LOOKS } from "./looks";

const isWriting = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

const optionId = (at: number) => `search-option-${at}`;

export function Search() {
  const router = useRouter();
  const [glass] = useGlass();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const found = search(query);

  const show = () => {
    setQuery("");
    setActive(0);
    setOpen(true);
  };

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      const slash = event.key === "/" && !isWriting(event.target);
      const chord = event.key === "k" && (event.metaKey || event.ctrlKey);
      if (!slash && !chord) return;
      event.preventDefault();
      show();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    const page = found[active];
    if (step && found.length > 0) {
      event.preventDefault();
      const next = (active + step + found.length) % found.length;
      setActive(next);
      document.getElementById(optionId(next))?.scrollIntoView({
        block: "nearest",
      });
    } else if (event.key === "Enter" && page) {
      event.preventDefault();
      router.push(page.href);
      setOpen(false);
    }
  };

  return (
    <>
      <Button
        aria-label="Search"
        className="search"
        look={{
          label: "w-full justify-between",
          root: glass ? undefined : LOOKS.button.root,
        }}
        onClick={show}
        width="full"
      >
        Search<kbd>⌘K</kbd>
      </Button>
      {createPortal(
        <Dialog
          aria-label="Search"
          focus={input}
          look={LOOKS.dialog}
          onClose={() => setOpen(false)}
          open={open}
        >
          <Input
            aria-activedescendant={found[active] && optionId(active)}
            aria-autocomplete="list"
            aria-controls="search-results"
            aria-expanded
            aria-label="Search the documentation"
            look={glass ? undefined : LOOKS.input}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Search pages"
            ref={input}
            role="combobox"
            value={query}
            width="full"
          />
          <div
            aria-label="Results"
            className="results"
            id="search-results"
            role="listbox"
          >
            {found.map(({ doc, group, href }, at) => (
              <Link
                aria-selected={at === active}
                href={href}
                id={optionId(at)}
                key={href}
                onClick={() => setOpen(false)}
                onPointerMove={() => setActive(at)}
                role="option"
                tabIndex={-1}
              >
                {doc.title}
                <small>{group}</small>
              </Link>
            ))}
          </div>
          <p className="found" role="status">
            {found.length === 0
              ? `No results for “${query}”.`
              : `${found.length} ${found.length === 1 ? "result" : "results"}`}
          </p>
        </Dialog>,
        document.body,
      )}
    </>
  );
}
