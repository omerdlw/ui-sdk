import { usePathname } from "@omerdlw/core/router";
import { Button, UIProvider } from "@omerdlw/ui-sdk";
import { liquid } from "@omerdlw/ui-sdk/liquid";

import { CHANGELOG, COMPONENTS, GUIDES } from "./catalog";
import { useGlass } from "./liquid";
import { Component } from "./pages/component";
import { Guide } from "./pages/guide";
import { Home } from "./pages/home";
import { Overview } from "./pages/overview";
import { Router } from "./router";
import { Shell } from "./shell";

function Missing() {
  return (
    <div className="grid justify-items-center gap-4 py-24 text-center">
      <title>Page not found · @omerdlw/ui-sdk</title>
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-ui-foreground-muted">There is nothing here to read.</p>
      <Button href="/components">Browse all components</Button>
    </div>
  );
}

export function Current() {
  const pathname = usePathname();
  if (pathname === "/" || pathname === "/introduction") return <Home />;
  if (pathname === "/components") return <Overview />;
  const component = COMPONENTS.find(({ href }) => href === pathname);
  if (component) return <Component key={pathname} page={component} />;
  const guide = [...GUIDES, CHANGELOG].find(({ href }) => href === pathname);
  if (guide) return <Guide key={pathname} page={guide} />;
  return <Missing />;
}

export function Site() {
  const [glass] = useGlass();
  return (
    <UIProvider liquid={glass && liquid}>
      <Router>
        <Shell>
          <Current />
        </Shell>
      </Router>
    </UIProvider>
  );
}
