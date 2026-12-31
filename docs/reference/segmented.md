# Segmented

Chooses one of a few options that are all in sight.

```tsx
<Segmented
  aria-label="View"
  items={[
    { value: "map", label: "Map" },
    { value: "list", label: "List" },
  ]}
  onChange={setView}
  value={view}
/>
```

| Prop           | Values                                            | Default   |
| -------------- | ------------------------------------------------- | --------- |
| `items`        | `value`, `label`, and `disabled` or `aria-label`  |           |
| `value`        | The choice, `null` for none                       |           |
| `defaultValue` | The first choice, when the app does not hold it   | `null`    |
| `onChange`     | Called with a new choice, never with the same one |           |
| `disabled`     | Closes every segment                              | `false`   |
| `size`         | `xs` `sm` `md` `lg`                               | `md`      |
| `shape`        | `rounded` `pill`                                  | `rounded` |
| `width`        | `auto` `full`                                     | `auto`    |
| `look`         | Classes per part                                  |           |
| `motion`       | Moments per part, or `false`                      |           |

Everything else goes to the group. Give the group an `aria-label`, and an item too when its label has no text. It is a radio group: to switch panels of content, use [Tabs](tabs.md).

## Parts

| Part      | Holds                                                                                   | Moves by default                 |
| --------- | --------------------------------------------------------------------------------------- | -------------------------------- |
| `root`    | The track                                                                               |                                  |
| `thumb`   | What marks the choice                                                                   | `move`, `press`, `enter`, `exit` |
| `lens`    | The thumb's glass, over the labels; only with [liquid glass](../guides/liquid-glass.md) |                                  |
| `segment` | One option, the button                                                                  |                                  |
| `label`   | The option's content                                                                    | `press`                          |

States: `selected`, on the segment under the thumb and its label, and `dragging`, on every part.

## Behaviour

- One Tab stop. Arrows, Home and End move and choose, skip what is disabled, go round, and follow the writing direction.
- The thumb can be picked up. A mouse can press anywhere on the track: the thumb comes to it. It stays under the pointer, marks the segment it would take, and chooses on release. `onChange` waits for that. Thrown from its place, it goes on to the next segment from a quarter of the way.
- A track too long for its place scrolls, keeps the choice in the middle, and scrolls on when the thumb is dragged past its edge.
- The server draws the thumb in place, so nothing jumps when the page wakes up.
