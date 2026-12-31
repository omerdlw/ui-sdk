# RadioGroup

Chooses one of a few, all in sight. For many, use a [Select](select.md); for two or three short words, a [Segmented](segmented.md).

```tsx
<Field label="Shipping speed">
  <RadioGroup
    items={[
      { value: "standard", label: "Standard" },
      { value: "express", label: "Express" },
    ]}
    onChange={setSpeed}
    value={speed}
  />
</Field>
```

| Prop           | Values                                            | Default  |
| -------------- | ------------------------------------------------- | -------- |
| `items`        | `value`, `label` and `disabled`                   |          |
| `value`        | The choice, `null` for none                       |          |
| `defaultValue` | The first choice, when the app does not hold it   | `null`   |
| `onChange`     | Called with a new choice, never with the same one |          |
| `name`         | Sends the choice with a form                      |          |
| `required`     | A form is not sent without a choice               | `false`  |
| `invalid`      | Marks it, for the eye and the reader              | `false`  |
| `disabled`     | Closes the whole group                            | `false`  |
| `layout`       | `column` `row`                                    | `column` |
| `size`         | `xs` `sm` `md` `lg`                               | `md`     |
| `look`         | Classes per part                                  |          |
| `motion`       | Moments per part, or `false`                      |          |

Everything else goes to the root. It needs a [Field](field.md) or an `aria-label`. Its theme is called `radioGroup`.

## Parts

| Part     | Holds                  | Moves by default |
| -------- | ---------------------- | ---------------- |
| `root`   | The options            |                  |
| `option` | One ring and its words |                  |
| `ring`   | The ring               | `press`          |
| `dot`    | What marks the choice  | `enter`, `exit`  |
| `label`  | The words              |                  |

States: `invalid` and `disabled` on every part; `selected` on an option, its ring and its words.

## Behaviour

- The group is one Tab stop. The arrows choose, going round at the ends and past what is closed.
- They are real radio buttons underneath, so forms and `required` work as they are.
