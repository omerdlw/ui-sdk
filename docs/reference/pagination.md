# Pagination

Goes through a list page by page.

```tsx
<Pagination count={24} onChange={setPage} page={page} />
<Pagination count={24} href={(page) => `/invoices?page=${page}`} page={page} />
```

| Prop            | Values                                               | Default   |
| --------------- | ---------------------------------------------------- | --------- |
| `count`         | How many pages there are                             |           |
| `page`          | The page shown, from 1                               |           |
| `defaultPage`   | Where it starts, when the app does not hold it       | `1`       |
| `onChange`      | Called with a new page                               |           |
| `href`          | Makes every page a link, for search engines and tabs |           |
| `siblings`      | Pages in sight on each side of the current one       | `1`       |
| `labels`        | `root`, `previous`, `next` and `page(number)`        | English   |
| `size`          | `xs` `sm` `md` `lg`                                  | `md`      |
| `shape`         | `rounded` `pill`                                     | `rounded` |
| `look` `motion` | Classes and moments per part                         |           |

Everything else goes to the `<nav>`. Links need the framework's router above them, as a Button with `href` does.

## Parts

| Part    | Holds                                                                                     | Moves by default        |
| ------- | ----------------------------------------------------------------------------------------- | ----------------------- |
| `root`  | The `<nav>`                                                                               |                         |
| `list`  | Everything in a row                                                                       |                         |
| `thumb` | What marks the current page                                                               | `enter`, `exit`, `move` |
| `ink`   | Colours the numbers the glass passes; only with [liquid glass](../guides/liquid-glass.md) |                         |
| `lens`  | The thumb's glass, over the numbers; only with liquid glass                               |                         |
| `page`  | One page                                                                                  |                         |
| `arrow` | `draw.previous` and `draw.next`                                                           |                         |
| `label` | What a page or an arrow holds                                                             | `press`                 |
| `gap`   | `draw.gap`, for pages left out                                                            |                         |

State: `current`, on a page and its label.

## Behaviour

- The first and the last page are always there, and there are as many places on every page, so an arrow stays under the pointer. A gap never hides a single page.
- At an end the arrow is closed but keeps the focus.
- With `siblings={1}` it takes about 360px at `md` and 290px at `sm`. On a phone use `sm` or `siblings={0}`.
