# NumberInput

A number to write or to step through.

```tsx
<NumberInput
  aria-label="Quantity"
  max={99}
  min={1}
  onChange={setQuantity}
  value={quantity}
/>
```

| Prop           | Values                                                                | Default   |
| -------------- | --------------------------------------------------------------------- | --------- |
| `value`        | The number, `null` when it is empty                                   |           |
| `defaultValue` | The first number, when the app does not hold it                       | `null`    |
| `onChange`     | Called with the new number, never with one out of the limits          |           |
| `min` `max`    | The limits                                                            |           |
| `step`         | What a button or an arrow adds                                        | `1`       |
| `locale`       | The language numbers are written and read in: `tr` for `1.250,5`      | `en`      |
| `format`       | A currency, a unit or the decimals, as `Intl.NumberFormat` takes them |           |
| `name`         | Sends the number with a form, written as `1250.5`                     |           |
| `labels`       | The words `decrease` and `increase`                                   | English   |
| `invalid`      | Marks it, for the eye and the reader                                  | `false`   |
| `size`         | `xs` `sm` `md` `lg`                                                   | `md`      |
| `shape`        | `rounded` `pill`                                                      | `rounded` |
| `width`        | `auto` `full`                                                         | `auto`    |
| `look`         | Classes per part                                                      |           |
| `motion`       | Moments per part, or `false`                                          |           |

Everything else, `ref` included, goes to the `<input>`. `className` goes to the root. It needs a [Field](field.md), a [Label](label.md) or an `aria-label`. For text that only looks like a number, such as a postcode, use an [Input](input.md) with `only="digits"`.

## Parts

| Part       | Holds                     | Moves by default |
| ---------- | ------------------------- | ---------------- |
| `root`     | The box                   |                  |
| `decrease` | The button that takes     |                  |
| `control`  | The input                 |                  |
| `increase` | The button that adds      |                  |
| `icon`     | `draw.minus`, `draw.plus` | `press`          |

States, on every part: `focused`, `invalid`, `disabled`.

## Behaviour

| Key                | Does      |
| ------------------ | --------- |
| Up, Down           | One step  |
| Shift and up/down  | Ten steps |
| Page Up, Page Down | Ten steps |

- A held button goes on, and stops at the limit.
- Nothing is corrected while you write. A number out of the limits is corrected on leaving or on Enter, and the app is not told of it before.
- Steps land on whole steps from `min`; a written number may lie between them. For whole numbers only, give `format={{ maximumFractionDigits: 0 }}`.
- While it is written in, the number has no groups and no unit. Pasted text is read with both: `1.250,50 TL` is a number.
- A lone point or comma is a decimal sign, unless exactly three digits follow and the language groups with it: in Turkish `1.5` is one and a half and `1.250` a thousand and more.
- The mouse wheel never changes it.
- With `min` at 0 or above, a phone brings up its number pad; an iPhone's has no minus.
