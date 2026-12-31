# Slider

Chooses a number, or with `range` two, along a track.

```tsx
<Slider aria-label="Volume" onChange={setVolume} value={volume} />

<Field label="Price">
  <Slider bubble max={500} onCommit={search} range step={10} />
</Field>
```

| Prop                 | Values                                                 | Default             |
| -------------------- | ------------------------------------------------------ | ------------------- |
| `value`              | The number, or `[from, to]` with `range`               |                     |
| `defaultValue`       | Where it starts, when the app does not hold it         | `min`, or both ends |
| `range`              | Two thumbs                                             | `false`             |
| `min` `max` `step`   | Steps are counted from `min`                           | `0` `100` `1`       |
| `onChange`           | Called at every step on the way                        |                     |
| `onCommit`           | Called once, on letting go or at a key; use it to save |                     |
| `format`             | The value in words, for the bubble and the reader      |                     |
| `bubble`             | Shows the value above the thumb while it moves         | `false`             |
| `labels`             | What the two thumbs of a range are called              | `Minimum` `Maximum` |
| `name`               | Sends it with a form; a range sends two                |                     |
| `invalid` `disabled` |                                                        | `false`             |
| `size`               | `xs` `sm` `md` `lg`                                    | `md`                |
| `width`              | `auto` `full`                                          | `auto`              |
| `look` `motion`      | Classes and moments per part                           |                     |

Everything else goes to the root. It needs a [Field](field.md) or an `aria-label`.

## Parts

| Part     | Holds                   | Moves by default |
| -------- | ----------------------- | ---------------- |
| `root`   | Everything              |                  |
| `track`  | The whole way           |                  |
| `fill`   | The part chosen         | `move`           |
| `thumb`  | What is held            | `hover`, `press` |
| `bubble` | The value above a thumb | `enter`, `exit`  |

States: `invalid` and `disabled` on every part, `held` on a thumb. The look draws with `--ui-slider-start` and `--ui-slider-end`, from 0 to 1; `--ui-slider-thumb` and `--ui-slider-track` hold the two sizes.

## Behaviour

- The thumb follows the pointer freely and settles on the nearest step when it is let go, without a swing. What was chosen stays, even when the browser cuts the hold short. A press on the track brings the nearest thumb.
- A finger that scrolls the page over it changes nothing.
- The arrows move by a step, Page Up and Page Down by more, Home and End to the ends. It is a real range input underneath, so forms and screen readers on phones work with it.
- Two thumbs may meet and never pass each other.
