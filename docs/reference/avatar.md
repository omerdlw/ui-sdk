# Avatar

Who someone is, by picture or by initials.

```tsx
<Avatar name="Sofia Marino" src={url} />
```

| Prop        | Values                                         | Default      |
| ----------- | ---------------------------------------------- | ------------ |
| `name`      | Read aloud, and the source of the initials     |              |
| `src`       | The picture; empty or `null` for none          |              |
| `size`      | `xs` `sm` `md` `lg`, as tall as other controls | `md`         |
| `shape`     | `pill` `rounded`                               | `pill`       |
| `framework` | As for [Image](image.md)                       |              |
| `fallback`  | Drawn in place of the initials                 | The initials |
| `look`      | Classes per part                               |              |
| `motion`    | Moments per part, or `false`                   |              |

Everything else goes to the root. For another size give it a class, `className="size-20"`: the initials grow along.

It is announced as one image with the `name`. Beside a name that is already written out, pass `aria-hidden`. Without a `name` it is hidden from screen readers and draws a figure, which a theme replaces with `draw: { fallback }`.

## Parts

| Part       | Holds                  | Moves by default |
| ---------- | ---------------------- | ---------------- |
| `root`     | The frame, which clips |                  |
| `fallback` | The initials           | `enter`, `exit`  |
| `picture`  | The `<img>`            | `loading`        |

States: `loading` and `failed`, on every part.

## Behaviour

- The initials show until the picture has loaded, and come back if it fails.
- They are the first letters of the first and last word. CSS makes them capitals, so they follow the `lang` of the page.
