# Listbox

A list in the page to choose from: one option, or with `multiple` any number.

```tsx
<Field label="Email me about">
  <Listbox
    items={[
      { value: "comments", label: "Comments" },
      { value: "mentions", label: "Mentions" },
    ]}
    multiple
    onChange={setTopics}
    value={topics}
  />
</Field>
```

| Prop           | Values                                                         | Default |
| -------------- | -------------------------------------------------------------- | ------- |
| `items`        | Options, and groups `{ label, items }` of them                 |         |
| `multiple`     | Lets more than one be chosen                                   | `false` |
| `value`        | The choice, `null` for none; an array with `multiple`          |         |
| `defaultValue` | The first choice, when the app does not hold it                |         |
| `onChange`     | Called with the new choice, or with all of them in their order |         |
| `name`         | Sends every choice with a form                                 |         |
| `required`     | Tells the reader; a list cannot hold a form back as inputs do  | `false` |
| `invalid`      | Marks it, for the eye and the reader                           | `false` |
| `disabled`     | Closes the whole list                                          | `false` |
| `size`         | `xs` `sm` `md` `lg`                                            | `md`    |
| `width`        | `auto` `full`                                                  | `auto`  |
| `look`         | Classes per part                                               |         |
| `motion`       | Moments per part, or `false`                                   |         |

Everything else goes to the root. It needs a [Field](field.md) or an `aria-label`. An option takes `value`, `label`, `description`, `disabled`, and `text` for typing to find it by when its label is not plain text.

## Parts

| Part          | Holds                                 | Moves by default        |
| ------------- | ------------------------------------- | ----------------------- |
| `root`        | The options, and what scrolls         |                         |
| `highlight`   | What follows the pointer and the keys | `enter`, `exit`, `move` |
| `group`       | A heading and its options             |                         |
| `heading`     | The name of a group                   |                         |
| `option`      | One option                            |                         |
| `label`       | The option's content                  |                         |
| `words`       | A label with its description          |                         |
| `description` | The line under the label              |                         |
| `check`       | `draw.check`, on the chosen ones      |                         |

States: `invalid` and `disabled` on every part; `selected` and `active` on an option, its label and its check.

## Behaviour

| With `multiple`    | Does                                       |
| ------------------ | ------------------------------------------ |
| Click              | Chooses that one alone                     |
| Ctrl or ⌘ click    | Adds it, or takes it back                  |
| Shift click        | Takes everything from the last one to here |
| Tap                | Adds it, or takes it back                  |
| Arrows, Home, End  | Move, and leave the choices as they are    |
| Space              | Adds it, or takes it back                  |
| Shift and an arrow | Extends the range                          |
| Ctrl or ⌘ A        | Takes all                                  |

- Choosing one: the arrows and typing choose as they move.
- What is closed keeps its state: a chosen option that is disabled stays chosen.
- It scrolls past 20rem and opens at its first choice.
