# Drawer

A [Dialog](dialog.md) that comes from an edge of the screen and can be pulled back to it.

For a panel the page goes on beside, use a [SidePanel](side-panel.md).

```tsx
<Drawer onClose={close} open={open} side="bottom" title="Filters">
  …
</Drawer>
```

It takes every prop of a [Dialog](dialog.md), such as `description`, `footer`, `focus` and `closeLabel`, and:

| Prop   | Values                                                       | Default |
| ------ | ------------------------------------------------------------ | ------- |
| `side` | `left` `right` `top` `bottom`                                | `right` |
| `size` | `sm` `md` `lg`: width at the sides, greatest width elsewhere | `md`    |

## A blank surface

With no `title`, `description` or `footer`, the drawer holds its `children` and nothing else: no header, no close button, no padding. It scrolls when there is too much. It needs an `aria-label`.

One at the `top` or `bottom` keeps the grip it is pulled by.

## Parts

Those of a Dialog, and:

| Part   | Holds                                 | Moves by default |
| ------ | ------------------------------------- | ---------------- |
| `grip` | Where a `top` or `bottom` one is held |                  |
| `bar`  | The mark in the grip                  | `dragging`       |

State, on every part: `dragging`. The look draws with `--ui-drawer-away`: 0 when it is in, 1 when it is out of sight. The `spring` of the panel's `enter` and `exit` paces it.

## Behaviour

- It leaves the way it came. The backdrop has no motion of its own: it dims and clears with the panel, whoever moves it.
- It is pulled by its grip or its header. One at the side also follows a finger from anywhere in it.
- Let go past two fifths of its size, or thrown, it asks to close; otherwise it returns.
- With `dismissible={false}` it cannot be pulled.
