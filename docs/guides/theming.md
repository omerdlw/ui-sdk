# Theming

Give a product its own identity without touching how anything behaves.

There are three layers, each over the one before: the default of the SDK, the theme of the product, and a single use. [Liquid glass](liquid-glass.md), when it is on, lies between the first two.

## Tokens

Colours, radii, heights and text sizes are CSS variables. Changing them is the quickest way to a different look. Every name starts with `ui-` and says a role, so it never meets one of your own.

```css
:root {
  --color-ui-primary: oklch(0.45 0.16 260);
  --color-ui-primary-hover: oklch(0.52 0.16 260);
  --color-ui-primary-foreground: oklch(0.98 0 0);
  --radius-ui-md: 6px;
}
```

| Token                               | Role                                               |
| ----------------------------------- | -------------------------------------------------- |
| `ui-background`, `ui-foreground`    | The page and its text                              |
| `ui-foreground-muted`               | Text that steps back                               |
| `ui-control`                        | The fill of a control, with `-hover` and `-active` |
| `ui-raised`, `ui-overlay`           | What lies above the page                           |
| `ui-border`, `ui-border-strong`     | Lines                                              |
| `ui-primary`                        | The main action, with `-hover` and `-foreground`   |
| `ui-danger`, `ui-ring`, `ui-rating` | Errors, the focus ring, the stars                  |

## A theme for the product

`defineTheme` changes one component. Pass the themes to `UIProvider`, and everything below follows.

<!-- example: brand -->

Keep the array outside the component that renders the provider, so that it stays the same between renders.

## The provider

A `UIProvider` is only needed for what differs from the default. Providers can stand inside each other: themes and springs add to those above, and the rest is taken from above when left out.

| Prop        | Does                                                                     |
| ----------- | ------------------------------------------------------------------------ |
| `themes`    | Lays themes over the default                                             |
| `springs`   | Redefines the [named springs](motion.md)                                 |
| `tempo`     | Multiplies every duration: 2 is half the speed                           |
| `liquid`    | Turns everything to [glass](liquid-glass.md); `false` turns it off again |
| `framework` | `next` or `vite`: whose server resizes [pictures](../reference/image.md) |

## Variants

A string adds classes to a part. An object changes its recipe, so a class can belong to one variant alone.

```tsx
defineTheme(button, {
  look: {
    root: {
      variants: { intent: { primary: "shadow-md" } },
    },
  },
});
```

Later classes beat earlier ones. `{ reset: true }` drops everything that came before.

## A single use

`look` takes classes per part and wins over the theme. `className` is the short way to the root.

<!-- example: single-use -->

## Icons and contents

`draw` replaces what some parts hold, such as the spinner of a button or the chevron of a select. Each component page names what can be drawn.

```tsx
defineTheme(button, { draw: { spinner: CompanySpinner } });
```
