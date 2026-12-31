# SidePanel

A panel along any edge of the window that the page goes on beside.

```tsx
<SidePanel
  description="3 wins · 18 nominations"
  onClose={close}
  open={open}
  title="Awards"
>
  …
</SidePanel>
```

For something to read or keep to hand while the page stays in use. When the page should wait for an answer, use a [Drawer](drawer.md) or a [Dialog](dialog.md).

| Prop            | Values                                                                                                                    | Default |
| --------------- | ------------------------------------------------------------------------------------------------------------------------- | ------- |
| `open`          | Held by the app                                                                                                           |         |
| `onClose`       | Asked for by Escape, the close button, a pull and a newcomer                                                              |         |
| `side`          | `left` `right` `top` `bottom`                                                                                             | `right` |
| `size`          | `sm` `md` `lg`: its width at the sides, its height along the top or bottom. At the sides it is the whole width on a phone | `md`    |
| `title`         | Its name                                                                                                                  |         |
| `description`   | A line under the title                                                                                                    |         |
| `children`      | What scrolls when there is too much                                                                                       |         |
| `footer`        | What stays under it                                                                                                       |         |
| `dismissible`   | `false` takes the ways out away                                                                                           | `true`  |
| `focus`         | A ref to what gets focus first                                                                                            | Itself  |
| `closeLabel`    | Names the close button                                                                                                    | `Close` |
| `look` `motion` | Classes and moments per part                                                                                              |         |

Everything else goes to the `<aside>`, and `className` too. Without a `title` it needs an `aria-label`.

## A blank surface

With no `title`, `description` or `footer`, the panel holds its `children` and nothing else: no header, no close button, no padding. It scrolls when there is too much. What closes it is up to you, besides Escape and a pull.

```tsx
<SidePanel aria-label="Now playing" onClose={close} open={open} side="bottom">
  <Player />
</SidePanel>
```

## Making way

While a panel is open, the document says how much of the window it takes, in `--ui-panel-left`, `--ui-panel-right`, `--ui-panel-top` and `--ui-panel-bottom`. They move with the panel at every frame. A page that should stand beside it, not under it, takes that room:

```css
body {
  padding-top: var(--ui-panel-top, 0px);
  padding-bottom: var(--ui-panel-bottom, 0px);
}

@media (width >= 64rem) {
  body {
    padding-left: var(--ui-panel-left, 0px);
    padding-right: var(--ui-panel-right, 0px);
  }
}
```

A header that sticks to the top sticks under a top panel with `top: var(--ui-panel-top, 0px)`.

A panel that covers the window takes no room. What is sized by the window, such as a `100vw` banner or something fixed, subtracts it itself.

## Parts

| Part          | Holds                                 | Moves by default |
| ------------- | ------------------------------------- | ---------------- |
| `root`        | The `<aside>`                         | `enter`, `exit`  |
| `grip`        | Where a `top` or `bottom` one is held |                  |
| `bar`         | The mark in the grip                  | `dragging`       |
| `header`      | The title and the close button        |                  |
| `title`       | `title`                               |                  |
| `close`       | `draw.close`                          | `press`          |
| `description` | `description`                         |                  |
| `body`        | `children`                            |                  |
| `footer`      | `footer`                              |                  |

State, on every part: `dragging`. The look draws with `--ui-side-panel-away`: 0 when it is in, 1 when it is out of sight. The `spring` of the root's `enter` and `exit` paces it.

## Behaviour

- Nothing dims, and the page keeps its focus and its scrolling.
- There is one at each edge. Opening another asks the one there to close; those at different edges stay together, and one along the top or bottom stands between those at the sides.
- Focus goes to it when it opens and back when it closes. One that is open from the start takes none.
- Escape closes the innermost thing first: an open Select, then the panel. From outside every panel it closes the one opened last.
- A finger pulls one at the side back to its edge from anywhere, and a mouse by the header. One along the top or bottom is pulled by its grip or header.
- It stands where you put it, keeps the theme it stands in and is fixed to the window: keep it out of anything with a `transform`, or move it to the `<body>` with a portal.
