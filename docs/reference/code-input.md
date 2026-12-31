# CodeInput

A short code, one box for each character.

```tsx
<Field label="Verification code">
  <CodeInput groups={[3, 3]} onComplete={verify} />
</Field>
```

| Prop           | Values                                                       | Default |
| -------------- | ------------------------------------------------------------ | ------- |
| `length`       | How many characters the code has                             | `6`     |
| `groups`       | Where dashes stand, `[3, 3]`; it is then as long as these    |         |
| `letters`      | Takes letters too, and not only digits                       | `false` |
| `value`        | The code so far                                              |         |
| `defaultValue` | The first code, when the app does not hold it                | `""`    |
| `onChange`     | Called with the code at every change                         |         |
| `onComplete`   | Called when the last character is there, with the whole code |         |
| `invalid`      | Marks it, for the eye and the reader                         | `false` |
| `size`         | `xs` `sm` `md` `lg`                                          | `md`    |
| `look`         | Classes per part                                             |         |
| `motion`       | Moments per part, or `false`                                 |         |

Everything else, `name` and `ref` included, goes to the `<input>`. `className` goes to the root. It needs a [Field](field.md) or an `aria-label`.

## Parts

| Part        | Holds                                   | Moves by default |
| ----------- | --------------------------------------- | ---------------- |
| `root`      | Everything                              |                  |
| `slot`      | The box of one character                |                  |
| `character` | What is written in it                   | `enter`          |
| `caret`     | The line that blinks where writing goes |                  |
| `gap`       | `draw.gap`, between two groups          |                  |
| `control`   | The input, over all of them             |                  |

States: `invalid` and `disabled` on every part; `active` on a slot and on what it holds.

## Behaviour

- It is one input, so a phone offers the code from a message and a screen reader reads one field.
- A pasted code loses its spaces and dashes.
- A click or an arrow key stands on a character, and writing replaces it. Backspace goes backwards from there.
- `onComplete` does not run again for the same code.
- A code reads from left to right in every language.
