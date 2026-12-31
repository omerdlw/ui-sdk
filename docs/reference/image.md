# Image

A picture that holds its place, arrives softly and never leaves a hole.

```tsx
<Image alt="A lake at dawn" ratio={3 / 2} src={url} />
```

| Prop          | Values                                                                 | Default |
| ------------- | ---------------------------------------------------------------------- | ------- |
| `src`         | An address, or an imported picture. Empty or `null` shows the fallback |         |
| `alt`         | Required; empty when the picture only decorates                        |         |
| `ratio`       | Width over height. Follows `width` and `height`                        |         |
| `fit`         | `cover` `contain`                                                      | `cover` |
| `radius`      | `none` `xs` `sm` `md` `lg`                                             | `md`    |
| `priority`    | In sight as the page opens: loads at once, before others               | `false` |
| `framework`   | `next` `vite`: whose server resizes it                                 | None    |
| `quality`     | 1 to 100, brought to the closest one allowed                           | `75`    |
| `placeholder` | Drawn while it loads, such as a blurred preview                        | A pulse |
| `fallback`    | Drawn when there is no picture                                         | An icon |
| `look`        | Classes per part                                                       |         |
| `motion`      | Moments per part, or `false`                                           |         |

`className` goes to `root`. Everything else, `ref` included, goes to the `<img>`. The root fills the width it is given: size it, not the picture. Without a `ratio` or a height nothing holds the place, and a fallback has none to fill.

## Sized for the screen

With a `framework`, each screen loads the picture in the size it shows it, in a modern format. Set it once for the whole product; `Avatar` follows it too.

```tsx
<UIProvider framework="next">
```

- **`next`** uses Next's own image server and what `next.config` says under `images`: the allowed hosts, sizes, qualities and `basePath`. It draws our `<img>`, not `next/image`, since that one would bring its own frame and loading. A custom `loader` in `next.config` is not used.
- **`vite`** has no such server, so this package brings one that answers in the same way. It needs `npm install sharp`.

```ts
// vite.config.ts, for `vite dev` and `vite preview`
import { imagePlugin } from "@omerdlw/ui-sdk/images";

export default {
  plugins: [imagePlugin({ remote: ["https://images.example.com/photos/"] })],
};
```

```ts
// the server in production; anything that speaks fetch, here Hono
import { createImageHandler } from "@omerdlw/ui-sdk/images";

const images = createImageHandler({
  remote: ["https://images.example.com/photos/"],
  roots: ["build/client"],
});
app.get("/_image", (context) => images(context.req.raw));
```

`remote` lists what addresses on other hosts have to start with; anything else is refused, and redirects are not followed. `cache` names the folder for finished pictures, `maxAge` how many seconds they stay fresh (4 hours). A product served as plain files has no server for this: leave `framework` out there.

SVG, GIF and `data:` pictures stay as they are, and so does one with a `srcSet` of its own. Say how wide a picture is with `width` and `height`, or with `sizes`. Left out, a picture with a `ratio` that loads as it comes near is measured by browsers that can, and counts as wide as the screen in the others.

## Parts

| Part          | Holds                         | Moves by default |
| ------------- | ----------------------------- | ---------------- |
| `root`        | The frame, which clips        |                  |
| `placeholder` | What stands in while it loads | `exit`           |
| `picture`     | The `<img>`                   | `loading`        |
| `fallback`    | What stands in for good       | `enter`          |

States: `loading` and `failed`, on every part. `loading` is the pose the picture arrives from.

## Behaviour

- It loads when it comes near, unless `priority`.
- A picture the browser already holds is simply there. Only one that was waited for fades in.
- One the server drew is never hidden, so it can appear before any script runs.
- When it fails, the frame takes over the `alt`. A new `src` tries again.
