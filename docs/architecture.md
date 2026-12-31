# Architecture

## Why it exists

Products share components but not an identity. A shared library usually forces a choice: headless parts that every product styles again, or finished parts that all look alike. This SDK ships finished components whose look and motion are open, over behaviour that is not.

## Layers

```
server       what runs beside the app  images
liquid       a second look, in glass   engine  looks
components   what products use        accordion  avatar  button  carousel  checkbox  code-input
                                      dialog  drawer  field  image  input  label  listbox  menu
                                      number-input  pagination  popover  progress  radio-group
                                      rating  segmented  select  side-panel  slider  switch  tabs
                                      textarea  toaster  tooltip
system       how a component is made  tokens  motion  theme  part  option  icon  modal
                                      slide  glide  level  source
core         how it behaves           drag  field  filter  focus  hint  hover  image  measure
                                      number  optimize  overlay  pages  popup  presence  press
                                      props  rail  range  repeat  roving  scroll  scroll-lock  scrub
                                      search  selection  text  typeahead  value
```

A layer imports only itself and the layers below. A folder inside a layer is a unit, entered through its `index.ts`. `npm run check:structure` holds both rules, forbids cycles, and asks for a test per unit.

## A component is four things

| Part          | Owner   | Open to a product                                  |
| ------------- | ------- | -------------------------------------------------- |
| **Behaviour** | SDK     | No. Keys, focus and screen readers work one way.   |
| **Parts**     | SDK     | Their names are the API; `draw` replaces contents. |
| **Look**      | Default | Yes, per part                                      |
| **Motion**    | Default | Yes, per part                                      |

If a product needs something that _behaves_ differently, it is another component, built from the same `core` and `system`.

A component is built whole and takes `items`, rather than being assembled from pieces. The one exception is `Field`: it names, explains and closes whatever control stands in it, through `useField` in `core`.

## Look

Each part has a recipe. The SDK's recipe, each theme and the classes of one use are separate layers: every class of a later layer beats the earlier ones, variants included. `{ reset: true }` drops what came before.

[Liquid glass](guides/liquid-glass.md) is a layer between the SDK's recipe and the themes. Its themes are made with `defineTheme` like any other. The rest of the SDK never imports it: a provider is handed it, so that a product without glass does not ship the engine.

## Motion

A part's motion names **moments**, each a pose and its timing:

```ts
chevron: {
  open: { rotate: 180, spring: "snappy" },
  press: { scale: 0.9, delay: 0.05 },
}
```

- `enter` is the pose a part arrives from, `exit` the one it leaves to; `hover` and `press` hold while they last. `move` paces a part on its way to another place, and its pose, if it has one, holds until it arrives. The other names are the component's own states.
- A pose sets `x`, `y`, `scale`, `rotate`, `blur`, `opacity`. When several moments hold, the later wins per channel: states, then move, hover and press.
- Timing is a named spring, a spring of your own, or a `tween`. The moment that begins or ends sets the pace.
- A theme or a use adds to a moment, removes it with `false`, or clears a part with `false`.
- `UIProvider` sets the pace of a whole product: `springs` redefines the names, `tempo` stretches everything.

**Reduced motion outranks every customisation.** Fades stay, gestures stop moving, states take their pose at once. `motion={false}` does the same without the fades.

Colours change through CSS transitions in the look, not through moments.

A number that travels, such as how full a bar is or how far a drawer is away, is a **level**: `useLevel` writes it to a custom property at every frame and the look draws with it. Its pace is the `move` of the part it fills. A hand can lead it, and it goes on at the speed it was let go.

## Names

This is a general SDK, so no name comes from a product.

- Tokens start with `ui-` and say a role (`ui-primary`, `ui-border`), never a place in some app.
- Light is the default and `.ui-dark` the dark scope. `light-dark()` is not used: production builds rewrite it in a way that breaks tokens set on `:root`.
- The focus ring is for the keyboard only and has a neutral colour. Style it with `data-focused`, not `focus-visible:`: browsers also apply that one to some clicks.
- Height, radius and text share one scale: `xs`, `sm`, `md`, `lg`.
- A product keeps its own vocabulary in its theme.

## Not built yet

- **Motion across a group** (a staggered list) arrives with the first component that needs it.
- **An app's own token names** are unknown to the class merger, so `rounded-brand` does not replace `rounded-ui-md`. Standard Tailwind classes and arbitrary values do.
