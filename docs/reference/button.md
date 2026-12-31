# Button

Runs an action, or goes somewhere when it has an `href`.

| Prop      | Values                                | Default   |
| --------- | ------------------------------------- | --------- |
| `intent`  | `neutral` `primary` `danger` `ghost`  | `neutral` |
| `size`    | `xs` `sm` `md` `lg`                   | `md`      |
| `shape`   | `rounded` `pill`                      | `rounded` |
| `icon`    | `true` for a square button            | `false`   |
| `width`   | `auto` `full`                         | `auto`    |
| `loading` | Shows the spinner, blocks every press | `false`   |
| `look`    | Classes per part                      |           |
| `motion`  | Moments per part, or `false`          |           |

Everything else goes to the `<button>` or the link. An icon button needs an `aria-label`. A link is drawn by the router given to Core's `RouterProvider`.

## Parts

| Part      | Holds             | Moves by default |
| --------- | ----------------- | ---------------- |
| `root`    | The button itself | `press`          |
| `label`   | The children      | `loading`        |
| `spinner` | `draw.spinner`    | `enter`, `exit`  |

State: `loading`. For styling, the root carries `data-focused`, `data-hovered`, `data-pressed` and `data-loading`.

## Behaviour

- Hover is for pointers that can hover; touch leaves none behind.
- A press that began inside the button counts at its edge, even though the button shrinks. Released outside, it does not.
- A click focuses it in every browser, Safari included, without a ring; the ring is for the keyboard. Prevent `mousedown` to keep focus where it is.
- While loading it keeps its width, name and focus, and tells screen readers it is busy.
