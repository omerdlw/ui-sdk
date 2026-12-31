# Tabs

Shows one of a few panels at a time.

```tsx
<Tabs
  aria-label="Project"
  items={[
    { value: "overview", label: "Overview", content: <Overview /> },
    { value: "members", label: "Members", content: <Members /> },
  ]}
/>
```

| Prop            | Values                                             | Default            |
| --------------- | -------------------------------------------------- | ------------------ |
| `items`         | `{ value, label, content, disabled? }`             |                    |
| `value`         | The tab shown                                      |                    |
| `defaultValue`  | The first one shown, when the app does not hold it | The first open one |
| `onChange`      | Called with the tab chosen                         |                    |
| `keep`          | Leaves a panel in the page once it was seen        | `false`            |
| `variant`       | `line` `pill`                                      | `line`             |
| `size`          | `xs` `sm` `md` `lg`                                | `md`               |
| `width`         | `auto` `full`, for tabs that share the width       | `auto`             |
| `look` `motion` | Classes and moments per part                       |                    |

Everything else goes to the element around both. `aria-label` names the row of tabs.

## Parts

| Part    | Holds                      | Moves by default |
| ------- | -------------------------- | ---------------- |
| `root`  | The tabs and the panel     |                  |
| `list`  | The row of tabs            |                  |
| `thumb` | What marks the current tab | `move`           |
| `tab`   | One tab                    |                  |
| `label` | What a tab holds           | `press`          |
| `panel` | The content                | `enter`          |

State: `selected`, on a tab.

## Behaviour

- Arrows, Home and End choose at once and pass over disabled tabs. Tab goes on to the panel.
- A closed panel leaves the page and forgets what was written in it. With `keep` it stays, hidden, from the first time it is seen.
- Tabs that do not fit scroll sideways, and the current one is brought into view.
- To choose a value, use [Segmented](segmented.md). For pages with an address of their own, use links.
