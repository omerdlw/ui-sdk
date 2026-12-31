# Field

Names one control, explains it, and says what is wrong with it.

```tsx
<Field
  description="Choose a unique username for your account."
  error={taken && "This username is taken. Try another one."}
  label="Username"
  required
>
  <Input onChange={(event) => setName(event.target.value)} value={name} />
</Field>
```

| Prop          | Values                                              | Default  |
| ------------- | --------------------------------------------------- | -------- |
| `label`       | Its name                                            |          |
| `description` | A line of help                                      |          |
| `error`       | What is wrong; nothing, `false` or `""` when all is |          |
| `required`    | Marks the label and requires the control            | `false`  |
| `disabled`    | Closes the control                                  | `false`  |
| `layout`      | `column`, or `row` with the control at the end      | `column` |
| `size`        | `xs` `sm` `md` `lg`, for its words and its control  | `md`     |
| `look`        | Classes per part                                    |          |
| `motion`      | Moments per part, or `false`                        |          |

Everything else goes to the root. It works with Input, Textarea, NumberInput, CodeInput, Select, Switch, Checkbox, RadioGroup, Segmented and Listbox, and joins them up by itself: `id`, `aria-labelledby`, `aria-describedby`, `aria-invalid`, `aria-required`, `required` and `disabled`. The control takes the field's `size` too. What a control says itself wins. A control of your own joins with `useField` from `@omerdlw/ui-sdk/core`.

## Parts

| Part          | Holds                                    | Moves by default |
| ------------- | ---------------------------------------- | ---------------- |
| `root`        | Everything                               |                  |
| `label`       | A [Label](label.md), whose theme it uses |                  |
| `control`     | The control                              |                  |
| `messages`    | The room for the two below               | Its height       |
| `description` | `description`                            | `invalid`        |
| `error`       | `error`                                  | `enter`, `exit`  |

States, on every part: `invalid` and `disabled`.

## Behaviour

- The error takes the place of the description, so a short one moves nothing on the page. Without a description, the room for it opens smoothly. A screen reader is given both.
- A new error is read out when the reader is next silent.
- One field holds one control. A checkbox with words of its own keeps them as its name, so `<Field error={…}><Checkbox>I accept</Checkbox></Field>` needs no `label`.
