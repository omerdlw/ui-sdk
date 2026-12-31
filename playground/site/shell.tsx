import { Link, usePathname } from "@omerdlw/core/router";
import { LayoutGroup, m } from "@omerdlw/motion/react";
import { Button, Switch } from "@omerdlw/ui-sdk";
import { type ReactNode, useState } from "react";

import { FIRST_STEPS, GROUPED } from "./catalog";
import { useGlass } from "./liquid";
import { LOOKS } from "./looks";
import { VERSION } from "./project";
import { useScheme } from "./scheme";
import { Search } from "./search";

const SECTIONS = [
  {
    links: [
      ...FIRST_STEPS.map(({ doc, href }) => ({ href, label: doc.title })),
      { href: "/components", label: "All components" },
    ],
    title: "Getting started",
  },
  ...GROUPED.map(({ pages, title }) => ({
    links: pages.map(({ doc, href }) => ({ href, label: doc.title })),
    title,
  })),
];

function Navigation() {
  const pathname = usePathname();
  const current = pathname === "/" ? "/introduction" : pathname;
  return (
    <LayoutGroup>
      <nav aria-label="Documentation" className="nav">
        {SECTIONS.map(({ links, title }) => (
          <div key={title}>
            <h2>{title}</h2>
            {links.map(({ href, label }) => (
              <Link
                aria-current={current === href ? "page" : undefined}
                href={href}
                key={href}
              >
                {current === href && (
                  <m.i
                    className="pill"
                    layout="pill"
                    timing={{ duration: 0.45, bounce: 0.18 }}
                  />
                )}
                <span>{label}</span>
              </Link>
            ))}
          </div>
        ))}
      </nav>
    </LayoutGroup>
  );
}

const Brand = ({ children }: { children: ReactNode }) => (
  <Link className="brand" href="/">
    {children}
  </Link>
);

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  /* Open on the page it was opened on, so going elsewhere closes it. */
  const [openOn, setOpenOn] = useState<string | null>(null);
  const menu = openOn === pathname;
  const [dark, toggle] = useScheme();
  const [glass, setGlass] = useGlass();
  return (
    /* The guide makes way for every SidePanel, its own examples among them. */
    <div
      className={`shell content-start pt-(--ui-panel-top,0px) pr-(--ui-panel-right,0px) pb-(--ui-panel-bottom,0px) pl-(--ui-panel-left,0px) ${glass ? "site-glass ui-glass-round" : ""}`}
    >
      <a className="skip" href="#content">
        Skip to content
      </a>
      <aside className={menu ? "side open" : "side"} id="side">
        <Brand>
          <span aria-hidden className="mark">
            <i />
            <i />
            <i />
          </span>
          ui<small>{VERSION.replace(/^v/, "")}</small>
        </Brand>
        <Search />
        <label className="switch">
          Liquid glass
          <Switch
            aria-label="Liquid glass"
            checked={glass}
            onChange={setGlass}
            size="sm"
          />
        </label>
        <label className="switch">
          Light
          <Switch
            aria-label="Light theme"
            checked={!dark}
            onChange={toggle}
            size="sm"
          />
        </label>
        <Navigation />
      </aside>
      <header className="bar">
        <Brand>ui</Brand>
        <Button
          aria-controls="side"
          aria-expanded={menu}
          intent="ghost"
          look={glass ? undefined : LOOKS.button}
          onClick={() => setOpenOn(menu ? null : pathname)}
          size="sm"
        >
          Menu
        </Button>
      </header>
      <main id="content" tabIndex={-1}>
        <div className="view">{children}</div>
      </main>
    </div>
  );
}
