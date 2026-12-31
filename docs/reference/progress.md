# Progress

Shows how far something is, as a bar or a ring.

```tsx
<Progress aria-label="Upload" value={sent} />
<Progress aria-label="Loading" shape="ring" value={null} />
```

| Prop            | Values                                             | Default |
| --------------- | -------------------------------------------------- | ------- |
| `value`         | How far; `null` while nobody knows                 |         |
| `max`           | What counts as done                                | `100`   |
| `format`        | The value in words, for the reader: `3 of 8 files` |         |
| `shape`         | `bar` `ring`                                       | `bar`   |
| `size`          | `xs` `sm` `md` `lg`                                | `md`    |
| `look` `motion` | Classes and moments per part                       |         |

Everything else goes to the root. It needs an `aria-label` or `aria-labelledby`.

## Parts

| Part    | Holds         | Moves by default |
| ------- | ------------- | ---------------- |
| `root`  | Both below    |                  |
| `track` | The whole way |                  |
| `fill`  | How far it is | `move`           |

States, on every part: `empty`, `waiting` (no value), `complete`. The look draws with `--ui-progress-level`, from 0 to 1.

## Behaviour

- A new value is travelled to; one that arrives on the way changes the course, not the pace.
- While it waits it keeps moving. With less motion it only pulses.
