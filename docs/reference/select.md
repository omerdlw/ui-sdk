# Select

Chooses from a list that opens: one option, or with `multiple` any number.

```tsx
<Select
  aria-label="Sort"
  items={[
    { value: "newest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
  ]}
  onChange={setSort}
  value={sort}
/>
```

`multiple` and `searchable` work alone or together:

```tsx
<Select
  aria-label="Members"
  items={people}
  multiple
  onChange={setMembers}
  searchable
  value={members}
/>
```

| Prop           | Values                                                              | Default   |
| -------------- | ------------------------------------------------------------------- | --------- |
| `items`        | The options below, and groups `{ label, items }` of them            |           |
| `multiple`     | Lets more than one be chosen                                        | `false`   |
| `searchable`   | Opens with a box to search the options in                           | `false`   |
| `search`       | Finds the options somewhere else, see below                         |           |
| `value`        | The choice, `null` for none; an array with `multiple`               |           |
| `defaultValue` | The first choice, when the app does not hold it                     |           |
| `onChange`     | Called with the new choice, or with all of them in the list's order |           |
| `placeholder`  | Shown while nothing is chosen                                       |           |
| `labels`       | The words `search`, `empty`, `loading`, `failed` and `retry`        | English   |
| `name`         | Sends every choice with a form                                      |           |
| `invalid`      | Marks it, for the eye and the reader                                | `false`   |
| `size`         | `xs` `sm` `md` `lg`                                                 | `md`      |
| `shape`        | `rounded` `pill`                                                    | `rounded` |
| `width`        | `auto` `full`                                                       | `auto`    |
| `look`         | Classes per part                                                    |           |
| `motion`       | Moments per part, or `false`                                        |           |

| Option        | Values                                                    |
| ------------- | --------------------------------------------------------- |
| `value`       | What is chosen                                            |
| `label`       | What it says                                              |
| `description` | A quiet line under the label, not shown on the button     |
| `text`        | What typing finds it by, when the label is not plain text |
| `disabled`    | Shown, but cannot be chosen                               |

Everything else goes to the button. It needs a [Field](field.md) or an `aria-label`.

## Options from a server

```tsx
<Select
  aria-label="Owner"
  defaultValue="42"
  items={[{ value: "42", label: "Sofia Marino" }]}
  search={(query, { signal }) => findPeople(query, signal)}
/>
```

- `search` gives a promise of items, groups included. It is called with `""` as the list opens, and 250 ms after the last letter.
- `items` then only names what is chosen from the start. A choice nobody has named shows its value.
- The `signal` says when nobody waits anymore; a late answer is ignored either way.
- What was found before stays, faded, until the answer comes, and cannot be chosen meanwhile.
- When the promise fails, a button asks again, and so does Enter.
- Choices outlive the search that found them. With `multiple` they arrive in the order they were made.

## Parts

| Part          | Holds                                                              | Moves by default |
| ------------- | ------------------------------------------------------------------ | ---------------- |
| `root`        | The button                                                         | `press`          |
| `value`       | The choice, or the placeholder                                     |                  |
| `names`       | With `multiple`, the names chosen                                  |                  |
| `name`        | One of them                                                        |                  |
| `count`       | How many do not fit, as `+2`                                       |                  |
| `chevron`     | `draw.chevron`                                                     | `open`           |
| `popup`       | The floating box                                                   | `enter`, `exit`  |
| `search`      | `draw.search`, or `draw.loading` while it asks, and the search box |                  |
| `input`       | The search box                                                     |                  |
| `empty`       | What is said when there is nothing to show                         |                  |
| `failed`      | What is said when `search` fails, and the button                   |                  |
| `list`        | The options, and what scrolls                                      |                  |
| `highlight`   | What marks the option at hand                                      | `move`           |
| `group`       | A heading and its options                                          |                  |
| `heading`     | The name of a group                                                |                  |
| `option`      | One option                                                         |                  |
| `label`       | The option's content                                               |                  |
| `words`       | A label with its description                                       |                  |
| `description` | The line under the label                                           |                  |
| `check`       | `draw.check`, on the chosen option                                 |                  |

States: `open`, `invalid` and `loading`, while what is shown answers an earlier search, on every part; `selected` and `active` on an option, its label and its check.

## Behaviour

- Focus stays on the button. Arrows, Home, End and typing move through the list; Enter, Space or Tab chooses; Escape closes and changes nothing.
- With `multiple` the list stays open, choosing again takes back, and Tab only leaves. The button shows the names that fit and counts the rest; a screen reader is given them all.
- With `searchable` focus goes to the search and comes back when the list closes, which forgets the search. Enter chooses, and Space belongs to the text. Typing on the closed button opens it with that letter.
- The search finds options that hold every word typed, in any order, in the label or the description. A heading goes with its last option. Case and accents do not matter, so `istanbul` finds `İstanbul`.
- It opens below, or above when only that side has the room, and never leaves the screen. With a search it keeps its side while the list shrinks and grows, and the search box stays beside the button. It follows the button when the page scrolls.
- The popup is in the browser's top layer: nothing clips or covers it, and it keeps the theme it stands in.
- `data-side` on the popup says where it opened. `--ui-room` and `--ui-anchor-width` hold the height it has and the button's width.
