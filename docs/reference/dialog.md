# Dialog

Asks or shows something over the page, which waits.

```tsx
<Dialog
  description="All of its data is deleted. This cannot be undone."
  footer={
    <>
      <Button onClick={close}>Keep project</Button>
      <Button intent="danger" onClick={remove}>
        Delete project
      </Button>
    </>
  }
  onClose={close}
  open={open}
  role="alertdialog"
  title="Delete “Customer portal”?"
/>
```

| Prop            | Values                                                 | Default |
| --------------- | ------------------------------------------------------ | ------- |
| `open`          | Held by the app                                        |         |
| `onClose`       | Asked for by Escape, the backdrop and the close button |         |
| `title`         | Its name                                               |         |
| `description`   | A line under the title                                 |         |
| `children`      | What scrolls when there is too much                    |         |
| `footer`        | The buttons that end it                                |         |
| `dismissible`   | `false` takes those three ways out away                | `true`  |
| `focus`         | A ref to what gets focus first                         | Itself  |
| `closeLabel`    | Names the close button                                 | `Close` |
| `size`          | `sm` `md` `lg`, for its width                          | `md`    |
| `look` `motion` | Classes and moments per part                           |         |

Everything else goes to the `<dialog>`, and `className` to the panel. Without a `title` it needs an `aria-label`.

## A blank surface

With no `title`, `description` or `footer`, the panel holds its `children` and nothing else: no header, no close button, no padding. It scrolls when there is too much. It needs an `aria-label`.

## Parts

| Part          | Holds                          | Moves by default |
| ------------- | ------------------------------ | ---------------- |
| `root`        | The `<dialog>`, over the page  |                  |
| `backdrop`    | What dims the page             | `enter`, `exit`  |
| `panel`       | What one sees of it            | `enter`, `exit`  |
| `header`      | The title and the close button |                  |
| `title`       | `title`                        |                  |
| `close`       | `draw.close`                   | `press`          |
| `description` | `description`                  |                  |
| `body`        | `children`                     |                  |
| `footer`      | `footer`                       |                  |

## Behaviour

- It leaves the way it came, and the page dims and clears with it.
- It is the browser's own modal dialog: nothing covers it, the page behind takes no focus and does not scroll, and it keeps the theme it stands in.
- The moment it starts to leave, the page is free and focus is back where it was.
- Escape closes the innermost thing first: an open Select, then the dialog.
- A press that begins inside and ends outside, as when selecting text, closes nothing.
- `onClose` only asks. An app that has unsaved work can keep it open.
