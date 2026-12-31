# Installation

Add the package to a React 19 project that uses Tailwind CSS 4.

It needs React 19.2 or later and Tailwind CSS 4.3 or later. If Tailwind is not set up yet, follow its [installation guide](https://tailwindcss.com/docs/installation) first.

## Install the packages

```bash
npm install @omerdlw/ui-sdk @omerdlw/core @omerdlw/motion
```

`@omerdlw/core` and `@omerdlw/motion` are used by every component. Two more packages are only for those who want them:

| Package          | For                                                |
| ---------------- | -------------------------------------------------- |
| `@omerdlw/glass` | [Liquid glass](liquid-glass.md)                    |
| `sharp`          | [Resizing pictures](../reference/image.md) in Vite |

## Add the styles

Import the stylesheet after Tailwind. It brings the tokens and tells Tailwind which classes to generate.

```css
@import "tailwindcss";
@import "@omerdlw/ui-sdk/styles.css";
```

## Use a component

```tsx
import { Button } from "@omerdlw/ui-sdk";

export function SaveButton() {
  return <Button intent="primary">Save changes</Button>;
}
```

No provider is needed. Add [`UIProvider`](theming.md) once you want a theme of your own.

## Dark mode

Light is the default. Put `ui-dark` on `<html>`, or on any section, for dark.

```tsx
<html className="ui-dark" lang="en">
```

## Links and routers

A [Button](../reference/button.md) or a [Pagination](../reference/pagination.md) with an `href` is a plain link by default. To let your router draw it, pass its link component to `RouterProvider` from `@omerdlw/core/router`.

## Entry points

| Import                        | Holds                                                     |
| ----------------------------- | --------------------------------------------------------- |
| `@omerdlw/ui-sdk`             | Components, `defineTheme`, `UIProvider`                   |
| `@omerdlw/ui-sdk/system`      | What components are built from: `defineComponent`, `Part` |
| `@omerdlw/ui-sdk/core`        | Behaviours alone: `usePress`, `usePresence`               |
| `@omerdlw/ui-sdk/images`      | A server that resizes pictures, for Vite and others       |
| `@omerdlw/ui-sdk/liquid`      | [Liquid glass](liquid-glass.md)                           |
| `@omerdlw/ui-sdk/liquid.css`  | Its tokens and classes                                    |
| `@omerdlw/ui-sdk/ambient.css` | [Colours out of a picture](ambient.md)                    |
| `@omerdlw/ui-sdk/styles.css`  | Tokens, and the classes Tailwind has to generate          |
