# Popover

Opens beside a button and holds anything: a few fields, a list, a preview.

```tsx
<Popover content={<Filters />}>
  <Button>Filter</Button>
</Popover>
```

| Prop            | Values                                                 | Default      |
| --------------- | ------------------------------------------------------ | ------------ |
| `content`       | Anything, or a function given what closes it           |              |
| `open`          | Whether it is open, when the app holds it              |              |
| `defaultOpen`   | Whether it starts open                                 | `false`      |
| `onOpenChange`  | Called when it wants to open or close                  |              |
| `focus`         | A ref to what gets focus first                         | The popover  |
| `side`          | `bottom` `top` `left` `right`, turned when out of room | `bottom`     |
| `align`         | `start` `center` `end`                                 | `start`      |
| `size`          | `sm` `md` `lg`, its width                              | `md`         |
| `aria-label`    | Its name                                               | The button's |
| `look` `motion` | Classes for `root`, and its `enter` and `exit`         |              |

The child is one element that takes a `ref` and passes its props on, as every component here does. A component such as Button takes the popover's `size` too, unless it has its own. It has one part, `root`. `data-side` says where it opened.

## Behaviour

- Escape, a press outside, or focus that moves on closes it. Focus goes back to the button.
- The page behind stays free. For something that must be answered first, use [Dialog](dialog.md); for a list of actions, [Menu](menu.md); for a few words, [Tooltip](tooltip.md).
- What it holds leaves the page as it closes. Keep what was written in the app.
