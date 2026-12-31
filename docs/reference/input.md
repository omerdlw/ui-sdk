# Input

One line of text.

```tsx
<Input
  aria-label="Email"
  invalid={!valid}
  onChange={(event) => setEmail(event.target.value)}
  type="email"
  value={email}
/>
```

| Prop      | Values                                                            | Default   |
| --------- | ----------------------------------------------------------------- | --------- |
| `type`    | `text` `password` `search` `email`, or any other of the browser's | `text`    |
| `start`   | Before the text: an icon, a unit; `null` for nothing              |           |
| `end`     | After the text: a unit, a button; `null` for nothing              |           |
| `labels`  | The words `show`, `hide`, `clear` and `capsLock`                  | English   |
| `only`    | `decimal` `digits`, or a pattern: refuses any other text          |           |
| `invalid` | Marks it, for the eye and the reader                              | `false`   |
| `size`    | `xs` `sm` `md` `lg`                                               | `md`      |
| `shape`   | `rounded` `pill`                                                  | `rounded` |
| `width`   | `auto` `full`                                                     | `auto`    |
| `look`    | Classes per part                                                  |           |
| `motion`  | Moments per part, or `false`                                      |           |

Everything else, `ref` and the native `onChange` included, goes to the `<input>`, so form libraries work as they are. `className` goes to the box. It needs a [Field](field.md), a [Label](label.md) or an `aria-label`.

## Types

| `type`     | Brings                                                                      |
| ---------- | --------------------------------------------------------------------------- |
| `password` | A button that shows and hides the text, and a warning while Caps Lock is on |
| `search`   | An icon, and a button that clears; so does Escape                           |
| `email`    | An icon                                                                     |

A `start` or `end` of your own takes the place of what the type brings.

## Parts

| Part      | Holds                                  | Moves by default         |
| --------- | -------------------------------------- | ------------------------ |
| `root`    | The box                                |                          |
| `start`   | `start`, or the type's icon            | `focused`                |
| `control` | The input                              |                          |
| `caps`    | `draw.caps`, while Caps Lock is on     | `enter`, `exit`          |
| `end`     | `end`, or the type's button            |                          |
| `action`  | The button that shows, hides or clears | `enter`, `exit`, `press` |

The icons are `draw.mail`, `search`, `show`, `hide`, `clear` and `caps`.

States, on every part: `focused`, `invalid`, `disabled`.

## Behaviour

- `only` refuses a character before it is written. Pasted text is cleaned first: `1.250,50 TL` becomes `1250,50`. A pattern has to match half-written text too, so `/^[A-Z]{0,3}$/` and not `/^[A-Z]{3}$/`. The value stays text: for a number, use [NumberInput](number-input.md).
- A click anywhere in the box writes; a button inside it stays a button.
- A shown password is hidden again as its form is sent, so that the browser does not remember it as plain text.
- Escape clears a search and goes no further; in an empty one it closes the dialog around it as usual.
- On touch screens the text is at least 16px, or iOS would zoom the page.
