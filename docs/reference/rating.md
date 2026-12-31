# Rating

Gives stars, or shows how many were given.

```tsx
<Rating aria-label="Your rating" onChange={setStars} step={0.5} value={stars} />
<Rating readOnly value={4.3} />
```

| Prop                 | Values                                               | Default        |
| -------------------- | ---------------------------------------------------- | -------------- |
| `value`              | The stars, `null` for none                           |                |
| `defaultValue`       | Where it starts, when the app does not hold it       | `null`         |
| `onChange`           | Called with the stars, or `null` once cleared        |                |
| `max`                | How many stars there are                             | `5`            |
| `step`               | `1` or `0.5`                                         | `1`            |
| `readOnly`           | Shows any value, an average included, and takes none | `false`        |
| `format`             | Says a value in words, for the reader                | `4 of 5 stars` |
| `name`               | Sends it with a form, when there is one              |                |
| `invalid` `disabled` |                                                      | `false`        |
| `size`               | `xs` `sm` `md` `lg`                                  | `md`           |
| `look` `motion`      | Classes and moments per part                         |                |

Everything else goes to the root. It needs a [Field](field.md) or an `aria-label`. The colour is the token `ui-rating`.

## Parts

| Part    | Holds              | Moves by default  |
| ------- | ------------------ | ----------------- |
| `root`  | The stars          |                   |
| `star`  | One star           | `active`, `press` |
| `empty` | `draw.star`, unlit |                   |
| `fill`  | `draw.star`, lit   | `move`            |

States: `invalid` and `disabled` on every part; `filled` and `active` on a star and what it holds. `active` is the star under the pointer.

## Behaviour

- The pointer shows what it would give. A press gives it; the same press again clears it.
- A finger can slide across the stars and let go on the right one.
- The arrows change it by a step, and Home clears it.
