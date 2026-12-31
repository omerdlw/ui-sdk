# Ambient light

Let the picture on screen colour the page, the controls and the glass.

`@omerdlw/core/ambient` reads a picture and writes its colours as variables. This stylesheet turns them into the tokens of the SDK, so every component follows without a change of its own.

## Turn it on

Import it last of the SDK's stylesheets.

```css
@import "tailwindcss";
@import "@omerdlw/ui-sdk/styles.css";
@import "@omerdlw/ui-sdk/liquid.css";
@import "@omerdlw/ui-sdk/ambient.css";
```

Leave `liquid.css` out if you do not use [Liquid glass](liquid-glass.md). Put `data-ui-ambient` where the light should fall, usually on `<html>`, and hand the engine a picture.

```tsx
import { useAmbientTheme } from "@omerdlw/core/ambient";

const LIGHT = { analysis: { ground: "dark" } } as const;

function FilmPage({ backdrop }: { backdrop: string }) {
  useAmbientTheme({ image: backdrop, options: LIGHT });
  return <Film />;
}
```

```html
<html class="ui-dark" data-ui-ambient></html>
```

- **The ground follows the scheme.** Ask for `dark` under `ui-dark` and for `light` elsewhere.
- **Keep `options` outside the component.** An object made in the render is new every time, and the picture is then read again without end.
- **Nothing is painted.** Give the page `bg-ui-background text-ui-foreground`, as you would without ambient light.

Until there is a picture, and for a grey one, the page keeps to greys.

## A light for one part

A card can stand in the light of its own picture. Give it the attribute, its own background and text colour, and a `scope`.

```tsx
const card = useRef<HTMLLIElement>(null);
useAmbientTheme({ image: poster, options: LIGHT, scope: card });

<li className="bg-ui-background text-ui-foreground" data-ui-ambient ref={card}>
  <Button intent="primary">Play</Button>
</li>;
```

## Which colour leads

A dark page only hints at the colour of the picture, so words read on it; the colour itself is in the main action.

The main action and what is chosen take the hue of the page. Write `data-ui-ambient="vibrant"` for the strongest colour of the picture instead.

## Without glass

A control is nearly clear by default, and a picture would swallow it. In ambient light it frosts what is behind it instead: buttons, inputs, lists, tracks. With [Liquid glass](liquid-glass.md) on, or inside a panel, nothing is blurred.

Words with no surface of their own, such as a Pagination, an Accordion or the label of a Checkbox, need a plate when they stand on a picture. Give it to what is around them.

```tsx
<div className="ui-ambient-frost rounded-ui-lg p-4">
  <Pagination count={12} />
</div>
```

`--ui-ambient-frost` is the filter. Blur costs time in every frame, so keep such plates few, or set it to `none`.

## Your own colours

Every token can still be set, on the same element or below it, and yours wins. On glass, dark ambient light lets more of the scene through than the default does; `--ui-glass-tone` says how much.

## Changing pictures

Let the colours switch at once. Components fade by themselves, so a transition on the `--ambient-*` variables makes them start over in every frame, and trail behind.
