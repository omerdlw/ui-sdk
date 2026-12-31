# Liquid glass

Turn every component to glass that bends what is behind it, and swells under a finger.

The default look stays as it is. Glass is a second look, laid over it and under your own theme, and nothing about it loads until you import it.

## Turn it on

It draws with `@omerdlw/glass`, which you install next to the SDK.

```bash
npm install @omerdlw/glass
```

```css
@import "tailwindcss";
@import "@omerdlw/ui-sdk/styles.css";
@import "@omerdlw/ui-sdk/liquid.css";
```

Hand it to the provider. `false` turns it off, for the whole product or for one section, so a setting of your own can decide.

```tsx
import { UIProvider } from "@omerdlw/ui-sdk";
import { liquid } from "@omerdlw/ui-sdk/liquid";

<UIProvider liquid={glass && liquid}>
  <App />
  <UIProvider liquid={false}>
    <Report />
  </UIProvider>
</UIProvider>;
```

<!-- example: liquid -->

Glass needs something behind it. On a plain page it is a tint with a lit edge.

## What turns to glass

- **What floats** bends the page: menus, popovers, tooltips, dialogs, drawers, toasts, and the arrows and dots of a carousel.
- **Controls on the page** bend it too: buttons, inputs, lists to choose from, pagination, an accordion.
- **Thumbs** turn to a clear drop while they move. The thumb of a [Switch](../reference/switch.md), [Slider](../reference/slider.md), [Segmented](../reference/segmented.md), [Pagination](../reference/pagination.md) or pill [Tabs](../reference/tabs.md) grows past its track, and the labels it passes take the accent.
- **Each thumb bends in its own way.** A Slider's is flat, and folds what enters at its edge. The others show the track smaller inside them, as a drop of water does.
- **Content** stays as it is: pictures, avatars, text.
- **A control inside glass** has the edge alone. A browser shows it only the panel it stands on, so there is nothing to bend.

Nothing is blurred.

## What changes shape

Glass is best seen through something long and round, so two things differ from the default look.

- A Switch and its thumb are longer. A Slider has a longer thumb, and is longer itself unless its width is `full`. Neither is taller.
- Controls are capsules and panels have wide corners. The radii are half the height of each control size; set `--ui-glass-radius-md` and the others for corners of your own.

## How many lenses

A lens costs time in every frame, so a page has sixteen at most. What floats goes first, then the controls near the screen. The others keep their tint and their edge. Lower the number for slower machines.

```css
:root {
  --ui-glass-lenses: 8;
}
```

## Tokens

Set them on `:root`, and on `.ui-dark` for dark.

| Token                    | Role                                               |
| ------------------------ | -------------------------------------------------- |
| `--ui-glass-tint`        | The colour of glass, with `-hover`                 |
| `--ui-glass-primary`     | How much of the main action is its own colour      |
| `--ui-glass-track`       | Segmented, Tabs and Pagination, under their labels |
| `--ui-glass-groove`      | The rail of a Switch, Slider or Progress           |
| `--ui-glass-knob`        | The thumb of a Switch or Slider at rest            |
| `--ui-glass-knob-chosen` | The thumb of a Switch that is on                   |
| `--ui-glass-rest`        | The chosen part of Segmented and Tabs at rest      |
| `--ui-glass-accent`      | The chosen label, and what a drop passes           |
| `--ui-glass-radius-*`    | Corners, for `xs`, `sm`, `md` and `lg`             |
| `--ui-glass-light`       | The light on its edge, with `-primary` for chosen  |
| `--ui-glass-rim`         | How strong that light is                           |
| `--ui-glass-sheen`       | The light on its face, with `-primary` for chosen  |
| `--ui-glass-shadow`      | What it casts, with `-floating` for what floats    |
| `--ui-glass-glow`        | The light under a finger                           |
| `--ui-glass-muted`       | Text that steps back, on glass                     |
| `--ui-glass-danger`      | Errors, on glass                                   |
| `--ui-glass-tone`        | A filter over what lies behind                     |
| `--ui-glass-lenses`      | How many lenses a page has                         |

Text keeps a contrast of 4.5 over black and over white. The tone does most of that, by drawing what lies behind towards light or dark; a thinner tint or a weaker tone costs it. In light, the tone also keeps white at white: glass over a white page is white, not grey. A light needs something darker around it to be seen, so the page of the default look is a step under white, and glass stands out best on such a page.

## Motion

Glass changes colour under a pointer and swells under a press by itself, in place of the press of the default look. A `press` or `hover` of your own turns that off for its part, and `motion={false}` and reduced motion do too. `tempo` and `springs` do not reach it.

## Browsers

Chrome, Edge and other Chromium browsers draw lenses. Safari and Firefox show the same tint, tone and edge, and bend nothing; their thumbs stay solid. Where a reader asks for less transparency or more contrast, the surfaces are solid.
