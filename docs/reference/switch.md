# Switch

Turns one thing on or off, at once.

```tsx
<Switch aria-label="Alerts" checked={alerts} onChange={setAlerts} />
```

| Prop             | Values                                   | Default |
| ---------------- | ---------------------------------------- | ------- |
| `checked`        | On or off, when the app holds it         |         |
| `defaultChecked` | Where it starts, when the app does not   | `false` |
| `onChange`       | Called with the new state                |         |
| `name`, `value`  | Sends `value` with a form while it is on | `on`    |
| `size`           | `xs` `sm` `md` `lg`                      | `md`    |
| `look`           | Classes per part                         |         |
| `motion`         | Moments per part, or `false`             |         |

Everything else goes to the button. It needs a [Field](field.md) or an `aria-label`. Its theme is called `toggle`, since the language keeps `switch` for itself: `defineTheme(toggle, …)`.

## Parts

| Part    | Holds                               | Moves by default |
| ------- | ----------------------------------- | ---------------- |
| `root`  | The track                           |                  |
| `stop`  | A place the thumb rests, one a side |                  |
| `thumb` | What moves                          | `move`, `press`  |

States, on every part: `checked` and `dragging`. While dragging, `checked` follows the thumb; `onChange` waits for the release.

## Behaviour

- A click, Space or Enter turns it. So does dragging the thumb across; brought back, nothing changes. A short flick is enough, and a click whose pointer slips stays a click.
- The stops decide where the thumb goes, so another width in a theme needs nothing more.
