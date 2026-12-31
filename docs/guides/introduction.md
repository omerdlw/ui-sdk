# Introduction

A UI SDK for React 19: finished components whose look and motion stay open to each product.

Products share components but not an identity. A shared library usually forces a choice between headless parts that every product styles again, and finished parts that all look alike. This SDK ships finished components over behaviour that is the same everywhere.

<!-- example: overview -->

## What you get

- **Behaviour that is settled.** Keys, focus, touch and screen readers work one way in every product.
- **A default look and motion.** Every component is ready to use as it is, in light and dark.
- **Everything visible is open.** Change the classes, the motion or the icons of any part, for a whole product or for one use.

## How a component is made

| Part          | Owner   | Open to a product                                               |
| ------------- | ------- | --------------------------------------------------------------- |
| **Behaviour** | SDK     | No                                                              |
| **Parts**     | SDK     | Their names are the API; `draw` replaces what some of them hold |
| **Look**      | Default | Yes, per part, with `look`                                      |
| **Motion**    | Default | Yes, per part, with `motion`                                    |

Every component page lists its parts by name. Those names are what you use in a theme.

## Shared conventions

- `size` is `xs`, `sm`, `md` or `lg`. Controls of the same size have the same height, so they line up in a row.
- A value is either held by your application with `value` and `onChange`, or by the component with `defaultValue`.
- `onChange` receives the new value, not an event. The exception is [Input](../reference/input.md), which passes on the native event.
- `className` goes to the root of a component, or to the part its page names. `look` reaches every part.
- Props a component does not know go to its element, `ref` included.

## Where to start

Begin with [Installation](installation.md), then make it yours with [Theming](theming.md) and [Motion](motion.md).
