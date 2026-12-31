# Checkbox

Says yes or no to one thing, usually sent later with a form. For something that takes effect at once, use a [Switch](switch.md).

```tsx
<Checkbox checked={terms} onChange={setTerms}>
  Accept terms and conditions
</Checkbox>
```

| Prop             | Values                                          | Default |
| ---------------- | ----------------------------------------------- | ------- |
| `children`       | Its words                                       |         |
| `checked`        | On or off, when the app holds it                |         |
| `defaultChecked` | Where it starts, when the app does not          | `false` |
| `mixed`          | Some of what it stands for; wins over `checked` | `false` |
| `onChange`       | Called with the new state                       |         |
| `invalid`        | Marks it, for the eye and the reader            | `false` |
| `size`           | `xs` `sm` `md` `lg`                             | `md`    |
| `look`           | Classes per part                                |         |
| `motion`         | Moments per part, or `false`                    |         |

Everything else, `ref` and `required` included, goes to the `<input>`. `className` goes to the root. Without words it needs a [Field](field.md) or an `aria-label`.

## Parts

| Part    | Holds                                  | Moves by default |
| ------- | -------------------------------------- | ---------------- |
| `root`  | The box and the words                  |                  |
| `box`   | The box                                | `press`          |
| `mark`  | `draw.check`, or `draw.dash` for mixed | `enter`, `exit`  |
| `label` | The words                              |                  |

States, on every part: `checked`, `mixed`, `invalid`, `disabled`.

## Behaviour

- The words press the box too. Space turns it; Enter sends the form, as in any form.
- It is a real checkbox underneath, so forms, `required` and autofill work as they are.
