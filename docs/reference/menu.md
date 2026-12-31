# Menu

Actions behind a button.

```tsx
<Menu
  items={[
    { label: "Edit", icon: <EditIcon />, onSelect: edit },
    { label: "Open", href: "/projects/atlas" },
    "divider",
    { label: "Delete", danger: true, onSelect: remove },
  ]}
>
  <Button>Actions</Button>
</Menu>
```

| Prop            | Values                                                 | Default      |
| --------------- | ------------------------------------------------------ | ------------ |
| `items`         | The items below, and `"divider"` between them          |              |
| `open`          | Whether it is open, when the app holds it              |              |
| `defaultOpen`   | Whether it starts open                                 | `false`      |
| `onOpenChange`  | Called when it wants to open or close                  |              |
| `side`          | `bottom` `top` `left` `right`, turned when out of room | `bottom`     |
| `align`         | `start` `center` `end`                                 | `start`      |
| `size`          | `sm` `md` `lg`                                         | `md`         |
| `aria-label`    | Its name                                               | The button's |
| `look` `motion` | Classes and moments per part                           |              |

| Item       | Values                                                    |
| ---------- | --------------------------------------------------------- |
| `label`    | What it says                                              |
| `text`     | What typing finds it by, when the label is not plain text |
| `icon`     | Stands before the label                                   |
| `shortcut` | Words such as `⌘E`; the app listens for the keys itself   |
| `href`     | Makes it a link                                           |
| `danger`   | Marks what cannot be undone                               |
| `disabled` | Shown, but cannot be chosen                               |
| `onSelect` | Called when it is chosen                                  |

The child is one element that takes a `ref` and passes its props on. A component such as Button takes the menu's `size` too, so the two stay in proportion; a `size` of its own wins. Links need the framework's router above them, as a Button with `href` does.

## ContextMenu

The same rows, opened by a right click where the pointer is.

```tsx
<ContextMenu
  header={(target) => target.getAttribute("data-name")}
  items={(target) =>
    target.matches("[data-name]")
      ? [{ label: "Rename", onSelect: () => rename(target) }]
      : null
  }
>
  <ul>{files}</ul>
</ContextMenu>
```

| Prop            | Values                                                                | Default   |
| --------------- | --------------------------------------------------------------------- | --------- |
| `items`         | The items above, or a function of the pressed element that gives them |           |
| `header`        | What stands above them, or a function of the pressed element          | None      |
| `onOpenChange`  | Called when it opens and closes                                       |           |
| `size`          | `sm` `md` `lg`                                                        | `md`      |
| `aria-label`    | Its name                                                              | `Actions` |
| `look` `motion` | Classes and moments per part                                          |           |

The child is one element that takes a `ref` and passes its props on. When `items` gives nothing, and over a text field, the browser's own menu opens. Of menus inside one another, the innermost that has rows wins. The page holds still while it is open. The menu key and Shift+F10 open it at its first row, where the browser sends them; a browser that has no right click on touch opens none, so give the same actions somewhere else too.

## Parts

| Part        | Holds                      | Moves by default |
| ----------- | -------------------------- | ---------------- |
| `root`      | The menu                   | `enter`, `exit`  |
| `list`      | Everything in it           |                  |
| `highlight` | What marks the current row | `move`           |
| `item`      | One row                    |                  |
| `icon`      | Its icon                   |                  |
| `label`     | Its words                  |                  |
| `shortcut`  | Its keys                   |                  |
| `header`    | What a ContextMenu acts on |                  |
| `divider`   | A line                     |                  |

States: `active`, on the current row, and `danger`.

## Behaviour

- The down arrow opens it at the first item, the up arrow at the last. Arrows go round and pass over what is disabled; typing finds an item by its first letters.
- With no rows the button is only a button: it opens nothing and says nothing about a menu. It stays the same element when rows come or go.
- Choosing, Escape, Tab or a press outside closes it, and focus goes back to the button. A [Dialog](dialog.md) opened from it gives focus back there too.
- It has no submenus. To choose a value, use [Select](select.md).
