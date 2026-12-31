# @omerdlw/ui-sdk

Finished React components whose look and motion stay open to each product.

[![npm](https://img.shields.io/npm/v/@omerdlw/ui-sdk.svg)](https://www.npmjs.com/package/@omerdlw/ui-sdk)
[![CI](https://github.com/omerdlw/ui-sdk/actions/workflows/ci.yml/badge.svg)](https://github.com/omerdlw/ui-sdk/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[Documentation and playground](https://omerdlw.github.io/ui-sdk) · [Changelog](CHANGELOG.md) · [npm](https://www.npmjs.com/package/@omerdlw/ui-sdk)

[![One panel in a product's own colours, beside the code that makes it so](https://omerdlw.github.io/ui-sdk/og.png)](https://omerdlw.github.io/ui-sdk)

## Features

- **29 components** for React 19 and Tailwind CSS 4, in light and dark.
- **Behaviour is settled.** Keys, focus, touch and screen readers work one way, tested in Chromium, WebKit and Firefox.
- **Everything visible is open.** Change the classes, the motion or the icons of any part, for a whole product or for one use.
- **Liquid glass** is a second look you can switch on. Nothing of it loads until you do.

## Installation

```bash
npm install @omerdlw/ui-sdk @omerdlw/core @omerdlw/motion
```

Requires React 19.2 or newer and Tailwind CSS 4. [`@omerdlw/glass`](https://github.com/omerdlw/glass) is needed only for the liquid glass look.

```css
@import "tailwindcss";
@import "@omerdlw/ui-sdk/styles.css";
```

## Usage

```tsx
import { Button } from "@omerdlw/ui-sdk";

<Button intent="primary" loading={saving} onClick={save}>
  Save
</Button>;
```

The default is light. Put `ui-dark` on `<html>`, or on any section, for dark. The [installation guide](https://omerdlw.github.io/ui-sdk/installation) has the rest.

### Make it yours

Three layers, each over the one before: the SDK's default, the product's theme, one use.

```tsx
import { Button, button, defineTheme, UIProvider } from "@omerdlw/ui-sdk";

const themes = [
  defineTheme(button, {
    look: { root: "rounded-none font-bold uppercase" },
    motion: { root: { press: { y: 3, scale: 1, spring: "snappy" } } },
  }),
];

<UIProvider themes={themes} tempo={1.2}>
  <Button motion={{ root: { hover: { y: -2 } } }}>Lifts on hover</Button>
  <Button motion={false}>Never moves</Button>
</UIProvider>;
```

Colours, radii and sizes are CSS variables. Every one starts with `ui-`, so it never meets one of your own. See [Theming](https://omerdlw.github.io/ui-sdk/theming), [Motion](https://omerdlw.github.io/ui-sdk/motion) and [Liquid glass](https://omerdlw.github.io/ui-sdk/liquid-glass).

## Documentation

| Document                                                  | Covers                                 |
| --------------------------------------------------------- | -------------------------------------- |
| [Installation](docs/guides/installation.md)               | Setup, dark mode                       |
| [Theming](docs/guides/theming.md)                         | Classes, tokens and themes             |
| [Motion](docs/guides/motion.md)                           | Changing how parts move                |
| [Liquid glass](docs/guides/liquid-glass.md)               | The second look                        |
| [Components](https://omerdlw.github.io/ui-sdk/components) | Every component, with live examples    |
| [Architecture](docs/architecture.md)                      | How it is built and the rules it keeps |

## Development

```bash
npm install
npx playwright install chromium-headless-shell webkit firefox
npm run dev
npm run verify
```

[CONTRIBUTING.md](CONTRIBUTING.md) covers the workflow and releases.

## Ecosystem

These projects are developed together and share their tools and release process.

| Project                                                | Role                                                   |
| ------------------------------------------------------ | ------------------------------------------------------ |
| [`@omerdlw/core`](https://github.com/omerdlw/core)     | Microkernel and declarative UI modules for React apps  |
| [`@omerdlw/ui-sdk`](https://github.com/omerdlw/ui-sdk) | React components with an open look and motion          |
| [`@omerdlw/glass`](https://github.com/omerdlw/glass)   | Liquid glass refraction for the DOM                    |
| [`@omerdlw/motion`](https://github.com/omerdlw/motion) | Animation library for the web                          |
| [Guffin](https://github.com/omerdlw/guffin)            | Film and series diary, built on the packages           |
| [EQuakes](https://github.com/omerdlw/equakes)          | Live earthquake map and archive, built on the packages |

## License

[MIT](LICENSE) © Ömer Deliavcı
