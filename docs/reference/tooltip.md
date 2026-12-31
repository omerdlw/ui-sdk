# Tooltip

A few words about the element it wraps.

```tsx
<Tooltip content="Save the page">
  <Button aria-label="Save" icon>
    <SaveIcon />
  </Button>
</Tooltip>
```

| Prop      | Values                                                 | Default  |
| --------- | ------------------------------------------------------ | -------- |
| `content` | Words only; empty shows none                           |          |
| `side`    | `top` `bottom` `left` `right`, turned when out of room | `top`    |
| `align`   | `center` `start` `end`                                 | `center` |
| `delay`   | Milliseconds the pointer rests first                   | `500`    |
| `size`    | `sm` `md` `lg`                                         | `md`     |
| `look`    | Classes for `root`                                     |          |
| `motion`  | Moments for `root`, or `false`                         |          |

The child is one element that takes a `ref` and passes its props on, as every component here does. The tooltip describes it and does not name it: an icon button still needs an `aria-label`.

It has one part, `root`, which moves with `enter` and `exit`. `data-side` says where it opened.

## Behaviour

- The pointer waits, the keyboard does not. Just after one closed, the next opens at once. One is open at a time.
- Escape, a press or leaving closes it. The pointer may cross onto it.
- Touch never opens it, and neither does a `disabled` button: browsers send it no events. Say nothing there that is said nowhere else.
