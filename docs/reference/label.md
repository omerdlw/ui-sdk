# Label

Names a control. Inside a [Field](field.md) it is already there.

```tsx
<Label htmlFor="email" required>
  Email
</Label>
<Input id="email" />
```

| Prop       | Values                                         | Default |
| ---------- | ---------------------------------------------- | ------- |
| `required` | Shows the mark, for the eye only               | `false` |
| `invalid`  | A state for themes; the default look is silent | `false` |
| `disabled` | Fades it                                       | `false` |
| `size`     | `xs` `sm` `md` `lg`                            | `md`    |
| `look`     | Classes per part                               |         |
| `motion`   | Moments per part, or `false`                   |         |

Everything else goes to the `<label>`.

## Parts

| Part   | Holds               | Moves by default |
| ------ | ------------------- | ---------------- |
| `root` | The label           |                  |
| `mark` | `draw.mark`, an `*` | `enter`, `exit`  |

States, on every part: `required`, `invalid`, `disabled`.

## Behaviour

- A click turns a checkbox or a switch and focuses anything else. A Select is focused, not opened, as a native one is.
- For what `htmlFor` cannot reach, a RadioGroup or a Listbox, give the label an `id` and the control `aria-labelledby`.
