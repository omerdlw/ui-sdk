# Toaster

Says what just happened, over the page and for a moment.

```tsx
<Toaster />;

toast("Link copied");
toast.success("Saved", { description: "Everyone can see it now." });
toast.danger("Could not save", {
  action: { label: "Try again", onClick: save },
});
```

Put one `<Toaster />` at the root of the app. `toast` works from anywhere, components or not; in server code it does nothing.

| Prop            | Values                                           | Default  |
| --------------- | ------------------------------------------------ | -------- |
| `side`          | `top` `bottom`                                   | `bottom` |
| `align`         | `start` `center` `end`                           | `end`    |
| `duration`      | Milliseconds a toast is shown, unless it says so | `5000`   |
| `max`           | How many are shown at once; the rest wait        | `3`      |
| `labels`        | `close` and `region`                             | English  |
| `look` `motion` | Classes and moments per part                     |          |

| Call                           | Does                                        |
| ------------------------------ | ------------------------------------------- |
| `toast(title, options)`        | Shows one and gives its `id`                |
| `toast.success` `toast.danger` | The same, with an icon                      |
| `toast.promise(work, words)`   | Shows `loading`, then `success` or `danger` |
| `toast.dismiss(id)`            | Closes one, or all of them without an `id`  |

| Option        | Values                                                        |
| ------------- | ------------------------------------------------------------- |
| `description` | A line under the title                                        |
| `action`      | `{ label, onClick }`; with it the toast stays until closed    |
| `duration`    | Milliseconds; `Infinity` until it is closed                   |
| `id`          | Sent again with the same one, a toast takes the other's place |

The words of a promise can be functions, given its value or its error. `toast.promise` gives the same promise back, so its error is still yours to catch.

## Parts

| Part          | Holds                                           | Moves by default        |
| ------------- | ----------------------------------------------- | ----------------------- |
| `root`        | The place where toasts appear                   |                         |
| `row`         | The room of one toast                           |                         |
| `toast`       | One toast                                       | `enter`, `exit`, `move` |
| `icon`        | `draw.success`, `draw.danger` or `draw.loading` |                         |
| `words`       | The title and the description                   |                         |
| `title`       | What happened                                   |                         |
| `description` | More about it                                   |                         |
| `action`      | The button                                      |                         |
| `close`       | `draw.close`                                    | `press`                 |

State: `dragging`, on a toast. `data-intent` says which kind it is.

## Behaviour

- Its time stands still under the pointer, while focus is in it, and while the page is hidden.
- It can be swiped away to either side.
- It stands over an open [Dialog](dialog.md) and can be pressed there.
- Screen readers hear it without losing their place, and `danger` at once. Say nothing there that is said nowhere else: it goes away.
