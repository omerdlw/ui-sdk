# Textarea

Text of several lines, as high as what is written in it.

```tsx
<Field label="Message">
  <Textarea
    count
    maxLength={200}
    maxRows={8}
    onChange={(event) => setMessage(event.target.value)}
    value={message}
  />
</Field>
```

| Prop        | Values                                                           | Default |
| ----------- | ---------------------------------------------------------------- | ------- |
| `rows`      | The lines it has while there is little text                      | `3`     |
| `maxRows`   | The lines it grows to; then the text scrolls                     |         |
| `maxLength` | The most characters it takes; more are not written               |         |
| `count`     | Shows how many characters there are, and `maxLength` beside them | `false` |
| `invalid`   | Marks it, for the eye and the reader                             | `false` |
| `size`      | `xs` `sm` `md` `lg`                                              | `md`    |
| `width`     | `auto` `full`                                                    | `auto`  |
| `look`      | Classes per part                                                 |         |
| `motion`    | Moments per part, or `false`                                     |         |

Everything else, `ref` and the native `onChange` included, goes to the `<textarea>`. `className` goes to the root. It needs a [Field](field.md), a [Label](label.md) or an `aria-label`.

## Parts

| Part      | Holds                   | Moves by default |
| --------- | ----------------------- | ---------------- |
| `root`    | The box and the count   |                  |
| `box`     | What the text stands in |                  |
| `control` | The textarea            |                  |
| `count`   | How many characters     |                  |

States, on every part: `focused`, `invalid`, `disabled`, and `full` once `maxLength` is reached.

## Behaviour

- It grows and shrinks with its text, and is measured again when its width changes or when it is first shown.
- With `maxLength` typing stops at the limit and pasted text is cut there. To let people go past it and say so, leave `maxLength` out and give the [Field](field.md) an `error`.
- A screen reader is told the count with the description, when the text gets focus.
- On touch screens the text is at least 16px, or iOS would zoom the page.
